import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { FaPlus, FaTrash, FaEdit, FaSave, FaTimes } from 'react-icons/fa';

interface ReceiptItemProps {
  receiptId: string;
  onUpdate?: (items: ReceiptItem[]) => void;
}

interface ReceiptItem {
  id: string;
  productId: string;
  productName: string;
  batchNumber: string;
  expiryDate: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  unit: string;
}

const FixedPart5: React.FC<ReceiptItemProps> = ({ receiptId, onUpdate }) => {
  const [items, setItems] = useState<ReceiptItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<ReceiptItem>>({});
  const [newItem, setNewItem] = useState<Partial<ReceiptItem>>({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);

  // Mock data for demonstration
  const mockItems: ReceiptItem[] = [
    {
      id: '1',
      productId: 'PRD001',
      productName: 'Paracetamol 500mg',
      batchNumber: 'PCM001',
      expiryDate: '2026-12-31',
      quantity: 100,
      unitPrice: 5000,
      totalPrice: 500000,
      unit: 'tablet'
    },
    {
      id: '2',
      productId: 'PRD002',
      productName: 'Amoxicillin 250mg',
      batchNumber: 'AMX002',
      expiryDate: '2026-06-30',
      quantity: 50,
      unitPrice: 8000,
      totalPrice: 400000,
      unit: 'kapsul'
    },
    {
      id: '3',
      productId: 'PRD003',
      productName: 'Vitamin C 1000mg',
      batchNumber: 'VTC003',
      expiryDate: '2027-03-15',
      quantity: 200,
      unitPrice: 3000,
      totalPrice: 600000,
      unit: 'tablet'
    }
  ];

  useEffect(() => {
    const loadItems = async () => {
      try {
        setLoading(true);
        // In real implementation, this would be an API call
        // const response = await axios.get(`/api/inventory/receipts/${receiptId}/items`);
        // setItems(response.data);
        
        // Using mock data for now
        setTimeout(() => {
          setItems(mockItems);
          setLoading(false);
        }, 500);
      } catch (error) {
        console.error('Error loading receipt items:', error);
        setItems(mockItems);
        setLoading(false);
      }
    };

    if (receiptId) {
      loadItems();
    }
  }, [receiptId]);

  const handleEdit = (item: ReceiptItem) => {
    setEditingId(item.id);
    setEditForm(item);
  };

  const handleSaveEdit = async () => {
    try {
      // In real implementation, this would be an API call
      // await axios.put(`/api/inventory/receipts/${receiptId}/items/${editingId}`, editForm);
      
      const updatedItems = items.map(item => 
        item.id === editingId ? { ...item, ...editForm } as ReceiptItem : item
      );
      
      setItems(updatedItems);
      setEditingId(null);
      setEditForm({});
      
      if (onUpdate) {
        onUpdate(updatedItems);
      }
    } catch (error) {
      console.error('Error updating item:', error);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleDelete = async (itemId: string) => {
    try {
      // In real implementation, this would be an API call
      // await axios.delete(`/api/inventory/receipts/${receiptId}/items/${itemId}`);
      
      const updatedItems = items.filter(item => item.id !== itemId);
      setItems(updatedItems);
      
      if (onUpdate) {
        onUpdate(updatedItems);
      }
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  const handleAddItem = async () => {
    try {
      // In real implementation, this would be an API call
      // const response = await axios.post(`/api/inventory/receipts/${receiptId}/items`, newItem);
      
      const newItemWithId: ReceiptItem = {
        ...newItem,
        id: Date.now().toString(),
        totalPrice: (newItem.quantity || 0) * (newItem.unitPrice || 0)
      } as ReceiptItem;
      
      const updatedItems = [...items, newItemWithId];
      setItems(updatedItems);
      setNewItem({});
      setShowAddForm(false);
      
      if (onUpdate) {
        onUpdate(updatedItems);
      }
    } catch (error) {
      console.error('Error adding item:', error);
    }
  };

  const calculateTotal = () => {
    return items.reduce((total, item) => total + item.totalPrice, 0);
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex justify-center items-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-600"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Item Penerimaan</CardTitle>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setShowAddForm(true)}
            disabled={showAddForm}
          >
            <FaPlus className="w-4 h-4 mr-2" />
            Tambah Item
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Add New Item Form */}
        {showAddForm && (
          <Card className="mb-4 border-red-200">
            <CardHeader>
              <CardTitle className="text-sm">Tambah Item Baru</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="newProductName">Nama Produk</Label>
                  <Input
                    id="newProductName"
                    value={newItem.productName || ''}
                    onChange={(e) => setNewItem({ ...newItem, productName: e.target.value })}
                    placeholder="Nama produk"
                  />
                </div>
                <div>
                  <Label htmlFor="newBatchNumber">Batch Number</Label>
                  <Input
                    id="newBatchNumber"
                    value={newItem.batchNumber || ''}
                    onChange={(e) => setNewItem({ ...newItem, batchNumber: e.target.value })}
                    placeholder="Batch number"
                  />
                </div>
                <div>
                  <Label htmlFor="newExpiryDate">Tanggal Kadaluarsa</Label>
                  <Input
                    id="newExpiryDate"
                    type="date"
                    value={newItem.expiryDate || ''}
                    onChange={(e) => setNewItem({ ...newItem, expiryDate: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="newQuantity">Jumlah</Label>
                  <Input
                    id="newQuantity"
                    type="number"
                    value={newItem.quantity || ''}
                    onChange={(e) => setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="newUnitPrice">Harga Satuan</Label>
                  <Input
                    id="newUnitPrice"
                    type="number"
                    value={newItem.unitPrice || ''}
                    onChange={(e) => setNewItem({ ...newItem, unitPrice: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="newUnit">Satuan</Label>
                  <Input
                    id="newUnit"
                    value={newItem.unit || ''}
                    onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                    placeholder="tablet/kapsul/ml"
                  />
                </div>
                <div className="flex items-end gap-2">
                  <Button size="sm" onClick={handleAddItem}>
                    <FaSave className="w-3 h-3 mr-2" />
                    Simpan
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => {
                      setShowAddForm(false);
                      setNewItem({});
                    }}
                  >
                    <FaTimes className="w-3 h-3 mr-2" />
                    Batal
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Items Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produk</TableHead>
                <TableHead>Batch</TableHead>
                <TableHead>Kadaluarsa</TableHead>
                <TableHead>Jumlah</TableHead>
                <TableHead>Harga Satuan</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    {editingId === item.id ? (
                      <Input
                        value={editForm.productName || ''}
                        onChange={(e) => setEditForm({ ...editForm, productName: e.target.value })}
                        className="w-full"
                      />
                    ) : (
                      <div className="font-medium">{item.productName}</div>
                    )}
                  </TableCell>
                  <TableCell>
                    {editingId === item.id ? (
                      <Input
                        value={editForm.batchNumber || ''}
                        onChange={(e) => setEditForm({ ...editForm, batchNumber: e.target.value })}
                        className="w-full"
                      />
                    ) : (
                      item.batchNumber
                    )}
                  </TableCell>
                  <TableCell>
                    {editingId === item.id ? (
                      <Input
                        type="date"
                        value={editForm.expiryDate || ''}
                        onChange={(e) => setEditForm({ ...editForm, expiryDate: e.target.value })}
                        className="w-full"
                      />
                    ) : (
                      new Date(item.expiryDate).toLocaleDateString('id-ID')
                    )}
                  </TableCell>
                  <TableCell>
                    {editingId === item.id ? (
                      <Input
                        type="number"
                        value={editForm.quantity || ''}
                        onChange={(e) => setEditForm({ ...editForm, quantity: parseInt(e.target.value) || 0 })}
                        className="w-20"
                      />
                    ) : (
                      `${item.quantity} ${item.unit}`
                    )}
                  </TableCell>
                  <TableCell>
                    {editingId === item.id ? (
                      <Input
                        type="number"
                        value={editForm.unitPrice || ''}
                        onChange={(e) => setEditForm({ ...editForm, unitPrice: parseInt(e.target.value) || 0 })}
                        className="w-24"
                      />
                    ) : (
                      `Rp ${item.unitPrice.toLocaleString('id-ID')}`
                    )}
                  </TableCell>
                  <TableCell className="font-medium">
                    Rp {item.totalPrice.toLocaleString('id-ID')}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {editingId === item.id ? (
                        <>
                          <Button variant="outline" size="sm" onClick={handleSaveEdit}>
                            <FaSave className="w-3 h-3" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={handleCancelEdit}>
                            <FaTimes className="w-3 h-3" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button variant="outline" size="sm" onClick={() => handleEdit(item)}>
                            <FaEdit className="w-3 h-3" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleDelete(item.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <FaTrash className="w-3 h-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {items.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            Belum ada item yang ditambahkan
          </div>
        )}

        {/* Total */}
        {items.length > 0 && (
          <div className="mt-4 pt-4 border-t">
            <div className="flex justify-end">
              <div className="text-lg font-bold">
                Total: Rp {calculateTotal().toLocaleString('id-ID')}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default FixedPart5;
