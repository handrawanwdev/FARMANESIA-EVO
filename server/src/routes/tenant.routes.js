/**
 * Routes untuk API Tenant
 */

const express = require('express');
const router = express.Router();
const tenantController = require('../controllers/tenant.controller');
const { tenantIsolation } = require('../middleware/tenantIsolation.middleware');

// Bypass tenant check for tenant management APIs
router.use((req, res, next) => {
  req.bypassTenantCheck = true;
  next();
});

// Tenant management routes - hanya untuk Super Admin
router.post('/', tenantController.createTenant);
router.get('/', tenantController.getAllTenants);
router.get('/:id', tenantController.getTenantById);
router.put('/:id', tenantController.updateTenant);
router.patch('/:id/deactivate', tenantController.deactivateTenant);

module.exports = router;
