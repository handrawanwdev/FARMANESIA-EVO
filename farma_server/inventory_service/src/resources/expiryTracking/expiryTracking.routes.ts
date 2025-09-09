import { Router } from 'express';
import { ExpiryTrackingController } from './expiryTracking.controller';

const router = Router();
const controller = new ExpiryTrackingController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));
router.get('/summary/:tenantId', controller.getSummaryExpiryTracking.bind(controller));
router.get('/products', controller.getAllExpiryTrackings.bind(controller));

export default router;
