import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import CustomersLayout from '@/components/customers/CustomersLayout';
import { Customer, CustomerPurchaseHistory } from '@/types/customer';
import { mockCustomers, mockPurchaseHistory } from '@/data/mockCustomers';
import { formatCurrency } from '@/utils/format';
import { FaCalendarAlt, FaReceipt, FaBoxOpen, FaCreditCard, FaCheckCircle, FaTimesCircle, FaInfoCircle } from 'react-icons/fa';

const CustomerHistoryPage: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;
  
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [purchases, setPurchases] = useState<CustomerPurchaseHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFromMock, setIsFromMock] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState<CustomerPurchaseHistory | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Fetch customer data
        const customerResponse = await fetch(`/api/customers?id=${id}`);
        if (!customerResponse.ok) {
          throw new Error('Failed to fetch customer data');
        }
        const customerData = await customerResponse.json();
        setCustomer(customerData || null);
        
        // Fetch purchase history
        const historyResponse = await fetch(`/api/customers/purchase-history?customerId=${id}`);
        if (!historyResponse.ok) {
          throw new Error('Failed to fetch purchase history');
        }
        const historyData = await historyResponse.json();
        setPurchases(historyData.history || []);
        setIsFromMock(historyData.isFromMock || false);
      } catch (error) {
        console.error('Error fetching data:', error);
        // Fallback to mock data
        const mockCustomer = mockCustomers.find(c => c.id === id);
        setCustomer(mockCustomer || null);
        
        const mockHistory = mockPurchaseHistory.filter(p => p.customerId === id);
        setPurchases(mockHistory);
        setIsFromMock(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleViewDetails = (purchase: CustomerPurchaseHistory) => {
    setSelectedPurchase(purchase);
    setShowDetails(true);
  };

  // Helper function to format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'text-green-600 bg-green-50 border-green-100';
      case 'PENDING':
        return 'text-orange-600 bg-orange-50 border-orange-100';
      case 'CANCELLED':
        return 'text-red-600 bg-red-50 border-red-100';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <FaCheckCircle className="text-green-600" />;
      case 'PENDING':
        return <FaInfoCircle className="text-orange-600" />;
      case 'CANCELLED':
        return <FaTimesCircle className="text-red-600" />;
      default:
        return <FaInfoCircle className="text-gray-600" />;
    }
  };

  return (
    <CustomersLayout title="Riwayat Pembelian | FARMANESIA-EVO">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Riwayat Pembelian</h1>
            {customer && (
              <p className="text-gray-500">
                Pelanggan: <span className="font-medium">{customer.name}</span>
              </p>
            )}
          </div>
          
          <button
            onClick={() => router.back()}
            className="px-4 py-2 text-red-600 border border-red-200 rounded-md hover:bg-red-50"
          >
            Kembali
          </button>
        </div>
        
        {isLoading ? (
          <div className="flex justify-center my-12">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full border-t-4 border-red-600 border-r-4 border-r-transparent animate-spin"></div>
              <p className="mt-4 text-red-600">Memuat data...</p>
            </div>
          </div>
        ) : purchases.length > 0 ? (
          <div className="space-y-6">
            {/* Purchase List */}
            <div className="bg-white border border-red-100 rounded-lg shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-red-600 to-orange-500 py-3 px-4">
                <h2 className="text-white font-medium">Daftar Transaksi</h2>
              </div>
              <div className="divide-y divide-gray-100">
                {purchases.map((purchase) => (
                  <div key={purchase.id} className="p-4 hover:bg-gray-50">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <FaReceipt className="text-red-500" />
                          <span className="font-medium">{purchase.invoiceNumber}</span>
                          <span className={`text-xs px-2 py-1 rounded-full border ${getStatusColor(purchase.status)} flex items-center gap-1`}>
                            {getStatusIcon(purchase.status)}
                            <span>{purchase.status}</span>
                          </span>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <FaCalendarAlt className="text-red-500" />
                            <span>{formatDate(purchase.date)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <FaCreditCard className="text-red-500" />
                            <span>{purchase.paymentMethod}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <FaBoxOpen className="text-red-500" />
                            <span>{purchase.items.length} item</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-sm text-gray-500">Total</div>
                          <div className="font-semibold text-red-600">{formatCurrency(purchase.totalAmount)}</div>
                        </div>
                        <button
                          onClick={() => handleViewDetails(purchase)}
                          className="px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md text-sm"
                        >
                          Detail
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Data Source Indicator */}
            {isFromMock && (
              <div className="text-center">
                <div className="inline-block px-3 py-1 rounded-full bg-orange-100 text-orange-600 text-sm">
                  Data Simulasi
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white border border-red-100 rounded-lg shadow-sm p-12 text-center">
            <FaReceipt className="mx-auto text-red-300 text-4xl mb-3" />
            <h3 className="text-lg font-medium text-gray-700 mb-1">Belum Ada Riwayat Pembelian</h3>
            <p className="text-gray-500">Pelanggan ini belum memiliki riwayat pembelian</p>
          </div>
        )}
        
        {/* Purchase Details Modal */}
        {showDetails && selectedPurchase && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center">
                <h3 className="text-lg font-medium">Detail Transaksi</h3>
                <button
                  onClick={() => setShowDetails(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                </button>
              </div>
              <div className="px-6 py-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <p className="text-sm text-gray-500">No. Invoice</p>
                    <p className="font-medium">{selectedPurchase.invoiceNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Tanggal</p>
                    <p>{formatDate(selectedPurchase.date)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <p className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm border ${getStatusColor(selectedPurchase.status)}`}>
                      {getStatusIcon(selectedPurchase.status)}
                      <span>{selectedPurchase.status}</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Metode Pembayaran</p>
                    <p>{selectedPurchase.paymentMethod}</p>
                  </div>
                </div>
                
                {/* Items */}
                <div className="mb-6">
                  <h4 className="font-medium mb-3">Item Pembelian</h4>
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produk</th>
                          <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Qty</th>
                          <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Harga</th>
                          <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {selectedPurchase.items.map((item) => (
                          <tr key={item.id}>
                            <td className="px-4 py-3">{item.productName}</td>
                            <td className="px-4 py-3 text-center">{item.quantity}</td>
                            <td className="px-4 py-3 text-right">{formatCurrency(item.unitPrice)}</td>
                            <td className="px-4 py-3 text-right font-medium">{formatCurrency(item.subtotal)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-gray-50 font-medium">
                        <tr>
                          <td colSpan={3} className="px-4 py-3 text-right">Total</td>
                          <td className="px-4 py-3 text-right text-red-600">
                            {formatCurrency(selectedPurchase.totalAmount)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
                
                <div className="flex justify-end">
                  <button
                    onClick={() => setShowDetails(false)}
                    className="px-4 py-2 bg-gray-100 rounded-md text-gray-700 hover:bg-gray-200"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </CustomersLayout>
  );
};

export default CustomerHistoryPage;
