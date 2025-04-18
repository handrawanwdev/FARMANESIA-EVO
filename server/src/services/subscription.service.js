/**
 * Service untuk mengelola subscription dan billing
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Subscription Plans
 */
const createSubscriptionPlan = async (planData) => {
  try {
    const plan = await prisma.subscriptionPlan.create({
      data: planData
    });
    return plan;
  } catch (error) {
    console.error('Error creating subscription plan:', error);
    throw error;
  }
};

const getSubscriptionPlanById = async (id) => {
  try {
    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id }
    });
    return plan;
  } catch (error) {
    console.error('Error getting subscription plan by id:', error);
    throw error;
  }
};

const getAllSubscriptionPlans = async () => {
  try {
    const plans = await prisma.subscriptionPlan.findMany({
      where: { active: true },
      orderBy: { price: 'asc' }
    });
    return plans;
  } catch (error) {
    console.error('Error getting all subscription plans:', error);
    throw error;
  }
};

const updateSubscriptionPlan = async (id, planData) => {
  try {
    const plan = await prisma.subscriptionPlan.update({
      where: { id },
      data: planData
    });
    return plan;
  } catch (error) {
    console.error('Error updating subscription plan:', error);
    throw error;
  }
};

const deactivateSubscriptionPlan = async (id) => {
  try {
    const plan = await prisma.subscriptionPlan.update({
      where: { id },
      data: { active: false }
    });
    return plan;
  } catch (error) {
    console.error('Error deactivating subscription plan:', error);
    throw error;
  }
};

/**
 * Tenant Subscriptions
 */
const createSubscription = async (subscriptionData) => {
  try {
    const subscription = await prisma.subscription.create({
      data: subscriptionData,
      include: {
        plan: true,
        tenant: true
      }
    });
    return subscription;
  } catch (error) {
    console.error('Error creating subscription:', error);
    throw error;
  }
};

const getSubscriptionById = async (id) => {
  try {
    const subscription = await prisma.subscription.findUnique({
      where: { id },
      include: {
        plan: true,
        tenant: true,
        billingHistory: {
          orderBy: { createdAt: 'desc' },
          take: 5
        }
      }
    });
    return subscription;
  } catch (error) {
    console.error('Error getting subscription by id:', error);
    throw error;
  }
};

const getTenantSubscription = async (tenantId) => {
  try {
    const subscription = await prisma.subscription.findFirst({
      where: { 
        tenantId,
        status: { in: ['active', 'pending'] }
      },
      include: {
        plan: true,
        billingHistory: {
          orderBy: { createdAt: 'desc' },
          take: 5
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    return subscription;
  } catch (error) {
    console.error('Error getting tenant subscription:', error);
    throw error;
  }
};

const getAllSubscriptions = async (filters = {}) => {
  try {
    const where = { ...filters };
    
    const subscriptions = await prisma.subscription.findMany({
      where,
      include: {
        plan: true,
        tenant: true
      },
      orderBy: { updatedAt: 'desc' }
    });
    return subscriptions;
  } catch (error) {
    console.error('Error getting all subscriptions:', error);
    throw error;
  }
};

const updateSubscription = async (id, subscriptionData) => {
  try {
    const subscription = await prisma.subscription.update({
      where: { id },
      data: subscriptionData,
      include: {
        plan: true,
        tenant: true
      }
    });
    return subscription;
  } catch (error) {
    console.error('Error updating subscription:', error);
    throw error;
  }
};

const cancelSubscription = async (id) => {
  try {
    const subscription = await prisma.subscription.update({
      where: { id },
      data: { 
        status: 'canceled',
        autoRenew: false
      },
      include: {
        plan: true,
        tenant: true
      }
    });
    return subscription;
  } catch (error) {
    console.error('Error canceling subscription:', error);
    throw error;
  }
};

/**
 * Billing Info
 */
const createOrUpdateBillingInfo = async (tenantId, billingData) => {
  try {
    // Upsert: update if exists, create if not
    const billingInfo = await prisma.billingInfo.upsert({
      where: { tenantId },
      update: billingData,
      create: {
        ...billingData,
        tenantId
      }
    });
    return billingInfo;
  } catch (error) {
    console.error('Error creating/updating billing info:', error);
    throw error;
  }
};

const getBillingInfoByTenantId = async (tenantId) => {
  try {
    const billingInfo = await prisma.billingInfo.findUnique({
      where: { tenantId }
    });
    return billingInfo;
  } catch (error) {
    console.error('Error getting billing info:', error);
    throw error;
  }
};

/**
 * Billing History
 */
const createBillingRecord = async (billingData) => {
  try {
    const billing = await prisma.billingHistory.create({
      data: billingData,
      include: {
        subscription: {
          include: {
            plan: true,
            tenant: true
          }
        }
      }
    });
    return billing;
  } catch (error) {
    console.error('Error creating billing record:', error);
    throw error;
  }
};

const getBillingRecordById = async (id) => {
  try {
    const billing = await prisma.billingHistory.findUnique({
      where: { id },
      include: {
        subscription: {
          include: {
            plan: true,
            tenant: true
          }
        }
      }
    });
    return billing;
  } catch (error) {
    console.error('Error getting billing record by id:', error);
    throw error;
  }
};

const getTenantBillingHistory = async (tenantId) => {
  try {
    const billingHistory = await prisma.billingHistory.findMany({
      where: {
        subscription: {
          tenantId
        }
      },
      include: {
        subscription: {
          include: {
            plan: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    return billingHistory;
  } catch (error) {
    console.error('Error getting tenant billing history:', error);
    throw error;
  }
};

const updateBillingRecord = async (id, billingData) => {
  try {
    const billing = await prisma.billingHistory.update({
      where: { id },
      data: billingData
    });
    return billing;
  } catch (error) {
    console.error('Error updating billing record:', error);
    throw error;
  }
};

module.exports = {
  // Subscription Plans
  createSubscriptionPlan,
  getSubscriptionPlanById,
  getAllSubscriptionPlans,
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
