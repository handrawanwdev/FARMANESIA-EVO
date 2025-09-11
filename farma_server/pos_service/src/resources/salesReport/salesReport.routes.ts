import { Router } from 'express';
import { SalesReportController } from './salesReport.controller';

const router = Router();
const controller = new SalesReportController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));

export default router;
