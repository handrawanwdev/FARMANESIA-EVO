import { Router } from 'express';
import { SalesReportController } from './salesReport.controller';

const router = Router();
const controller = new SalesReportController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));
router.get('/latest', controller.getSalesLatest.bind(controller));
router.get('/summary', controller.getSummarySalesReport.bind(controller));
router.get('/summary-sales', controller.getSummarySales.bind(controller));

export default router;
