import { PrismaClient } from '@prisma/client';
import { logger } from '@/server/monitoring';
import { createPartnerCluster, deployClusterServices, updateServices } from '@/services/clusterManagementService';
import { getSubscriptionFeatures } from '@/utils/subscriptionUtils';

const prisma = new PrismaClient();
const serviceLogger = logger.child({ service: 'partner-activation-service' });

/**
 * Interface for partner activation parameters
 */
export interface PartnerActivationParams {
  partnerId: string;
  name: string;
  subscriptionPlan: 'basic' | 'pro' | 'premium' | 'enterprise';
  modules?: string[]; // Optional custom modules
}

/**
 * Interface for activation result
 */
interface ActivationResult {
  partnerId: string;
  clusterId: string;
  modules: string[];
  dashboardUrl: string;
}

/**
 * Service to handle partner activation and module management
 */
export const partnerActivationService = {
  /**
   * Activate a partner pharmacy
   * @param partnerId - ID of the partner to activate
   * @param subscriptionType - Type of subscription (basic, pro, premium, enterprise)
   */
  async activatePartner(partnerId: string, subscriptionType: string) {
    try {
      // 1. Update partner status to active
      const partner = await prisma.partners.update({
        where: { id: partnerId },
        data: { status: 'active' }
      });

      // 2. Determine which modules should be enabled based on subscription type
      const features = getSubscriptionFeatures(subscriptionType);
      const enabledModules = features.modules;

      // 3. Create a new cluster for the partner
      const clusterId = await createPartnerCluster({
        partnerId,
        name: partner.name,
        subscriptionPlan: subscriptionType
      });
      
      // 4. Deploy services to the cluster based on enabled modules
      await deployClusterServices({
        clusterId,
        partnerId,
        modules: enabledModules
      });
      
      // 5. Create subscription record
      const subscription = await prisma.subscriptions.create({
        data: {
          partnerId,
          plan: subscriptionType,
          status: 'active',
          startDate: new Date(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          price: calculateSubscriptionPrice(subscriptionType)
        }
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
   * @param partnerId - ID of the partner
   * @param subscriptionType - Type of subscription
   * @param modules - List of modules to enable
   * @param customizations - List of customizations to apply
   */
  async activateModules(
    partnerId: string, 
    subscriptionType: string, 
    modules: string[], 
    customizations: { id: string, options: string[] }[]
  ) {
    try {
      // 1. Verify partner exists and is active
      const partner = await prisma.partners.findUnique({
        where: { id: partnerId },
        include: { 
          subscription: true,
          cluster: true 
        }
      });
      
      if (!partner) {
        throw new Error(`Partner with ID ${partnerId} not found`);
      }
      
      if (partner.status !== 'active') {
        throw new Error(`Partner with ID ${partnerId} is not active`);
      }
      
      // 2. Update subscription if it changed
      if (partner.subscription?.plan !== subscriptionType) {
        await prisma.subscriptions.update({
          where: { partnerId },
          data: {
            plan: subscriptionType,
            price: calculateSubscriptionPrice(subscriptionType),
            updatedAt: new Date()
          }
        });
      }
      
      // 3. Get allowed modules based on subscription type
      const features = getSubscriptionFeatures(subscriptionType);
      const allowedModules = features.modules;
      
      // 4. Filter out modules that are not allowed in the subscription
      const validModules = modules.filter(module => allowedModules.includes(module));
      
      // 5. Update enabled modules in the database
      await this.storeEnabledModules(partnerId, validModules);
      
      // 6. Store customizations
      await this.storeCustomizations(partnerId, customizations);
      
      // 7. Deploy or update services based on the new module configuration
      if (partner.cluster) {
        await updateServices(partner.cluster.id, validModules);
      } else {
        // Create cluster if it doesn't exist
        const clusterId = await createPartnerCluster({
          partnerId,
          name: partner.name,
          subscriptionPlan: subscriptionType
        });
        await deployClusterServices({
          clusterId,
          partnerId,
          modules: validModules
        });
      }
      
      return {
        partnerId,
        subscriptionType,
        enabledModules: validModules,
        enabledCustomizations: customizations
      };
    } catch (error) {
      serviceLogger.error(`Failed to activate modules: ${partnerId}`, { 
        partnerId, 
        error: error.message 
      });
      throw error;
    }
  },
  
  /**
   * Get the list of enabled modules for a partner
   * @param partnerId - ID of the partner
   */
  async getEnabledModules(partnerId: string) {
    try {
      const enabledModules = await prisma.partnerModules.findMany({
        where: { partnerId }
      });
      
      return enabledModules.map(module => module.moduleName);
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
   * @param partnerId - ID of the partner
   * @param modules - List of module IDs to enable
   */
  async storeEnabledModules(partnerId: string, modules: string[]) {
    try {
      // First, remove all existing module associations
      await prisma.partnerModules.deleteMany({
        where: { partnerId }
      });
      
      // Then, create new module associations
      const moduleRecords = modules.map(moduleId => ({
        partnerId,
        moduleName: moduleId,
        isEnabled: true,
        createdAt: new Date()
      }));
      
      await prisma.partnerModules.createMany({
        data: moduleRecords
      });
      
      return moduleRecords;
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
   * @param partnerId - ID of the partner
   * @param customizations - List of customizations to apply
   */
  async storeCustomizations(
    partnerId: string, 
    customizations: { id: string, options: string[] }[]
  ) {
    try {
      // Delete existing customizations
      await prisma.partnerCustomizations.deleteMany({
        where: { partnerId }
      });
      
      // Create new customizations
      const customizationPromises = customizations.map(customization => 
        prisma.partnerCustomizations.create({
          data: {
            partnerId,
            customizationId: customization.id,
            options: customization.options
          }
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
   * @param partnerId - ID of the partner to customize
   * @param customizations - List of customizations to apply
   */
  async customizePartner(
    partnerId: string,
    customizations: { id: string, value: string }[]
  ) {
    try {
      // 1. Verify partner exists
      const partner = await prisma.partners.findUnique({
        where: { id: partnerId },
        include: { 
          subscription: true,
          cluster: true 
        }
      });
      
      if (!partner) {
        throw new Error(`Partner with ID ${partnerId} not found`);
      }

      // 2. Verify subscription is active
      if (!partner.subscription || partner.subscription.status !== 'active') {
        throw new Error(`Partner ${partnerId} does not have an active subscription`);
      }

      // 3. Store customizations in the database
      await prisma.partnerCustomizations.deleteMany({
        where: { partnerId }
      });
      
      // Create new customizations
      const customizationPromises = customizations.map(customization => 
        prisma.partnerCustomizations.create({
          data: {
            partnerId,
            customizationId: customization.id,
            selectedOption: customization.value
          }
        })
      );
      
      await Promise.all(customizationPromises);

      // 4. Update cluster services if needed
      if (partner.cluster) {
        await updateServices({
          clusterId: partner.cluster.id,
          partnerId,
          customizations: customizations.reduce((acc, curr) => {
            acc[curr.id] = curr.value;
            return acc;
          }, {} as Record<string, string>)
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
 * @param subscriptionType - Type of subscription
 */
function calculateSubscriptionPrice(subscriptionType: string): number {
  switch (subscriptionType.toLowerCase()) {
    case 'basic':
      return 750000;
    case 'pro':
      return 1500000;
    case 'premium':
      return 3500000;
    case 'enterprise':
      return 10000000;
    default:
      return 0;
  }
}
