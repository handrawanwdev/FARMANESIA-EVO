import React, { useState, useEffect } from 'react';
import { InventoryReturn, ReturnItem } from '../../modules/inventory/types/return-types';

// Define ReturnStatus enum locally to fix import error
enum ReturnStatus {
  DRAFT = 'draft',
  PENDING = 'pending', 
  APPROVED = 'approved',
  REJECTED = 'rejected',
  COMPLETE = 'complete',
  CANCELLED = 'cancelled'
}

// Interface untuk props yang diterima
interface CreateReturnPageProps {
  service: any; // Akan menggunakan service yang diinjeksi
}

// Komponen untuk membuat retur baru
export const CreateReturnPage: React.FC<CreateReturnPageProps> = ({ service }) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [selectedSupplier, setSelectedSupplier] = useState<string>('');
  const [returnItems, setReturnItems] = useState<ReturnItem[]>([]);
  const [returnData, setReturnData] = useState<Partial<InventoryReturn>>({
    status: ReturnStatus.DRAFT,
    returnDate: new Date().toISOString().split('T')[0],
    returnNumber: '',
    supplierId: '',
    supplierName: '',
    notes: '',
    items: [],
    total: 0,
    createdBy: 'user',
  });

  // Load supplier data
  useEffect(() => {
    // Dummy supplier data, akan diganti dengan data dari API
    setSuppliers([
      { id: '1', name: 'PT Supplier Obat' },
      { id: '2', name: 'CV Farmasi Jaya' },
      { id: '3', name: 'PT Distributor Medika' },
    ]);
  }, []);

  // Handle select supplier
  const handleSelectSupplier = (supplierId: string) => {
    const supplier = suppliers.find(s => s.id === supplierId);
    if (supplier) {
      setSelectedSupplier(supplierId);
      setReturnData(prev => ({
        ...prev,
        supplierId: supplier.id,
        supplierName: supplier.name,
      }));
    }
  };

  // Handle add item
  const handleAddItem = (item: ReturnItem) => {
    setReturnItems(prev => [...prev, item]);
    setReturnData(prev => ({
      ...prev,
      items: [...(prev.items || []), item],
      total: (prev.total || 0) + (item.quantity * item.unitPrice),
    }));
  };

  // Handle remove item
  const handleRemoveItem = (index: number) => {
    const item = returnItems[index];
    setReturnItems(prev => prev.filter((_, i) => i !== index));
    setReturnData(prev => ({
      ...prev,
      items: (prev.items || []).filter((_, i) => i !== index),
      total: (prev.total || 0) - (item.quantity * item.unitPrice),
    }));
  };

  // Handle save return
  const handleSaveReturn = async () => {
    try {
      setLoading(true);
      // Validasi data dasar
      if (!returnData.supplierId || !returnData.items?.length) {
        alert('Mohon lengkapi data supplier dan tambahkan minimal 1 item');
        setLoading(false);
        return;
      }

      // Panggil service untuk menyimpan data
      const savedReturn = await service.createReturn(returnData as InventoryReturn);
      alert(`Retur berhasil disimpan dengan ID: ${savedReturn.id}`);
      
      // Reset form
      setReturnItems([]);
      setSelectedSupplier('');
      setReturnData({
        status: ReturnStatus.DRAFT,
        returnDate: new Date().toISOString().split('T')[0],
        returnNumber: '',
        supplierId: '',
        supplierName: '',
        notes: '',
        items: [],
        total: 0,
        createdBy: 'user',
      });
    } catch (error) {
      console.error('Error creating return:', error);
      alert('Gagal menyimpan retur. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Form Section */}
      <div className="bg-white p-6 rounded-lg shadow border border-red-100">
        <h2 className="text-xl font-semibold text-red-600 mb-4">Form Retur Barang</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Tanggal Retur</label>
            <input
              type="date"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
              value={returnData.returnDate}
              onChange={(e) => setReturnData(prev => ({ ...prev, returnDate: e.target.value }))}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700">Supplier</label>
            <select
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
              value={selectedSupplier}
              onChange={(e) => handleSelectSupplier(e.target.value)}
            >
              <option value="">Pilih Supplier</option>
              {suppliers.map(supplier => (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Catatan</label>
            <textarea
              rows={3}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
              value={returnData.notes || ''}
              onChange={(e) => setReturnData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Alasan retur, kondisi barang, dsb."
            />
          </div>
        </div>
      </div>
      
      {/* Item Section */}
      <div className="bg-white p-6 rounded-lg shadow border border-red-100">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-red-600">Item Retur</h2>
          <button
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            onClick={() => {
              // Simulasi add item
              handleAddItem({
                productId: '1',
                productName: 'Paracetamol 500mg',
                batchNumber: 'PCM-123',
                quantity: 10,
                unit: 'Strip',
                unitPrice: 5000,
                reason: 'Kedaluwarsa',
                expiryDate: '2023-12-31',
              });
            }}
          >
            Tambah Item
          </button>
        </div>
        
        {returnItems.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            Belum ada item retur. Klik "Tambah Item" untuk menambahkan produk.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-red-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                    Produk
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                    Batch
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                    Exp. Date
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                    Qty
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                    Harga
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                    Subtotal
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                    Alasan
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {returnItems.map((item, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.productName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.batchNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.expiryDate}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(item.unitPrice)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(item.quantity * item.unitPrice)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.reason}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleRemoveItem(index)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-red-50">
                  <td colSpan={5} className="px-6 py-3 text-right text-sm font-medium text-red-700">
                    Total
                  </td>
                  <td className="px-6 py-3 text-left text-sm font-bold text-red-700">
                    {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(returnData.total || 0)}
                  </td>
                  <td colSpan={2}></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
      
      {/* Action Buttons */}
      <div className="flex justify-end space-x-3">
        <button
          className="px-6 py-2 border border-red-300 rounded-md shadow-sm text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
          onClick={() => {
            // Reset form
            setReturnItems([]);
            setSelectedSupplier('');
            setReturnData({
              status: ReturnStatus.DRAFT,
              returnDate: new Date().toISOString().split('T')[0],
              returnNumber: '',
              supplierId: '',
              supplierName: '',
              notes: '',
              items: [],
              total: 0,
              createdBy: 'user',
            });
          }}
        >
          Batal
        </button>
        <button
          className="px-6 py-2 border border-transparent rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
          onClick={handleSaveReturn}
          disabled={loading}
        >
          {loading ? 'Menyimpan...' : 'Simpan Retur'}
        </button>
      </div>
    </div>
  );
};

export default CreateReturnPage;
