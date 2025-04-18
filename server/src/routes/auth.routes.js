/**
 * Routes untuk API Autentikasi
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authMiddleware, checkRole } = require('../middleware/auth.middleware');

// Login tidak memerlukan autentikasi
router.post('/login', authController.login);

// Register memerlukan autentikasi dan role ADMIN atau MANAGER
router.post('/register', authMiddleware, checkRole(['ADMIN', 'MANAGER']), authController.register);

// Profile memerlukan autentikasi
router.get('/profile', authMiddleware, authController.getProfile);

module.exports = router;
