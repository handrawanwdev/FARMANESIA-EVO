/**
 * Routes untuk API Finance
 */

const express = require('express');
const router = express.Router();
const financeController = require('../controllers/finance.controller');
const { authMiddleware, checkRole } = require('../middleware/auth.middleware');
const { tenantIsolation } = require('../middleware/tenantIsolation.middleware');

// Apply auth middleware to all finance routes
router.use(authMiddleware);

// Only ADMIN and MANAGER roles can access these routes
router.use(checkRole(['ADMIN', 'MANAGER']));

// Finance Summary
router.get('/summary', financeController.getFinanceSummary);

// Account Management
router.post('/accounts', financeController.createAccount);
router.get('/accounts', financeController.getAllAccounts);
router.get('/accounts/:id', financeController.getAccountById);
router.put('/accounts/:id', financeController.updateAccount);

// Category Management
router.post('/categories', financeController.createCategory);
router.get('/categories', financeController.getAllCategories);
router.get('/categories/:id', financeController.getCategoryById);
router.put('/categories/:id', financeController.updateCategory);

// Transaction Management
router.post('/transactions', financeController.createTransaction);
router.get('/transactions', financeController.getAllTransactions);
router.get('/transactions/:id', financeController.getTransactionById);
router.put('/transactions/:id', financeController.updateTransaction);
router.delete('/transactions/:id', financeController.deleteTransaction);

module.exports = router;
