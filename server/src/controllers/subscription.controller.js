/**
 * Controller untuk mengelola subscription dan billing
 */

const subscriptionService = require('../services/subscription.service');
const tenantService = require('../services/tenant.service');

/**
 * Subscription Plans
 */
const createSubscriptionPlan = async (req, res) => {
  try {
    const planData = req.body;
    
    // Validasi data
    if (!planData.name || !planData.price || !planData.interval) {
      return res.status(400).json({
        status: 'error',
        message: 'Name, price, and interval are required'
      });
    }
    
    const plan = await subscriptionService.createSubscriptionPlan(planData);
    
    return res.status(201).json({
      status: 'success',
      data: plan
    });
  } catch (error) {
    console.error('Error in createSubscriptionPlan controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

const getAllSubscriptionPlans = async (req, res) => {
  try {
    const plans = await subscriptionService.getAllSubscriptionPlans();
    
    return res.status(200).json({
      status: 'success',
      data: plans
    });
  } catch (error) {
    console.error('Error in getAllSubscriptionPlans controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

const getSubscriptionPlanById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const plan = await subscriptionService.getSubscriptionPlanById(id);
    
    if (!plan) {
      return res.status(404).json({
        status: 'error',
        message: 'Subscription plan not found'
      });
    }
    
    return res.status(200).json({
      status: 'success',
      data: plan
    });
  } catch (error) {
    console.error('Error in getSubscriptionPlanById controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

const updateSubscriptionPlan = async (req, res) => {
  try {
    const { id } = req.params;
    const planData = req.body;
    
    // Cek apakah plan exists
    const existingPlan = await subscriptionService.getSubscriptionPlanById(id);
    if (!existingPlan) {
      return res.status(404).json({
        status: 'error',
        message: 'Subscription plan not found'
      });
    }
    
    const updatedPlan = await subscriptionService.updateSubscriptionPlan(id, planData);
    
    return res.status(200).json({
      status: 'success',
      data: updatedPlan
    });
  } catch (error) {
    console.error('Error in updateSubscriptionPlan controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

const deactivateSubscriptionPlan = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Cek apakah plan exists
    const existingPlan = await subscriptionService.getSubscriptionPlanById(id);
    if (!existingPlan) {
      return res.status(404).json({
        status: 'error',
        message: 'Subscription plan not found'
      });
    }
    
    const deactivatedPlan = await subscriptionService.deactivateSubscriptionPlan(id);
    
    return res.status(200).json({
      status: 'success',
      data: deactivatedPlan,
      message: 'Subscription plan has been deactivated'
    });
  } catch (error) {
    console.error('Error in deactivateSubscriptionPlan controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

/**
 * Tenant Subscriptions
 */
const createSubscription = async (req, res) => {
  try {
    const subscriptionData = req.body;
    
    // Validasi data
    if (!subscriptionData.tenantId || !subscriptionData.planId) {
      return res.status(400).json({
        status: 'error',
        message: 'Tenant ID and plan ID are required'
      });
    }
    
    // Periksa apakah tenant sudah ada subscription aktif
    const existingSubscription = await subscriptionService.getTenantSubscription(subscriptionData.tenantId);
    if (existingSubscription && existingSubscription.status === 'active') {
      return res.status(400).json({
        status: 'error',
        message: 'Tenant already has an active subscription'
      });
    }
    
    // Tambahkan status default jika tidak ada
    if (!subscriptionData.status) {
      subscriptionData.status = 'active';
    }
    
    const subscription = await subscriptionService.createSubscription(subscriptionData);
    
    return res.status(201).json({
      status: 'success',
      data: subscription
    });
  } catch (error) {
    console.error('Error in createSubscription controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

const getSubscriptionById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const subscription = await subscriptionService.getSubscriptionById(id);
    
    if (!subscription) {
      return res.status(404).json({
        status: 'error',
        message: 'Subscription not found'
      });
    }
    
    return res.status(200).json({
      status: 'success',
      data: subscription
    });
  } catch (error) {
    console.error('Error in getSubscriptionById controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

const getTenantSubscription = async (req, res) => {
  try {
    const { tenantId } = req.params;
    
    // Cek apakah tenant exists
    const tenant = await tenantService.getTenantById(tenantId);
    if (!tenant) {
      return res.status(404).json({
        status: 'error',
        message: 'Tenant not found'
      });
    }
    
    const subscription = await subscriptionService.getTenantSubscription(tenantId);
    
    return res.status(200).json({
      status: 'success',
      data: subscription
    });
  } catch (error) {
    console.error('Error in getTenantSubscription controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

const getAllSubscriptions = async (req, res) => {
  try {
    // Extract filter params if any
    const filters = {};
    if (req.query.status) filters.status = req.query.status;
    if (req.query.tenantId) filters.tenantId = req.query.tenantId;
    
    const subscriptions = await subscriptionService.getAllSubscriptions(filters);
    
    return res.status(200).json({
      status: 'success',
      data: subscriptions
    });
  } catch (error) {
    console.error('Error in getAllSubscriptions controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

const updateSubscription = async (req, res) => {
  try {
    const { id } = req.params;
    const subscriptionData = req.body;
    
    // Cek apakah subscription exists
    const existingSubscription = await subscriptionService.getSubscriptionById(id);
    if (!existingSubscription) {
      return res.status(404).json({
        status: 'error',
        message: 'Subscription not found'
      });
    }
    
    const updatedSubscription = await subscriptionService.updateSubscription(id, subscriptionData);
    
    return res.status(200).json({
      status: 'success',
      data: updatedSubscription
    });
  } catch (error) {
    console.error('Error in updateSubscription controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

const cancelSubscription = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Cek apakah subscription exists
    const existingSubscription = await subscriptionService.getSubscriptionById(id);
    if (!existingSubscription) {
      return res.status(404).json({
        status: 'error',
        message: 'Subscription not found'
      });
    }
    
    const canceledSubscription = await subscriptionService.cancelSubscription(id);
    
    return res.status(200).json({
      status: 'success',
      data: canceledSubscription,
      message: 'Subscription has been canceled'
    });
  } catch (error) {
    console.error('Error in cancelSubscription controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

/**
 * Billing Info
 */
const createOrUpdateBillingInfo = async (req, res) => {
  try {
    const { tenantId } = req.params;
    const billingData = req.body;
    
    // Validasi data
    if (!billingData.billingEmail || !billingData.billingAddress || !billingData.paymentMethod) {
      return res.status(400).json({
        status: 'error',
        message: 'Billing email, billing address, and payment method are required'
      });
    }
    
    // Cek apakah tenant exists
    const tenant = await tenantService.getTenantById(tenantId);
    if (!tenant) {
      return res.status(404).json({
        status: 'error',
        message: 'Tenant not found'
      });
    }
    
    const billingInfo = await subscriptionService.createOrUpdateBillingInfo(tenantId, billingData);
    
    return res.status(200).json({
      status: 'success',
      data: billingInfo
    });
  } catch (error) {
    console.error('Error in createOrUpdateBillingInfo controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

const getBillingInfoByTenantId = async (req, res) => {
  try {
    const { tenantId } = req.params;
    
    // Cek apakah tenant exists
    const tenant = await tenantService.getTenantById(tenantId);
    if (!tenant) {
      return res.status(404).json({
        status: 'error',
        message: 'Tenant not found'
      });
    }
    
    const billingInfo = await subscriptionService.getBillingInfoByTenantId(tenantId);
    
    return res.status(200).json({
      status: 'success',
      data: billingInfo
    });
  } catch (error) {
    console.error('Error in getBillingInfoByTenantId controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

/**
 * Billing History
 */
const createBillingRecord = async (req, res) => {
  try {
    const billingData = req.body;
    
    // Validasi data
    if (!billingData.subscriptionId || !billingData.amount || !billingData.invoiceNumber || !billingData.dueDate) {
      return res.status(400).json({
        status: 'error',
        message: 'Subscription ID, amount, invoice number, and due date are required'
      });
    }
    
    // Tambahkan status default jika tidak ada
    if (!billingData.status) {
      billingData.status = 'pending';
    }
    
    const billing = await subscriptionService.createBillingRecord(billingData);
    
    return res.status(201).json({
      status: 'success',
      data: billing
    });
  } catch (error) {
    console.error('Error in createBillingRecord controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

const getBillingRecordById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const billing = await subscriptionService.getBillingRecordById(id);
    
    if (!billing) {
      return res.status(404).json({
        status: 'error',
        message: 'Billing record not found'
      });
    }
    
    return res.status(200).json({
      status: 'success',
      data: billing
    });
  } catch (error) {
    console.error('Error in getBillingRecordById controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

const getTenantBillingHistory = async (req, res) => {
  try {
    const { tenantId } = req.params;
    
    // Cek apakah tenant exists
    const tenant = await tenantService.getTenantById(tenantId);
    if (!tenant) {
      return res.status(404).json({
        status: 'error',
        message: 'Tenant not found'
      });
    }
    
    const billingHistory = await subscriptionService.getTenantBillingHistory(tenantId);
    
    return res.status(200).json({
      status: 'success',
      data: billingHistory
    });
  } catch (error) {
    console.error('Error in getTenantBillingHistory controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

const updateBillingRecord = async (req, res) => {
  try {
    const { id } = req.params;
    const billingData = req.body;
    
    // Cek apakah billing record exists
    const existingBilling = await subscriptionService.getBillingRecordById(id);
    if (!existingBilling) {
      return res.status(404).json({
        status: 'error',
        message: 'Billing record not found'
      });
    }
    
    const updatedBilling = await subscriptionService.updateBillingRecord(id, billingData);
    
    return res.status(200).json({
      status: 'success',
      data: updatedBilling
    });
  } catch (error) {
    console.error('Error in updateBillingRecord controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  // Subscription Plans
  createSubscriptionPlan,
  getAllSubscriptionPlans,
  getSubscriptionPlanById,
  updateSubscriptionPlan,
  deactivateSubscriptionPlan,
  
  // Tenant Subscriptions
  createSubscription,
  getSubscriptionById,
  getTenantSubscription,
  getAllSubscriptions,
  updateSubscription,
  cancelSubscription,
  
  // Billing Info
  createOrUpdateBillingInfo,
  getBillingInfoByTenantId,
  
  // Billing History
  createBillingRecord,
  getBillingRecordById,
  getTenantBillingHistory,
  updateBillingRecord
};
