import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

// Subscription Plans
export const getAllSubscriptionPlans = async () => {
  try {
    const response = await axios.get(`${API_URL}/billing/plans`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getSubscriptionPlanById = async (planId) => {
  try {
    const response = await axios.get(`${API_URL}/billing/plans/${planId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Subscriptions
export const createSubscription = async (subscriptionData) => {
  try {
    const response = await axios.post(`${API_URL}/billing/subscriptions`, subscriptionData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getTenantSubscription = async (tenantId) => {
  try {
    const response = await axios.get(`${API_URL}/billing/tenants/${tenantId}/subscription`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateSubscription = async (subscriptionId, subscriptionData) => {
  try {
    const response = await axios.put(`${API_URL}/billing/subscriptions/${subscriptionId}`, subscriptionData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const cancelSubscription = async (subscriptionId) => {
  try {
    const response = await axios.patch(`${API_URL}/billing/subscriptions/${subscriptionId}/cancel`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Billing Information
export const getBillingInfo = async (tenantId) => {
  try {
    const response = await axios.get(`${API_URL}/billing/tenants/${tenantId}/billing-info`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateBillingInfo = async (tenantId, billingData) => {
  try {
    const response = await axios.post(`${API_URL}/billing/tenants/${tenantId}/billing-info`, billingData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Billing History
export const getBillingHistory = async (tenantId) => {
  try {
    const response = await axios.get(`${API_URL}/billing/tenants/${tenantId}/billing-history`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getBillingRecordById = async (billingId) => {
  try {
    const response = await axios.get(`${API_URL}/billing/billing-history/${billingId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

const billingService = {
  getAllSubscriptionPlans,
  getSubscriptionPlanById,
  createSubscription,
  getTenantSubscription,
  updateSubscription,
  cancelSubscription,
  getBillingInfo,
  updateBillingInfo,
  getBillingHistory,
  getBillingRecordById
};

export default billingService;
