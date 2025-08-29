import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  FaSave, 
  FaTimes, 
  FaSearch, 
  FaTruck, 
  FaCheckCircle, 
  FaExclamationTriangle,
  FaCalendarAlt,
  FaBarcode
} from 'react-icons/fa';

interface PurchaseOrderItem {
  id: string;
  product_id: string;
  product_name: string;
  product_code: string;
  quantity_ordered: number;
  unit_cost: number;
  total_cost: number;
}

interface PurchaseOrder {
  id: string;
  po_number: string;
  supplier: {
    id: string;
    name: string;
    supplier_code: string;
  };
  order_date: string;
  expected_delivery_date?: string;
  items: PurchaseOrderItem[];
}

interface ReceiptItem {
  purchase_order_item_id: string;
  product_id: string;
  product_name: string;
  product_code: string;
  quantity_ordered: number;
  quantity_received: number;
  quantity_accepted: number;
  quantity_rejected: number;
  unit_cost: number;
  batch_number?: string;
  expiry_date?: string;
  quality_status: 'good' | 'damaged' | 'expired' | 'rejected';
  notes?: string;
}

interface PurchaseReceiptFormProps {
  purchaseOrderId?: string;
  onSubmit: (receiptData: any) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const PurchaseReceiptForm: React.FC<PurchaseReceiptFormProps> = ({
  purchaseOrderId,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const [purchaseOrder, setPurchaseOrder] = useState<PurchaseOrder | null>(null);
  const [receiptData, setReceiptData] = useState({
    receipt_number: '',
    purchase_order_id: purchaseOrderId || '',
    received_date: new Date().toISOString().split('T')[0],
    delivery_note_number: '',
    carrier_name: '',
    received_by: '',
    notes: ''
  });
  const [receiptItems, setReceiptItems] = useState<ReceiptItem[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [searchPO, setSearchPO] = useState('');

  useEffect(() => {
    if (purchaseOrderId) {
      fetchPurchaseOrder(purchaseOrderId);
    }
    generateReceiptNumber();
  }, [purchaseOrderId]);

  const generateReceiptNumber = () => {
    const receiptNumber = `RCP${Date.now().toString().slice(-8)}`;
    setReceiptData(prev => ({ ...prev, receipt_number: receiptNumber }));
  };

  const fetchPurchaseOrder = async (poId: string) => {
    try {
      const response = await fetch(`/api/purchasing/purchase-orders/${poId}`);
      const data = await response.json();
      
      if (data.success) {
        setPurchaseOrder(data.data);
        initializeReceiptItems(data.data.items);
      }
    } catch (error) {
      console.error('Error fetching purchase order:', error);
    }
  };

  const searchPurchaseOrders = async (query: string) => {
    if (!query.trim()) return;
    
    try {
      const response = await fetch(`/api/purchasing/purchase-orders?search=${query}&status=sent,approved`);
      const data = await response.json();
      
      if (data.success && data.data.orders.length > 0) {
        const po = data.data.orders[0];
        setPurchaseOrder(po);
        setReceiptData(prev => ({ ...prev, purchase_order_id: po.id }));
        initializeReceiptItems(po.items);
      }
    } catch (error) {
      console.error('Error searching purchase orders:', error);
    }
  };

  const initializeReceiptItems = (orderItems: PurchaseOrderItem[]) => {
    const items: ReceiptItem[] = orderItems.map(item => ({
      purchase_order_item_id: item.id,
      product_id: item.product_id,
      product_name: item.product_name,
      product_code: item.product_code,
      quantity_ordered: item.quantity_ordered,
      quantity_received: 0,
      quantity_accepted: 0,
      quantity_rejected: 0,
      unit_cost: item.unit_cost,
      batch_number: '',
      expiry_date: '',
      quality_status: 'good',
      notes: ''
    }));
    setReceiptItems(items);
  };

  const updateReceiptItem = (index: number, field: keyof ReceiptItem, value: any) => {
    const updatedItems = [...receiptItems];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    
    // Auto-calculate accepted quantity
    if (field === 'quantity_received' || field === 'quantity_rejected') {
      const received = field === 'quantity_received' ? value : updatedItems[index].quantity_received;
      const rejected = field === 'quantity_rejected' ? value : updatedItems[index].quantity_rejected;
      updatedItems[index].quantity_accepted = Math.max(0, received - rejected);
    }
    
    setReceiptItems(updatedItems);
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!receiptData.purchase_order_id) {
      newErrors.purchase_order_id = 'Purchase order is required';
    }

    if (!receiptData.received_date) {
      newErrors.received_date = 'Received date is required';
    }

    if (!receiptData.received_by.trim()) {
      newErrors.received_by = 'Received by is required';
    }

    const hasReceivedItems = receiptItems.some(item => item.quantity_received > 0);
    if (!hasReceivedItems) {
      newErrors.items = 'At least one item must be received';
    }

    // Validate individual items
    receiptItems.forEach((item, index) => {
      if (item.quantity_received > item.quantity_ordered) {
        newErrors[`item_${index}_received`] = 'Received quantity cannot exceed ordered quantity';
      }
      if (item.quantity_rejected > item.quantity_received) {
        newErrors[`item_${index}_rejected`] = 'Rejected quantity cannot exceed received quantity';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      const submissionData = {
        ...receiptData,
        items: receiptItems.filter(item => item.quantity_received > 0)
      };
      onSubmit(submissionData);
    }
  };

  const getQualityStatusBadge = (status: string) => {
    const statusConfig = {
      good: { color: 'bg-green-100 text-green-800', label: 'Good' },
      damaged: { color: 'bg-orange-100 text-orange-800', label: 'Damaged' },
      expired: { color: 'bg-red-100 text-red-800', label: 'Expired' },
      rejected: { color: 'bg-gray-100 text-gray-800', label: 'Rejected' }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.good;
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  const getTotalReceived = () => {
    return receiptItems.reduce((sum, item) => sum + item.quantity_received, 0);
  };

  const getTotalAccepted = () => {
    return receiptItems.reduce((sum, item) => sum + item.quantity_accepted, 0);
  };

  const getTotalRejected = () => {
    return receiptItems.reduce((sum, item) => sum + item.quantity_rejected, 0);
  };

  return (
    <Card className="border-red-100">
      <CardHeader>
        <CardTitle className="text-red-600 flex items-center gap-2">
          <FaTruck className="h-5 w-5" />
          Create Purchase Receipt
        </CardTitle>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Receipt Header */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="receipt_number">Receipt Number</Label>
              <Input
                id="receipt_number"
                value={receiptData.receipt_number}
                disabled
                className="bg-gray-50"
              />
            </div>

            <div>
              <Label htmlFor="received_date">Received Date *</Label>
              <Input
                id="received_date"
                type="date"
                value={receiptData.received_date}
                onChange={(e) => setReceiptData(prev => ({ ...prev, received_date: e.target.value }))}
                className={errors.received_date ? 'border-red-500' : ''}
              />
              {errors.received_date && (
                <p className="text-red-500 text-sm mt-1">{errors.received_date}</p>
              )}
            </div>

            {!purchaseOrder && (
              <div className="md:col-span-2">
                <Label htmlFor="search_po">Search Purchase Order</Label>
                <div className="flex gap-2">
                  <Input
                    id="search_po"
                    placeholder="Enter PO number..."
                    value={searchPO}
                    onChange={(e) => setSearchPO(e.target.value)}
                    className={errors.purchase_order_id ? 'border-red-500' : ''}
                  />
                  <Button
                    type="button"
                    onClick={() => searchPurchaseOrders(searchPO)}
                    className="bg-gradient-to-r from-red-600 to-orange-500"
                  >
                    <FaSearch className="h-4 w-4" />
                  </Button>
                </div>
                {errors.purchase_order_id && (
                  <p className="text-red-500 text-sm mt-1">{errors.purchase_order_id}</p>
                )}
              </div>
            )}

            <div>
              <Label htmlFor="delivery_note_number">Delivery Note Number</Label>
              <Input
                id="delivery_note_number"
                value={receiptData.delivery_note_number}
                onChange={(e) => setReceiptData(prev => ({ ...prev, delivery_note_number: e.target.value }))}
              />
            </div>

            <div>
              <Label htmlFor="carrier_name">Carrier Name</Label>
              <Input
                id="carrier_name"
                value={receiptData.carrier_name}
                onChange={(e) => setReceiptData(prev => ({ ...prev, carrier_name: e.target.value }))}
              />
            </div>

            <div>
              <Label htmlFor="received_by">Received By *</Label>
              <Input
                id="received_by"
                value={receiptData.received_by}
                onChange={(e) => setReceiptData(prev => ({ ...prev, received_by: e.target.value }))}
                className={errors.received_by ? 'border-red-500' : ''}
              />
              {errors.received_by && (
                <p className="text-red-500 text-sm mt-1">{errors.received_by}</p>
              )}
            </div>
          </div>

          {/* Purchase Order Info */}
          {purchaseOrder && (
            <Card className="border-blue-100 bg-blue-50">
              <CardContent className="pt-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-blue-700">PO Number</Label>
                    <p className="font-medium">{purchaseOrder.po_number}</p>
                  </div>
                  <div>
                    <Label className="text-blue-700">Supplier</Label>
                    <p className="font-medium">{purchaseOrder.supplier.name}</p>
                  </div>
                  <div>
                    <Label className="text-blue-700">Order Date</Label>
                    <p className="font-medium">
                      {new Date(purchaseOrder.order_date).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Receipt Items */}
          {receiptItems.length > 0 && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-red-600">Receipt Items</h3>
                <div className="flex gap-4 text-sm">
                  <span>Total Received: <strong>{getTotalReceived()}</strong></span>
                  <span>Total Accepted: <strong className="text-green-600">{getTotalAccepted()}</strong></span>
                  <span>Total Rejected: <strong className="text-red-600">{getTotalRejected()}</strong></span>
                </div>
              </div>

              {errors.items && (
                <p className="text-red-500 text-sm mb-4">{errors.items}</p>
              )}

              <div className="rounded-md border border-red-100 overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-red-50">
                      <TableHead>Product</TableHead>
                      <TableHead className="text-center">Ordered</TableHead>
                      <TableHead className="text-center">Received</TableHead>
                      <TableHead className="text-center">Accepted</TableHead>
                      <TableHead className="text-center">Rejected</TableHead>
                      <TableHead>Batch/Expiry</TableHead>
                      <TableHead>Quality</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {receiptItems.map((item, index) => (
                      <TableRow key={item.product_id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{item.product_name}</div>
                            <div className="text-sm text-gray-500">{item.product_code}</div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline">{item.quantity_ordered}</Badge>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="0"
                            max={item.quantity_ordered}
                            value={item.quantity_received}
                            onChange={(e) => updateReceiptItem(index, 'quantity_received', parseInt(e.target.value) || 0)}
                            className={`w-20 text-center ${errors[`item_${index}_received`] ? 'border-red-500' : ''}`}
                          />
                          {errors[`item_${index}_received`] && (
                            <p className="text-red-500 text-xs mt-1">{errors[`item_${index}_received`]}</p>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge className="bg-green-100 text-green-800">
                            {item.quantity_accepted}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="0"
                            max={item.quantity_received}
                            value={item.quantity_rejected}
                            onChange={(e) => updateReceiptItem(index, 'quantity_rejected', parseInt(e.target.value) || 0)}
                            className={`w-20 text-center ${errors[`item_${index}_rejected`] ? 'border-red-500' : ''}`}
                          />
                          {errors[`item_${index}_rejected`] && (
                            <p className="text-red-500 text-xs mt-1">{errors[`item_${index}_rejected`]}</p>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-2">
                            <Input
                              placeholder="Batch number"
                              value={item.batch_number || ''}
                              onChange={(e) => updateReceiptItem(index, 'batch_number', e.target.value)}
                              className="w-32"
                            />
                            <Input
                              type="date"
                              value={item.expiry_date || ''}
                              onChange={(e) => updateReceiptItem(index, 'expiry_date', e.target.value)}
                              className="w-32"
                            />
                          </div>
                        </TableCell>
                        <TableCell>
                          <Select
                            value={item.quality_status}
                            onValueChange={(value) => updateReceiptItem(index, 'quality_status', value)}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="good">Good</SelectItem>
                              <SelectItem value="damaged">Damaged</SelectItem>
                              <SelectItem value="expired">Expired</SelectItem>
                              <SelectItem value="rejected">Rejected</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Textarea
                            placeholder="Notes..."
                            value={item.notes || ''}
                            onChange={(e) => updateReceiptItem(index, 'notes', e.target.value)}
                            className="w-40 h-16 text-xs"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Receipt Notes */}
          <div>
            <Label htmlFor="notes">Receipt Notes</Label>
            <Textarea
              id="notes"
              value={receiptData.notes}
              onChange={(e) => setReceiptData(prev => ({ ...prev, notes: e.target.value }))}
              rows={3}
              placeholder="Additional notes about this receipt..."
            />
          </div>

          <div className="flex justify-end gap-4 pt-4 border-t border-red-100">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
            >
              <FaTimes className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !purchaseOrder}
              className="bg-gradient-to-r from-red-600 to-orange-500"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              ) : (
                <FaSave className="h-4 w-4 mr-2" />
              )}
              Create Receipt
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
