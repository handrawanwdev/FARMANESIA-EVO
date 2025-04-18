/**
 * Routes untuk API Subscription dan Billing
 */

const express = require('express');
const router = express.Router();
const subscriptionController = require('../controllers/subscription.controller');
const { tenantIsolation } = require('../middleware/tenantIsolation.middleware');

// Bypass tenant check for subscription management APIs
router.use((req, res, next) => {
  req.bypassTenantCheck = true;
  next();
});

// Subscription Plans routes - untuk Super Admin
router.post('/plans', subscriptionController.createSubscriptionPlan);
router.get('/plans', subscriptionController.getAllSubscriptionPlans);
router.get('/plans/:id', subscriptionController.getSubscriptionPlanById);
router.put('/plans/:id', subscriptionController.updateSubscriptionPlan);
router.patch('/plans/:id/deactivate', subscriptionController.deactivateSubscriptionPlan);

// Tenant Subscriptions routes
router.post('/subscriptions', subscriptionController.createSubscription);
router.get('/subscriptions', subscriptionController.getAllSubscriptions);
router.get('/subscriptions/:id', subscriptionController.getSubscriptionById);
router.put('/subscriptions/:id', subscriptionController.updateSubscription);
router.patch('/subscriptions/:id/cancel', subscriptionController.cancelSubscription);
router.get('/tenants/:tenantId/subscription', subscriptionController.getTenantSubscription);

// Billing Info routes
router.post('/tenants/:tenantId/billing-info', subscriptionController.createOrUpdateBillingInfo);
router.get('/tenants/:tenantId/billing-info', subscriptionController.getBillingInfoByTenantId);

// Billing History routes
router.post('/billing-history', subscriptionController.createBillingRecord);
router.get('/billing-history/:id', subscriptionController.getBillingRecordById);
router.put('/billing-history/:id', subscriptionController.updateBillingRecord);
router.get('/tenants/:tenantId/billing-history', subscriptionController.getTenantBillingHistory);

module.exports = router;
