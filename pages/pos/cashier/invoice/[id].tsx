import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import {
  CreditCardIcon,
  BanknotesIcon,
  QrCodeIcon,
  PrinterIcon,
  DocumentCheckIcon,
  ExclamationTriangleIcon,
  ChevronLeftIcon
} from '@heroicons/react/24/outline';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorDisplay from '@/components/ErrorDisplay';

// Interface untuk data invoice
interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

interface InvoiceData {
  id: string;
  invoiceNumber: string;
  prescriptionId: string;
  patientName: string;
  patientId: string;
  totalAmount: number;
  dispensingFee: number;
  tax: number;
  grandTotal: number;
  items: InvoiceItem[];
  status: 'PENDING' | 'PAID' | 'CANCELLED';
  createdAt: string;
  paidAt?: string;
  paymentMethod?: 'CASH' | 'CARD' | 'TRANSFER' | 'QRIS';
}

export default function InvoiceDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { data: session, status } = useSession();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD' | 'TRANSFER' | 'QRIS'>('CASH');
  const [amountPaid, setAmountPaid] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [change, setChange] = useState(0);
  
  // Fetch invoice data
  useEffect(() => {
    async function fetchInvoiceData() {
      if (!id || !session) return;
      
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(`/api/pos/invoices/${id}`);
        
        if (!response.ok) {
          throw new Error(`Error fetching invoice: ${response.status}`);
        }
        
        const data = await response.json();
        setInvoice(data);
        // Isi otomatis jumlah pembayaran dengan total tagihan
        setAmountPaid(data.grandTotal.toString());
      } catch (err) {
        console.error('Failed to fetch invoice:', err);
        setError('Gagal memuat data invoice.');
      } finally {
        setLoading(false);
      }
    }
    
    fetchInvoiceData();
  }, [id, session]);
  
  // Proses pembayaran
  const handleProcessPayment = async () => {
    if (!invoice || !id) return;
    
    try {
      setProcessingPayment(true);
      setError(null);
      
      // Validasi jumlah pembayaran untuk metode CASH
      if (paymentMethod === 'CASH') {
        const paidAmount = parseFloat(amountPaid);
        if (isNaN(paidAmount) || paidAmount < invoice.grandTotal) {
          setError('Jumlah pembayaran tidak mencukupi.');
          setProcessingPayment(false);
          return;
        }
        
        // Hitung kembalian
        setChange(paidAmount - invoice.grandTotal);
      }
      
      // Kirim data pembayaran ke API
      const response = await fetch(`/api/pos/invoices/${id}/payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paymentMethod,
          amountPaid: parseFloat(amountPaid),
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Gagal memproses pembayaran.');
      }
      
      // Update status invoice
      const updatedInvoice = await response.json();
      setInvoice(updatedInvoice);
      setPaymentSuccess(true);
      
    } catch (err) {
      console.error('Payment processing error:', err);
      setError(`Gagal memproses pembayaran: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setProcessingPayment(false);
    }
  };
  
  // Cetak invoice
  const handlePrintInvoice = () => {
    window.print();
  };
  
  // Handler untuk update jumlah pembayaran
  const handleAmountPaidChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Hanya terima angka dan tanda koma/titik
    if (/^[0-9]*[.,]?[0-9]*$/.test(value)) {
      setAmountPaid(value);
    }
  };
  
  // Cek jika loading
  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }
  
  // Cek jika tidak terautentikasi
  if (status === 'unauthenticated') {
    router.push('/auth/signin');
    return null;
  }
  
  // Cek jika role tidak memiliki akses
  const allowedRoles = ['ADMIN', 'CASHIER'];
  if (!allowedRoles.includes(session?.user?.role as string)) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
            <div className="text-center">
              <ExclamationTriangleIcon className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900">Akses Terbatas</h3>
              <p className="mt-2 text-sm text-gray-500">
                Anda tidak memiliki izin untuk mengakses halaman ini.
              </p>
              <div className="mt-6">
                <button
                  type="button"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                  onClick={() => router.push('/')}
                >
                  Kembali ke Beranda
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <>
      <Head>
        <title>
          {invoice ? `Invoice #${invoice.invoiceNumber}` : 'Loading...'} | FARMANESIA-EVO
        </title>
      </Head>
      
      <div className="py-6">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-6 flex items-center">
            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
            >
              <ChevronLeftIcon className="-ml-0.5 mr-2 h-4 w-4" />
              Kembali
            </button>
            <h1 className="ml-4 text-2xl font-bold text-gray-900 flex-grow">
              Invoice {invoice?.invoiceNumber}
            </h1>
            <div className="print:hidden">
              <button
                type="button"
                onClick={handlePrintInvoice}
                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
              >
                <PrinterIcon className="-ml-0.5 mr-2 h-4 w-4" />
                Cetak
              </button>
            </div>
          </div>
          
          {error && (
            <div className="mb-6 print:hidden">
              <ErrorDisplay message={error} />
            </div>
          )}
          
          {paymentSuccess && (
            <div className="mb-6 rounded-md bg-green-50 p-4 print:hidden">
              <div className="flex">
                <div className="flex-shrink-0">
                  <DocumentCheckIcon className="h-5 w-5 text-green-400" aria-hidden="true" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-green-800">Pembayaran Berhasil</h3>
                  <div className="mt-2 text-sm text-green-700">
                    <p>Pembayaran telah berhasil diproses. Invoice telah diupdate.</p>
                    {change > 0 && (
                      <p className="font-bold mt-1">
                        Kembalian: {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(change)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Invoice Card */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            {/* Invoice Status */}
            {invoice && (
              <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
                <div>
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Invoice #{invoice.invoiceNumber}
                  </h3>
                  <p className="mt-1 max-w-2xl text-sm text-gray-500">
                    {format(new Date(invoice.createdAt), 'dd MMMM yyyy, HH:mm', { locale: id })}
                  </p>
                </div>
                <div>
                  <span
                    className={`inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium ${
                      invoice.status === 'PAID'
                        ? 'bg-green-100 text-green-800'
                        : invoice.status === 'CANCELLED'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {invoice.status === 'PAID'
                      ? 'Lunas'
                      : invoice.status === 'CANCELLED'
                      ? 'Dibatalkan'
                      : 'Belum Dibayar'}
                  </span>
                </div>
              </div>
            )}
            
            {/* Customer & Prescription Info */}
            {invoice && (
              <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
                <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Informasi Pasien</h4>
                    <div className="mt-2">
                      <p className="text-sm text-gray-900 font-medium">{invoice.patientName}</p>
                      <p className="text-sm text-gray-500">ID: {invoice.patientId}</p>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500">Referensi Resep</h4>
                    <div className="mt-2">
                      <p className="text-sm text-gray-900">
                        ID Resep: {invoice.prescriptionId}
                      </p>
                      <button 
                        type="button"
                        onClick={() => router.push(`/clinic/prescriptions/${invoice.prescriptionId}`)}
                        className="mt-1 text-sm text-orange-600 hover:text-orange-900 print:hidden"
                      >
                        Lihat Detail Resep
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Invoice Items */}
            {invoice && (
              <div className="border-t border-gray-200">
                <div className="px-4 py-5 sm:p-6">
                  <h4 className="text-sm font-medium text-gray-500 mb-4">Detail Item</h4>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Nama Item
                          </th>
                          <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Qty
                          </th>
                          <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Harga Satuan
                          </th>
                          <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Subtotal
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {invoice.items.map((item) => (
                          <tr key={item.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {item.name}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                              {item.quantity}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                              {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(item.unitPrice)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                              {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(item.subtotal)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
            
            {/* Summary */}
            {invoice && (
              <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
                <div className="sm:w-1/2 ml-auto">
                  <div className="flex justify-between py-2">
                    <dt className="text-sm text-gray-500">Subtotal</dt>
                    <dd className="text-sm font-medium text-gray-900">
                      {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(invoice.totalAmount)}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2 border-t border-gray-200">
                    <dt className="text-sm text-gray-500">Biaya Peracikan</dt>
                    <dd className="text-sm font-medium text-gray-900">
                      {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(invoice.dispensingFee)}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2 border-t border-gray-200">
                    <dt className="text-sm text-gray-500">Pajak</dt>
                    <dd className="text-sm font-medium text-gray-900">
                      {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(invoice.tax)}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2 border-t border-gray-200">
                    <dt className="text-sm font-bold text-gray-900">Total</dt>
                    <dd className="text-lg font-bold text-gray-900">
                      {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(invoice.grandTotal)}
                    </dd>
                  </div>
                  
                  {invoice.status === 'PAID' && invoice.paymentMethod && (
                    <div className="mt-4 bg-gray-50 rounded-md p-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500">Metode Pembayaran</span>
                        <span className="text-sm font-medium text-gray-900">
                          {invoice.paymentMethod === 'CASH' && 'Tunai'}
                          {invoice.paymentMethod === 'CARD' && 'Kartu Debit/Kredit'}
                          {invoice.paymentMethod === 'TRANSFER' && 'Transfer Bank'}
                          {invoice.paymentMethod === 'QRIS' && 'QRIS'}
                        </span>
                      </div>
                      {invoice.paidAt && (
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-sm text-gray-500">Tanggal Pembayaran</span>
                          <span className="text-sm font-medium text-gray-900">
                            {format(new Date(invoice.paidAt), 'dd MMMM yyyy, HH:mm', { locale: id })}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Payment Section (only shown for pending invoices) */}
            {invoice && invoice.status === 'PENDING' && (
              <div className="border-t border-gray-200 px-4 py-5 sm:p-6 print:hidden">
                <h4 className="text-sm font-medium text-gray-900 mb-4">Proses Pembayaran</h4>
                
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Metode Pembayaran</label>
                    <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div 
                        className={`border rounded-md p-3 flex flex-col items-center space-y-2 cursor-pointer ${
                          paymentMethod === 'CASH' ? 'bg-orange-50 border-orange-500 ring-2 ring-orange-500' : 'border-gray-300'
                        }`}
                        onClick={() => setPaymentMethod('CASH')}
                      >
                        <BanknotesIcon className="h-6 w-6 text-gray-700" />
                        <span className="text-sm font-medium text-gray-900">Tunai</span>
                      </div>
                      
                      <div 
                        className={`border rounded-md p-3 flex flex-col items-center space-y-2 cursor-pointer ${
                          paymentMethod === 'CARD' ? 'bg-orange-50 border-orange-500 ring-2 ring-orange-500' : 'border-gray-300'
                        }`}
                        onClick={() => setPaymentMethod('CARD')}
                      >
                        <CreditCardIcon className="h-6 w-6 text-gray-700" />
                        <span className="text-sm font-medium text-gray-900">Kartu</span>
                      </div>
                      
                      <div 
                        className={`border rounded-md p-3 flex flex-col items-center space-y-2 cursor-pointer ${
                          paymentMethod === 'TRANSFER' ? 'bg-orange-50 border-orange-500 ring-2 ring-orange-500' : 'border-gray-300'
                        }`}
                        onClick={() => setPaymentMethod('TRANSFER')}
                      >
                        <svg className="h-6 w-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                        </svg>
                        <span className="text-sm font-medium text-gray-900">Transfer</span>
                      </div>
                      
                      <div 
                        className={`border rounded-md p-3 flex flex-col items-center space-y-2 cursor-pointer ${
                          paymentMethod === 'QRIS' ? 'bg-orange-50 border-orange-500 ring-2 ring-orange-500' : 'border-gray-300'
                        }`}
                        onClick={() => setPaymentMethod('QRIS')}
                      >
                        <QrCodeIcon className="h-6 w-6 text-gray-700" />
                        <span className="text-sm font-medium text-gray-900">QRIS</span>
                      </div>
                    </div>
                  </div>
                  
                  {paymentMethod === 'CASH' && (
                    <div>
                      <label htmlFor="amountPaid" className="block text-sm font-medium text-gray-700">
                        Jumlah Dibayar
                      </label>
                      <div className="mt-1 relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <span className="text-gray-500 sm:text-sm">Rp</span>
                        </div>
                        <input
                          type="text"
                          name="amountPaid"
                          id="amountPaid"
                          className="focus:ring-orange-500 focus:border-orange-500 block w-full pl-10 pr-12 sm:text-sm border-gray-300 rounded-md"
                          placeholder="0"
                          value={amountPaid}
                          onChange={handleAmountPaidChange}
                        />
                      </div>
                    </div>
                  )}
                  
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleProcessPayment}
                      disabled={processingPayment}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {processingPayment ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Memproses...
                        </>
                      ) : (
                        'Proses Pembayaran'
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Stempel atau tanda tangan di cetak */}
          <div className="mt-8 text-right hidden print:block">
            <div className="inline-block text-center">
              <p className="text-sm text-gray-500">Kasir</p>
              <div className="h-16"></div>
              <p className="text-sm font-medium">{session?.user?.name}</p>
            </div>
          </div>
          
          {/* Footer notice */}
          <div className="mt-8 text-center text-sm text-gray-500 print:mt-12">
            <p>Terima kasih atas kunjungan Anda.</p>
            <p>FARMANESIA-EVO: Apotek dan Klinik Terpadu</p>
          </div>
        </div>
      </div>
    </>
  );
}
