import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { FaEdit, FaSave, FaTimes, FaCheck } from 'react-icons/fa';

interface ReceiptDetailProps {
  receiptId: string;
  onUpdate?: (data: any) => void;
}

interface ReceiptInfo {
  id: string;
  receiptNumber: string;
  supplierName: string;
  receiptDate: string;
  status: 'draft' | 'pending' | 'approved' | 'rejected';
  totalAmount: number;
  notes: string;
}

const FixedPart1: React.FC<ReceiptDetailProps> = ({ receiptId, onUpdate }) => {
  const [receiptInfo, setReceiptInfo] = useState<ReceiptInfo | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<ReceiptInfo>>({});
  const [loading, setLoading] = useState(true);

  // Mock data for demonstration
  const mockReceiptInfo: ReceiptInfo = {
    id: receiptId,
    receiptNumber: 'RCP-2025-001',
    supplierName: 'PT Kimia Farma',
    receiptDate: '2025-01-15',
    status: 'approved',
    totalAmount: 2500000,
    notes: 'Penerimaan barang sesuai dengan PO-2025-001'
  };

  useEffect(() => {
    const loadReceiptInfo = async () => {
      try {
        setLoading(true);
        // In real implementation, this would be an API call
        // const response = await axios.get(`/api/inventory/receipts/${receiptId}`);
        // setReceiptInfo(response.data);
        
        // Using mock data for now
        setTimeout(() => {
          setReceiptInfo(mockReceiptInfo);
          setEditForm(mockReceiptInfo);
          setLoading(false);
        }, 500);
      } catch (error) {
        console.error('Error loading receipt info:', error);
        setReceiptInfo(mockReceiptInfo);
        setEditForm(mockReceiptInfo);
        setLoading(false);
      }
    };

    if (receiptId) {
      loadReceiptInfo();
    }
  }, [receiptId]);

  const handleEdit = () => {
    setIsEditing(true);
    setEditForm(receiptInfo || {});
  };

  const handleSave = async () => {
    try {
      // In real implementation, this would be an API call
      // await axios.put(`/api/inventory/receipts/${receiptId}`, editForm);
      
      setReceiptInfo({ ...receiptInfo, ...editForm } as ReceiptInfo);
      setIsEditing(false);
      
      if (onUpdate) {
        onUpdate(editForm);
      }
    } catch (error) {
      console.error('Error updating receipt info:', error);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditForm(receiptInfo || {});
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      draft: 'secondary',
      pending: 'outline',
      approved: 'default',
      rejected: 'destructive'
    };
    
    const labels = {
      draft: 'Draft',
      pending: 'Menunggu',
      approved: 'Disetujui',
      rejected: 'Ditolak'
    };

    return (
      <Badge variant={variants[status as keyof typeof variants] as any}>
        {labels[status as keyof typeof labels]}
      </Badge>
    );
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

  if (!receiptInfo) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-gray-500">
            Data penerimaan tidak ditemukan
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Informasi Penerimaan</CardTitle>
          <div className="flex gap-2">
            {!isEditing ? (
              <Button variant="outline" size="sm" onClick={handleEdit}>
                <FaEdit className="w-4 h-4 mr-2" />
                Edit
              </Button>
            ) : (
              <>
                <Button variant="outline" size="sm" onClick={handleSave}>
                  <FaSave className="w-4 h-4 mr-2" />
                  Simpan
                </Button>
                <Button variant="outline" size="sm" onClick={handleCancel}>
                  <FaTimes className="w-4 h-4 mr-2" />
                  Batal
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-4">
            <div>
              <Label htmlFor="receiptNumber">Nomor Penerimaan</Label>
              {isEditing ? (
                <Input
                  id="receiptNumber"
                  value={editForm.receiptNumber || ''}
                  onChange={(e) => setEditForm({ ...editForm, receiptNumber: e.target.value })}
                />
              ) : (
                <div className="font-medium">{receiptInfo.receiptNumber}</div>
              )}
            </div>
            
            <div>
              <Label htmlFor="supplierName">Supplier</Label>
              {isEditing ? (
                <Input
                  id="supplierName"
                  value={editForm.supplierName || ''}
                  onChange={(e) => setEditForm({ ...editForm, supplierName: e.target.value })}
                />
              ) : (
                <div className="font-medium">{receiptInfo.supplierName}</div>
              )}
            </div>
            
            <div>
              <Label htmlFor="receiptDate">Tanggal Penerimaan</Label>
              {isEditing ? (
                <Input
                  id="receiptDate"
                  type="date"
                  value={editForm.receiptDate || ''}
                  onChange={(e) => setEditForm({ ...editForm, receiptDate: e.target.value })}
                />
              ) : (
                <div className="font-medium">
                  {new Date(receiptInfo.receiptDate).toLocaleDateString('id-ID')}
                </div>
              )}
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <Label>Status</Label>
              <div>{getStatusBadge(receiptInfo.status)}</div>
            </div>
            
            <div>
              <Label>Total Amount</Label>
              <div className="font-medium text-lg">
                Rp {receiptInfo.totalAmount.toLocaleString('id-ID')}
              </div>
            </div>
            
            <div>
              <Label htmlFor="notes">Catatan</Label>
              {isEditing ? (
                <Input
                  id="notes"
                  value={editForm.notes || ''}
                  onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                  placeholder="Tambahkan catatan..."
                />
              ) : (
                <div className="text-sm text-gray-600">
                  {receiptInfo.notes || 'Tidak ada catatan'}
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FixedPart1;
