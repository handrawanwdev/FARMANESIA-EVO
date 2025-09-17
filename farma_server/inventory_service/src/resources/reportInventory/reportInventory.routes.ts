import { Router } from 'express';
import { ReportInventoryController } from './reportInventory.controller';

const router = Router();
const controller = new ReportInventoryController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));
router.get('/valuation-by-category', controller.getInventoryValuationByCategory.bind(controller));
router.get('/high-value-products', controller.getHighValueProducts.bind(controller));
router.get('/category-summary', controller.getCategorySummary.bind(controller));
router.get('/stock-movements', controller.getStockMovements.bind(controller));
router.get('/stock-deficit', controller.getStockDeficit.bind(controller));
router.get('/stocktake-summary', controller.getStocktakeSummary.bind(controller));
router.get('/total-inventory-value', controller.getTotalInventoryValue.bind(controller));
router.get('/category-trend', controller.getCategoryTrend.bind(controller));
router.get('/analysis-product', controller.getAnalysisProduct.bind(controller));
router.get('/warehouse-product-count', controller.warehouseProductCount.bind(controller));

export default router;
