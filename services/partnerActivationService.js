const db = require('../models');
const logger = require('../server/monitoring').logger;
const clusterManagementService = require('./clusterManagementService');
const subscriptionUtils = require('../utils/subscriptionUtils');

const serviceLogger = logger.child({ service: 'partner-activation-service' });

/**
 * Interface for partner activation parameters
 * @typedef {Object} PartnerActivationParams
 * @property {string} partnerId - ID of the partner to activate
 * @property {string} name - Name of the partner
 * @property {('basic'|'pro'|'premium'|'enterprise')} subscriptionPlan - Type of subscription
 * @property {string[]} [modules] - Optional custom modules
 */

/**
 * Interface for activation result
 * @typedef {Object} ActivationResult
 * @property {string} partnerId - ID of the partner
 * @property {string} clusterId - ID of the cluster created
 * @property {string[]} modules - List of enabled modules
 * @property {string} dashboardUrl - URL for the partner dashboard
 */

/**
 * Service to handle partner activation and module management
 */
const partnerActivationService = {
  /**
   * Activate a partner pharmacy
   * @param {string} partnerId - ID of the partner to activate
   * @param {string} subscriptionType - Type of subscription (basic, pro, premium, enterprise)
   * @returns {Promise<ActivationResult>} Result of activation
   */
  async activatePartner(partnerId, subscriptionType) {
    try {
      // 1. Update partner status to active
      const partner = await db.Partner.update(
        { status: 'active' },
        { 
          where: { id: partnerId },
          returning: true
        }
      );

      // 2. Determine which modules should be enabled based on subscription type
      const features = subscriptionUtils.getSubscriptionFeatures(subscriptionType);
      const enabledModules = features.modules;

      // 3. Create a new cluster for the partner
      const clusterParams = {
        partnerId,
        name: partner[1][0].name,
        subscriptionPlan: subscriptionType
      };
      
      const clusterId = await clusterManagementService.createPartnerCluster(clusterParams);
      
      // 4. Deploy services to the cluster based on enabled modules
      await clusterManagementService.deployClusterServices({
        clusterId,
        partnerId,
        modules: enabledModules
      });
      
      // 5. Create subscription record
      const subscription = await db.Subscription.create({
        partnerId,
        plan: subscriptionType,
        status: 'active',
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        price: calculateSubscriptionPrice(subscriptionType)
      });
      
      // 6. Store enabled modules
      await this.storeEnabledModules(partnerId, enabledModules);
      
      return {
        partnerId,
        subscriptionId: subscription.id,
        enabledModules,
        clusterId
      };
    } catch (error) {
      serviceLogger.error(`Failed to activate partner: ${partnerId}`, { 
        partnerId, 
        error: error.message 
      });
      throw error;
    }
  },
  
  /**
   * Activate specific modules for a partner
   * @param {string} partnerId - ID of the partner
   * @param {string} subscriptionType - Type of subscription
   * @param {string[]} modules - List of modules to enable
   * @param {Object[]} customizations - List of customizations to apply
   * @returns {Promise<Object>} Result of activation
   */
  async activateModules(
    partnerId, 
    subscriptionType, 
    modules, 
    customizations = []
  ) {
    try {
      // 1. Verify partner exists and is active
      const partner = await db.Partner.findByPk(partnerId, {
        include: [
          { model: db.Subscription, as: 'subscription' },
          { model: db.Cluster, as: 'cluster' }
        ]
      });
      
      if (!partner) {
        throw new Error(`Partner with ID ${partnerId} not found`);
      }
      
      // 2. Verify subscription type is valid for the modules
      const availableModules = subscriptionUtils.getSubscriptionFeatures(subscriptionType).modules;
      
      // Check if all requested modules are available in the subscription
      const invalidModules = modules.filter(moduleId => !availableModules.includes(moduleId));
      if (invalidModules.length > 0) {
        throw new Error(`Modules not available in ${subscriptionType} plan: ${invalidModules.join(', ')}`);
      }
      
      // 3. Update or create subscription if needed
      let subscription = partner.subscription;
      if (!subscription || subscription.plan !== subscriptionType) {
        if (subscription) {
          subscription = await subscription.update({
            plan: subscriptionType,
            status: 'active',
            endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            price: calculateSubscriptionPrice(subscriptionType)
          });
        } else {
          subscription = await db.Subscription.create({
            partnerId,
            plan: subscriptionType,
            status: 'active',
            startDate: new Date(),
            endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            price: calculateSubscriptionPrice(subscriptionType)
          });
        }
      }
      
      // 4. Update enabled modules
      await this.storeEnabledModules(partnerId, modules);
      
      // 5. Update cluster and deploy services if needed
      let cluster = partner.cluster;
      if (!cluster) {
        const clusterParams = {
          partnerId,
          name: partner.name,
          subscriptionPlan: subscriptionType
        };
        
        const clusterId = await clusterManagementService.createPartnerCluster(clusterParams);
        cluster = await db.Cluster.findByPk(clusterId);
      }
      
      await clusterManagementService.deployClusterServices({
        clusterId: cluster.id,
        partnerId,
        modules
      });
      
      // 6. Apply customizations if provided
      if (customizations.length > 0) {
        await this.storeCustomizations(partnerId, customizations);
      }
      
      return {
        partnerId,
        subscriptionId: subscription.id,
        clusterId: cluster.id,
        enabledModules: modules,
        dashboardUrl: cluster.dashboardUrl || null
      };
    } catch (error) {
      serviceLogger.error(`Failed to activate modules for partner: ${partnerId}`, { 
        partnerId, 
        error: error.message 
      });
      throw error;
    }
  },
  
  /**
   * Get the list of enabled modules for a partner
   * @param {string} partnerId - ID of the partner
   * @returns {Promise<string[]>} List of enabled module IDs
   */
  async getEnabledModules(partnerId) {
    try {
      const enabledModules = await db.EnabledModule.findAll({
        where: { 
          partnerId,
          status: 'active'
        },
        include: [
          { model: db.Module, as: 'module' }
        ]
      });
      
      return enabledModules.map(module => module.moduleId);
    } catch (error) {
      serviceLogger.error(`Failed to get enabled modules: ${partnerId}`, { 
        partnerId, 
        error: error.message 
      });
      throw error;
    }
  },
  
  /**
   * Store the list of enabled modules for a partner
   * @param {string} partnerId - ID of the partner
   * @param {string[]} modules - List of module IDs to enable
   * @returns {Promise<boolean>} True if successful
   */
  async storeEnabledModules(partnerId, modules) {
    try {
      // First, set all modules to inactive
      await db.EnabledModule.update(
        { status: 'inactive' },
        { where: { partnerId } }
      );
      
      // Then, create or update each module
      for (const moduleId of modules) {
        const [enabledModule, created] = await db.EnabledModule.findOrCreate({
          where: { 
            partnerId,
            moduleId
          },
          defaults: {
            status: 'active',
            activatedAt: new Date()
          }
        });
        
        if (!created) {
          await enabledModule.update({
            status: 'active',
            activatedAt: new Date()
          });
        }
      }
      
      serviceLogger.info(`Stored enabled modules for partner: ${partnerId}`, { 
        partnerId, 
        moduleCount: modules.length 
      });
      
      return true;
    } catch (error) {
      serviceLogger.error(`Failed to store enabled modules: ${partnerId}`, { 
        partnerId, 
        error: error.message 
      });
      throw error;
    }
  },
  
  /**
   * Store customizations for a partner
   * @param {string} partnerId - ID of the partner
   * @param {Object[]} customizations - List of customizations to apply
   * @returns {Promise<boolean>} True if successful
   */
  async storeCustomizations(
    partnerId, 
    customizations
  ) {
    try {
      // Delete existing customizations
      await db.PartnerCustomization.destroy({
        where: { partnerId }
      });
      
      // Create new customizations
      const customizationPromises = customizations.map(customization => 
        db.PartnerCustomization.create({
          partnerId,
          customizationId: customization.id,
          selectedOptionValue: customization.options[0] // Assuming first option is selected
        })
      );
      
      await Promise.all(customizationPromises);
      
      serviceLogger.info(`Stored customizations for partner: ${partnerId}`, { 
        partnerId, 
        customizationCount: customizations.length 
      });
      
      return true;
    } catch (error) {
      serviceLogger.error(`Failed to store customizations for partner: ${partnerId}`, { 
        partnerId, 
        error: error.message 
      });
      throw error;
    }
  },

  /**
   * Customize partner settings
   * @param {string} partnerId - ID of the partner to customize
   * @param {Object[]} customizations - List of customizations to apply
   * @returns {Promise<Object>} Result of customization
   */
  async customizePartner(
    partnerId,
    customizations
  ) {
    try {
      // 1. Verify partner exists
      const partner = await db.Partner.findByPk(partnerId, {
        include: [
          { model: db.Subscription, as: 'subscription' },
          { model: db.Cluster, as: 'cluster' }
        ]
      });
      
      if (!partner) {
        throw new Error(`Partner with ID ${partnerId} not found`);
      }

      // 2. Verify subscription is active
      if (!partner.subscription || partner.subscription.status !== 'active') {
        throw new Error(`Partner ${partnerId} does not have an active subscription`);
      }

      // 3. Store customizations in the database
      await db.PartnerCustomization.destroy({
        where: { partnerId }
      });
      
      // Create new customizations
      const customizationPromises = customizations.map(customization => 
        db.PartnerCustomization.create({
          partnerId,
          customizationId: customization.id,
          selectedOptionValue: customization.value
        })
      );
      
      await Promise.all(customizationPromises);

      // 4. Update cluster services if needed
      if (partner.cluster) {
        const customizationMap = customizations.reduce((acc, curr) => {
          acc[curr.id] = curr.value;
          return acc;
        }, {});
        
        await clusterManagementService.updateServices({
          clusterId: partner.cluster.id,
          partnerId,
          customizations: customizationMap
        });
      }
      
      serviceLogger.info(`Customized settings for partner: ${partnerId}`, { 
        partnerId, 
        customizationCount: customizations.length 
      });
      
      return {
        partnerId,
        customizations
      };
    } catch (error) {
      serviceLogger.error(`Failed to customize partner: ${partnerId}`, { 
        partnerId, 
        error: error.message 
      });
      throw error;
    }
  },
};

/**
 * Calculate subscription price based on subscription type
 * @param {string} subscriptionType - Type of subscription
 * @returns {number} Price in IDR
 */
function calculateSubscriptionPrice(subscriptionType) {
  switch (subscriptionType.toLowerCase()) {
    case 'basic':
      return 299000;
    case 'pro':
      return 599000;
    case 'premium':
      return 999000;
    case 'enterprise':
      return 1999000;
    default:
      return 0;
  }
}

module.exports = partnerActivationService;
