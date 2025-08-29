import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  FaPlus, 
  FaTrash, 
  FaSearch, 
  FaSave, 
  FaCalculator,
  FaExclamationTriangle,
  FaCheckCircle
} from 'react-icons/fa';

interface PurchaseOrderItem {
  id?: string;
  product_id: string;
  product_name: string;
  product_code: string;
  unit_of_measure: string;
  quantity_ordered: number;
  unit_cost: number;
  discount_percentage: number;
  tax_percentage: number;
  total_cost: number;
  discount_amount: number;
  tax_amount: number;
  line_total: number;
  notes?: string;
}

interface Supplier {
  id: string;
  name: string;
  supplier_code: string;
  contact_person?: string;
  phone?: string;
  email?: string;
  payment_terms?: string;
  lead_time_days?: number;
}

interface Product {
  id: string;
  name: string;
  code: string;
  unit_of_measure: string;
  current_stock: number;
  reorder_level: number;
  last_purchase_price?: number;
}

interface PurchaseOrderFormProps {
  onSubmit: (orderData: any) => void;
  onCancel: () => void;
  suppliers: Supplier[];
  products: Product[];
  isLoading?: boolean;
  initialData?: any;
}

export const PurchaseOrderForm: React.FC<PurchaseOrderFormProps> = ({
  onSubmit,
  onCancel,
  suppliers,
  products,
  isLoading = false,
  initialData
}) => {
  const [formData, setFormData] = useState({
    supplier_id: '',
    expected_delivery_date: '',
    priority: 'medium',
    payment_terms: '',
    delivery_terms: '',
    notes: '',
    shipping_cost: 0
  });

  const [items, setItems] = useState<PurchaseOrderItem[]>([]);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [productSearch, setProductSearch] = useState('');
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [totals, setTotals] = useState({
    subtotal: 0,
    totalDiscount: 0,
    totalTax: 0,
    shippingCost: 0,
    grandTotal: 0
  });

  // Initialize form with existing data
  useEffect(() => {
    if (initialData) {
      setFormData({
        supplier_id: initialData.supplier_id || '',
        expected_delivery_date: initialData.expected_delivery_date ? 
          new Date(initialData.expected_delivery_date).toISOString().split('T')[0] : '',
        priority: initialData.priority || 'medium',
        payment_terms: initialData.payment_terms || '',
        delivery_terms: initialData.delivery_terms || '',
        notes: initialData.notes || '',
        shipping_cost: initialData.shipping_cost || 0
      });

      if (initialData.items) {
        setItems(initialData.items);
      }
    }
  }, [initialData]);

  // Update supplier when selected
  useEffect(() => {
    if (formData.supplier_id) {
      const supplier = suppliers.find(s => s.id === formData.supplier_id);
      setSelectedSupplier(supplier || null);
      
      if (supplier?.payment_terms && !formData.payment_terms) {
        setFormData(prev => ({
          ...prev,
          payment_terms: supplier.payment_terms || ''
        }));
      }
    }
  }, [formData.supplier_id, suppliers]);

  // Filter products based on search
  useEffect(() => {
    if (productSearch.trim()) {
      const filtered = products.filter(product =>
        product.name.toLowerCase().includes(productSearch.toLowerCase()) ||
        product.code.toLowerCase().includes(productSearch.toLowerCase())
      );
      setFilteredProducts(filtered.slice(0, 10)); // Limit to 10 results
    } else {
      setFilteredProducts([]);
    }
  }, [productSearch, products]);

  // Calculate totals when items change
  useEffect(() => {
    calculateTotals();
  }, [items, formData.shipping_cost]);

  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + item.total_cost, 0);
    const totalDiscount = items.reduce((sum, item) => sum + item.discount_amount, 0);
    const totalTax = items.reduce((sum, item) => sum + item.tax_amount, 0);
    const shippingCost = parseFloat(formData.shipping_cost.toString()) || 0;
    const grandTotal = subtotal - totalDiscount + totalTax + shippingCost;

    setTotals({
      subtotal,
      totalDiscount,
      totalTax,
      shippingCost,
      grandTotal
    });
  };

  const calculateItemTotals = (item: Partial<PurchaseOrderItem>): PurchaseOrderItem => {
    const quantity = parseFloat(item.quantity_ordered?.toString() || '0');
    const unitCost = parseFloat(item.unit_cost?.toString() || '0');
    const discountPercentage = parseFloat(item.discount_percentage?.toString() || '0');
    const taxPercentage = parseFloat(item.tax_percentage?.toString() || '11');

    const totalCost = quantity * unitCost;
    const discountAmount = totalCost * (discountPercentage / 100);
    const taxableAmount = totalCost - discountAmount;
    const taxAmount = taxableAmount * (taxPercentage / 100);
    const lineTotal = taxableAmount + taxAmount;

    return {
      ...item,
      quantity_ordered: quantity,
      unit_cost: unitCost,
      discount_percentage: discountPercentage,
      tax_percentage: taxPercentage,
      total_cost: totalCost,
      discount_amount: discountAmount,
      tax_amount: taxAmount,
      line_total: lineTotal
    } as PurchaseOrderItem;
  };

  const addProduct = (product: Product) => {
    const existingItem = items.find(item => item.product_id === product.id);
    
    if (existingItem) {
      // Increase quantity if product already exists
      updateItem(items.indexOf(existingItem), {
        quantity_ordered: existingItem.quantity_ordered + 1
      });
    } else {
      // Add new item
      const newItem = calculateItemTotals({
        product_id: product.id,
        product_name: product.name,
        product_code: product.code,
        unit_of_measure: product.unit_of_measure,
        quantity_ordered: 1,
        unit_cost: product.last_purchase_price || 0,
        discount_percentage: 0,
        tax_percentage: 11
      });

      setItems(prev => [...prev, newItem]);
    }
    
    setProductSearch('');
    setFilteredProducts([]);
  };

  const updateItem = (index: number, updates: Partial<PurchaseOrderItem>) => {
    setItems(prev => {
      const newItems = [...prev];
      const updatedItem = calculateItemTotals({
        ...newItems[index],
        ...updates
      });
      newItems[index] = updatedItem;
      return newItems;
    });
  };

  const removeItem = (index: number) => {
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.supplier_id) {
      newErrors.supplier_id = 'Supplier is required';
    }

    if (items.length === 0) {
      newErrors.items = 'At least one item is required';
    }

    // Validate items
    items.forEach((item, index) => {
      if (item.quantity_ordered <= 0) {
        newErrors[`item_${index}_quantity`] = 'Quantity must be greater than 0';
      }
      if (item.unit_cost <= 0) {
        newErrors[`item_${index}_cost`] = 'Unit cost must be greater than 0';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const orderData = {
      ...formData,
      items,
      subtotal: totals.subtotal,
      tax_amount: totals.totalTax,
      discount_amount: totals.totalDiscount,
      shipping_cost: totals.shippingCost,
      total_amount: totals.grandTotal
    };

    onSubmit(orderData);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-red-100">
        <CardHeader className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
          <CardTitle className="flex items-center gap-2">
            <FaPlus className="h-5 w-5" />
            {initialData ? 'Edit Purchase Order' : 'New Purchase Order'}
          </CardTitle>
        </CardHeader>
      </Card>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Supplier Information */}
        <Card className="border-red-100">
          <CardHeader>
            <CardTitle className="text-red-600">Supplier Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="supplier_id">Supplier *</Label>
                <Select 
                  value={formData.supplier_id} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, supplier_id: value }))}
                >
                  <SelectTrigger className={errors.supplier_id ? 'border-red-500' : ''}>
                    <SelectValue placeholder="Select supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map(supplier => (
                      <SelectItem key={supplier.id} value={supplier.id}>
                        <div>
                          <div className="font-medium">{supplier.name}</div>
                          <div className="text-sm text-gray-500">{supplier.supplier_code}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.supplier_id && (
                  <p className="text-sm text-red-500 mt-1">{errors.supplier_id}</p>
                )}
              </div>

              <div>
                <Label htmlFor="expected_delivery_date">Expected Delivery Date</Label>
                <Input
                  id="expected_delivery_date"
                  type="date"
                  value={formData.expected_delivery_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, expected_delivery_date: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select 
                  value={formData.priority} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, priority: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">
                      <Badge variant="secondary">Low</Badge>
                    </SelectItem>
                    <SelectItem value="medium">
                      <Badge className="bg-yellow-100 text-yellow-800">Medium</Badge>
                    </SelectItem>
                    <SelectItem value="high">
                      <Badge className="bg-orange-100 text-orange-800">High</Badge>
                    </SelectItem>
                    <SelectItem value="urgent">
                      <Badge className="bg-red-100 text-red-800">Urgent</Badge>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="payment_terms">Payment Terms</Label>
                <Input
                  id="payment_terms"
                  value={formData.payment_terms}
                  onChange={(e) => setFormData(prev => ({ ...prev, payment_terms: e.target.value }))}
                  placeholder="e.g., Net 30"
                />
              </div>
            </div>

            {selectedSupplier && (
              <Alert>
                <FaCheckCircle className="h-4 w-4 text-green-500" />
                <AlertDescription>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <strong>Contact:</strong> {selectedSupplier.contact_person || 'N/A'}
                    </div>
                    <div>
                      <strong>Phone:</strong> {selectedSupplier.phone || 'N/A'}
                    </div>
                    <div>
                      <strong>Email:</strong> {selectedSupplier.email || 'N/A'}
                    </div>
                    <div>
                      <strong>Lead Time:</strong> {selectedSupplier.lead_time_days || 'N/A'} days
                    </div>
                  </div>
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Product Selection */}
        <Card className="border-red-100">
          <CardHeader>
            <CardTitle className="text-red-600">Add Products</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <div className="flex items-center space-x-2">
                <FaSearch className="h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search products by name or code..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="flex-1"
                />
              </div>
              
              {filteredProducts.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
                  {filteredProducts.map(product => (
                    <div
                      key={product.id}
                      className="p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                      onClick={() => addProduct(product)}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="font-medium">{product.name}</div>
                          <div className="text-sm text-gray-500">
                            Code: {product.code} | Stock: {product.current_stock} {product.unit_of_measure}
                          </div>
                        </div>
                        <Button size="sm" variant="outline">
                          <FaPlus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {errors.items && (
              <p className="text-sm text-red-500 mt-2">{errors.items}</p>
            )}
          </CardContent>
        </Card>

        {/* Order Items */}
        {items.length > 0 && (
          <Card className="border-red-100">
            <CardHeader>
              <CardTitle className="text-red-600">Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {items.map((item, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
                      <div className="md:col-span-2">
                        <Label>Product</Label>
                        <div className="font-medium">{item.product_name}</div>
                        <div className="text-sm text-gray-500">{item.product_code}</div>
                      </div>

                      <div>
                        <Label htmlFor={`quantity_${index}`}>Quantity</Label>
                        <Input
                          id={`quantity_${index}`}
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.quantity_ordered}
                          onChange={(e) => updateItem(index, { quantity_ordered: parseFloat(e.target.value) || 0 })}
                          className={errors[`item_${index}_quantity`] ? 'border-red-500' : ''}
                        />
                        {errors[`item_${index}_quantity`] && (
                          <p className="text-xs text-red-500 mt-1">{errors[`item_${index}_quantity`]}</p>
                        )}
                      </div>

                      <div>
                        <Label htmlFor={`unit_cost_${index}`}>Unit Cost</Label>
                        <Input
                          id={`unit_cost_${index}`}
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unit_cost}
                          onChange={(e) => updateItem(index, { unit_cost: parseFloat(e.target.value) || 0 })}
                          className={errors[`item_${index}_cost`] ? 'border-red-500' : ''}
                        />
                        {errors[`item_${index}_cost`] && (
                          <p className="text-xs text-red-500 mt-1">{errors[`item_${index}_cost`]}</p>
                        )}
                      </div>

                      <div>
                        <Label htmlFor={`discount_${index}`}>Discount %</Label>
                        <Input
                          id={`discount_${index}`}
                          type="number"
                          min="0"
                          max="100"
                          step="0.01"
                          value={item.discount_percentage}
                          onChange={(e) => updateItem(index, { discount_percentage: parseFloat(e.target.value) || 0 })}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <Label>Line Total</Label>
                          <div className="font-medium text-lg">
                            {formatCurrency(item.line_total)}
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeItem(index)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <FaTrash className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <Textarea
                        placeholder="Item notes (optional)"
                        value={item.notes || ''}
                        onChange={(e) => updateItem(index, { notes: e.target.value })}
                        rows={2}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Order Totals */}
        {items.length > 0 && (
          <Card className="border-red-100">
            <CardHeader>
              <CardTitle className="text-red-600 flex items-center gap-2">
                <FaCalculator className="h-5 w-5" />
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="shipping_cost">Shipping Cost</Label>
                    <Input
                      id="shipping_cost"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.shipping_cost}
                      onChange={(e) => setFormData(prev => ({ ...prev, shipping_cost: parseFloat(e.target.value) || 0 }))}
                    />
                  </div>

                  <div>
                    <Label htmlFor="delivery_terms">Delivery Terms</Label>
                    <Input
                      id="delivery_terms"
                      value={formData.delivery_terms}
                      onChange={(e) => setFormData(prev => ({ ...prev, delivery_terms: e.target.value }))}
                      placeholder="e.g., FOB Destination"
                    />
                  </div>

                  <div>
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                      placeholder="Additional notes for this purchase order"
                      rows={3}
                    />
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>{formatCurrency(totals.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-green-600">
                      <span>Discount:</span>
                      <span>-{formatCurrency(totals.totalDiscount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tax (PPN):</span>
                      <span>{formatCurrency(totals.totalTax)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shipping:</span>
                      <span>{formatCurrency(totals.shippingCost)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-lg font-bold text-red-600">
                      <span>Grand Total:</span>
                      <span>{formatCurrency(totals.grandTotal)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Form Actions */}
        <div className="flex justify-end space-x-4">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isLoading || items.length === 0}
            className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
          >
            <FaSave className="h-4 w-4 mr-2" />
            {isLoading ? 'Saving...' : (initialData ? 'Update Order' : 'Create Order')}
          </Button>
        </div>
      </form>
    </div>
  );
};
