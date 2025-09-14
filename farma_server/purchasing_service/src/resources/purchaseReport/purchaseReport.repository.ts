
import knex from "../../database/knex";
import { PurchaseReport } from './purchaseReport.interface';

export class PurchaseReportRepository {
  constructor() {}

  // Define controller methods here
  async purchaseShippingReport(filter?: any) {
    const result = knex.select([
      knex.raw("SUM(pss.value_in_order) as total_po"),
      knex.raw("COUNT(pss.order_number) as count_po"),
      knex.raw("JSON_AGG(pss.*) as purchase_order")
    ]).from((subQuery: any) => {
      subQuery
        .select(
          "po.order_number",
          "po.status",
          knex.raw('SUM(poi.unit_price * poi.quantity) as value_in_order'),
          knex.raw('COUNT(poi.product_id) as total_products')
        )
        .from('purchase_orders as po')
        .leftJoin('purchase_order_items as poi', 'po.id', 'poi.purchase_order_id')

      if (filter?.status) {
        subQuery.where('po.status', filter.status);
      }
      
      subQuery.groupBy('po.order_number', 'po.status');

      subQuery.as('pss');
    });

    return result;
  }

}
