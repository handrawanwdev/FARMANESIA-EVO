/**
 * Utility functions for creating and handling Purchase Orders
 */
import { format } from 'date-fns';
import { PurchaseOrder, PurchaseOrderItem } from '../redux/purchaseOrdersSlice';

/**
 * Create a purchase order from defekta items
 * @param supplier Supplier name
 * @param items Array of items from defekta form
 * @param notes Optional notes for the PO
 * @returns PO object ready to be submitted to the API
 */
export function createPOFromDefekta(
  supplier: string,
  items: Array<{id: string, name: string, sku: string, quantity: number, price: number}>,
  notes?: string
): Omit<PurchaseOrder, 'id'> {
  // Generate a PO number (temporary, will be replaced by server)
  const today = new Date();
  const dateStr = format(today, 'yyyyMMdd');
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const poNumber = `PO/${dateStr}/${randomNum}`;
  
  // Calculate total amount
  const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Create PO items from defekta items
  const poItems: PurchaseOrderItem[] = items.map(item => ({
    id: `item-${item.id}`, // Temporary ID, will be replaced by server
    productId: item.id,
    productName: item.name,
    quantity: item.quantity,
    unitPrice: item.price,
    totalPrice: item.price * item.quantity,
    uom: 'pcs'
  }));
  
  // Create the PO object
  const purchaseOrder: Omit<PurchaseOrder, 'id'> = {
    poNumber,
    supplierId: `sup-${Date.now().toString(36)}`, // Temporary ID, will be replaced by server
    supplierName: supplier,
    orderDate: today.toISOString(),
    expectedDelivery: format(new Date(today.setDate(today.getDate() + 10)), 'yyyy-MM-dd'),
    status: 'pending',
    totalAmount,
    notes: notes || '',
    items: poItems,
    createdBy: 'Admin', // Use actual user name if available
    isPrecursor: false
  };
  
  return purchaseOrder;
}
