import { Router } from 'express';

// import suppliersRouter from '../resources/suppliers/suppliers.routes';
import productRouter from '../resources/product/product.routes';
import drugRegulationRouter from '../resources/drugRegulation/drugRegulation.routes';
import productPricesRouter from '../resources/productPrices/productPrices.routes';
import productPackingRouter from '../resources/productPackaging/productPackaging.routes';
import productCategory from '../resources/productCategory/productCategory.routes';
import purchaseReceiptsRouter from '../resources/purchaseReceipts/purchaseReceipts.routes';
import warehouseRouter from '../resources/warehouse/warehouse.routes';
import racksRouter from '../resources/rack/rack.routes';
import manufactureRouter from "../resources/manufacture/manufacture.routes";
import puchaseReturns from '../resources/purchaseReturns/purchaseReturns.routes';
import stocktake from '../resources/stocktake/stocktake.routes';
import expiryTrackingRouter from '../resources/expiryTracking/expiryTracking.routes';
import stockAdjustmentsRouter from '../resources/stockAdjustments/stockAdjustments.routes';
import reportInventoryRouter from '../resources/reportInventory/reportInventory.routes';

const router = Router();

router.use('/products', productRouter);
router.use('/drug-regulations', drugRegulationRouter);
router.use('/product-categories', productCategory);
router.use('/product-prices', productPricesRouter);
router.use('/product-packaging', productPackingRouter);
router.use('/purchase-receipts', purchaseReceiptsRouter);
router.use('/warehouses', warehouseRouter);
router.use('/racks', racksRouter);
router.use('/manufacture', manufactureRouter);
router.use('/purchase-returns', puchaseReturns);
router.use('/stocktake', stocktake);
router.use('/expiry', expiryTrackingRouter);
router.use('/adjustments', stockAdjustmentsRouter);
router.use('/report-inventory', reportInventoryRouter);
// Add more routes here as needed

export default router;
