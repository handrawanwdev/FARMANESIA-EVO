import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Disclosure } from '@headlessui/react';
import { ChevronUpIcon, DocumentIcon, DocumentTextIcon, ArrowDownTrayIcon, ExclamationTriangleIcon, InformationCircleIcon, TruckIcon, ClipboardDocumentCheckIcon } from '@heroicons/react/24/outline';
import generateDeliveryNoteFromReceipt, { generateReceiptAcknowledgement } from '../../../utils/delivery-note-template';
import { DummyDataGenerator } from '../../../utils/dummy-data-generator';
import { FaSpinner } from 'react-icons/fa';
import InventoryLayout from '../../../components/layouts/inventory-layout';

// Type definitions
interface Attachment {
  name: string;
  url: string;
  type: string;
  size?: number;
  uploadDate?: string;
}

interface GoodsReceiptItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  receivedQuantity: number;
  unit: string;
  batchNumber?: string;
  expiryDate?: string;
  notes?: string;
}

interface GoodsReceipt {
  id: string;
  receiptNumber: string;
  receiptDate: string;
  purchaseOrderId?: string;
  purchaseOrderNumber?: string;
  supplierId: string;
  supplierName?: string;
  deliveryNoteNumber?: string;
  invoiceNumber?: string;
  status: string;
  notes?: string;
  receivedBy?: string;
  receivedByName?: string;
  verifiedBy?: string;
  verifiedByName?: string;
  attachments?: Attachment[];
  items: GoodsReceiptItem[];
  createdAt: string;
  updatedAt: string;
}

const ReceiptDetailPage = () => {
  const router = useRouter();
  const { id } = router.query;
  const [receipt, setReceipt] = useState<GoodsReceipt | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isFromMock, setIsFromMock] = useState<boolean>(false);

  // Function to generate a mock receipt when API fails
  const generateMockReceipt = (receiptId: string): GoodsReceipt => {
    // Using DummyDataGenerator for consistent mock data
    const generator = new DummyDataGenerator('default-tenant');
    return generator.generateGoodsReceipt(receiptId) as GoodsReceipt;
  };

  useEffect(() => {
    if (!id) return;

    const fetchReceiptDetail = async () => {
      try {
        setLoading(true);
        setError(null);
        setIsFromMock(false);

        // Cek apakah ini lingkungan development, jika ya, gunakan data mock langsung
        if (process.env.NODE_ENV === 'development' || location.hostname === 'localhost') {
          console.log('Using mock data in development environment');
          setIsFromMock(true);
          const mockReceipt = generateMockReceipt(id as string);
          setReceipt(mockReceipt);
          return;
        }

        try {
          const response = await fetch(`/api/purchasing/receipts/bridge?id=${id}`);
          
          if (!response.ok) {
            throw new Error(`Failed to fetch receipt details: ${response.status} ${response.statusText}`);
          }
          
          const data = await response.json();
          
          if (!data || !data.receipt) {
            throw new Error('Invalid response format: missing receipt data');
          }
          
          setReceipt(data.receipt);
          
          // Jika data berasal dari mock API, set isFromMock
          if (data.adapter === 'mock') {
            setIsFromMock(true);
          }
        } catch (fetchErr) {
          console.warn('API fetch failed, falling back to local mock data:', fetchErr);
          // Fallback to local mock data generation
          setIsFromMock(true);
          const mockReceipt = generateMockReceipt(id as string);
          setReceipt(mockReceipt);
        }
      } catch (err) {
        console.error('Critical error in fetchReceiptDetail:', err);
        setError('Terjadi kesalahan saat mengambil data penerimaan. Menggunakan data simulasi.');
        
        // Last resort fallback
        try {
          setIsFromMock(true);
          const mockReceipt = generateMockReceipt(id as string);
          setReceipt(mockReceipt);
        } catch (mockErr) {
          console.error('Even mock data generation failed:', mockErr);
          setError('Tidak dapat menampilkan data penerimaan. Silakan coba lagi nanti.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchReceiptDetail();
  }, [id]);

  // Mock attachments for development/testing if real ones are not available
  const mockAttachments: Attachment[] = [
    {
      name: 'Surat Jalan.pdf',
      url: '/mock/attachments/surat-jalan.pdf',
      type: 'application/pdf',
      size: 890000,
      uploadDate: '2025-05-10T08:35:00Z'
    },
    {
      name: 'Invoice.pdf',
      url: '/mock/attachments/invoice.pdf',
      type: 'application/pdf',
      size: 1250000,
      uploadDate: '2025-05-10T08:36:00Z'
    },
    {
      name: 'Foto Barang.jpg',
      url: '/mock/attachments/foto-barang.jpg',
      type: 'image/jpeg',
      size: 3500000,
      uploadDate: '2025-05-10T08:40:00Z'
    }
  ];

  // Format date for display
  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }).format(date);
  };

  // Format file size for display
  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '-';
    
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Byte';
    
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i)) + ' ' + sizes[i];
  };

  // Function to get file icon based on type
  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) {
      return <DocumentTextIcon className="h-6 w-6 text-red-500" />;
    } else if (fileType.includes('image')) {
      return <DocumentIcon className="h-6 w-6 text-blue-500" />;
    } else {
      return <DocumentIcon className="h-6 w-6 text-gray-500" />;
    }
  };

  // Function to generate and download delivery note PDF
  const downloadDeliveryNote = () => {
    if (!receipt) return;
    
    try {
      // Generate PDF blob
      const pdfBlob = generateDeliveryNoteFromReceipt(receipt);
      
      // Create download link
      const downloadUrl = URL.createObjectURL(pdfBlob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `SuratJalan_${receipt.deliveryNoteNumber || receipt.receiptNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      
      // Clean up
      setTimeout(() => {
        URL.revokeObjectURL(downloadUrl);
        document.body.removeChild(a);
      }, 100);
    } catch (error) {
      console.error('Error generating delivery note PDF:', error);
      alert('Gagal membuat PDF surat jalan. Silakan coba lagi.');
    }
  };
  
  // Function to generate and download receipt acknowledgement PDF
  const downloadReceiptAcknowledgement = () => {
    if (!receipt) return;
    
    try {
      // Generate PDF blob
      const pdfBlob = generateReceiptAcknowledgement(receipt);
      
      // Create download link
      const downloadUrl = URL.createObjectURL(pdfBlob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `BuktiTerima_${receipt.receiptNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      
      // Clean up
      setTimeout(() => {
        URL.revokeObjectURL(downloadUrl);
        document.body.removeChild(a);
      }, 100);
    } catch (error) {
      console.error('Error generating receipt acknowledgement PDF:', error);
      alert('Gagal membuat PDF bukti penerimaan. Silakan coba lagi.');
    }
  };

  // Show attachments from real data or fallback to mock if none available
  const displayAttachments = (receipt?.attachments && receipt.attachments.length > 0) ? 
    receipt.attachments : mockAttachments;

  if (loading) {
    return (
      <InventoryLayout>
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="h-12 w-12 text-red-600 animate-spin" />
        </div>
      </InventoryLayout>
    );
  }

  // We won't show error screen anymore since we're always falling back to mock data

  return (
    <InventoryLayout>
      <Head>
        <title>Detail Penerimaan Barang | Farmanesia</title>
      </Head>
      
      {isFromMock && (
        <div className="bg-blue-50 p-4 rounded-md mb-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <InformationCircleIcon className="h-5 w-5 text-blue-400" aria-hidden="true" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                Informasi Data
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <p>Data yang ditampilkan adalah data contoh karena server database tidak tersedia saat ini.</p>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div className="space-y-6">
        {/* Receipt Header */}
        <div className="bg-white shadow-sm rounded-lg border border-red-100 overflow-hidden">
          <div className="px-4 py-5 sm:px-6 bg-gradient-to-r from-red-600 to-orange-500">
            <h3 className="text-lg leading-6 font-medium text-white">
              Detail Penerimaan Barang
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-white opacity-90">
              {receipt?.receiptNumber} - {formatDate(receipt?.receiptDate || '')}
            </p>
          </div>
          
          <div className="border-t border-red-100 px-4 py-5 sm:p-6">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 md:grid-cols-3">
              <div>
                <dt className="text-sm font-medium text-gray-500">Nomor Penerimaan</dt>
                <dd className="mt-1 text-sm text-gray-900">{receipt?.receiptNumber}</dd>
              </div>
              
              <div>
                <dt className="text-sm font-medium text-gray-500">Tanggal Penerimaan</dt>
                <dd className="mt-1 text-sm text-gray-900">{formatDate(receipt?.receiptDate || '')}</dd>
              </div>
              
              <div>
                <dt className="text-sm font-medium text-gray-500">Supplier</dt>
                <dd className="mt-1 text-sm text-gray-900">{receipt?.supplierName || 'Tidak tersedia'}</dd>
              </div>
              
              <div>
                <dt className="text-sm font-medium text-gray-500">No. Surat Jalan</dt>
                <dd className="mt-1 text-sm text-gray-900">{receipt?.deliveryNoteNumber || '-'}</dd>
              </div>
              
              <div>
                <dt className="text-sm font-medium text-gray-500">No. Invoice</dt>
                <dd className="mt-1 text-sm text-gray-900">{receipt?.invoiceNumber || '-'}</dd>
              </div>
              
              <div>
                <dt className="text-sm font-medium text-gray-500">Status</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {receipt?.status === 'completed' && <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Selesai</span>}
                  {receipt?.status === 'verified' && <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">Terverifikasi</span>}
                  {receipt?.status === 'pending' && <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">Menunggu</span>}
                  {!receipt?.status && <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">Tidak diketahui</span>}
                </dd>
              </div>
              
              <div>
                <dt className="text-sm font-medium text-gray-500">No. Purchase Order</dt>
                <dd className="mt-1 text-sm text-gray-900">{receipt?.purchaseOrderNumber || '-'}</dd>
              </div>
              
              <div>
                <dt className="text-sm font-medium text-gray-500">Diterima Oleh</dt>
                <dd className="mt-1 text-sm text-gray-900">{receipt?.receivedByName || '-'}</dd>
              </div>
              
              <div>
                <dt className="text-sm font-medium text-gray-500">Diverifikasi Oleh</dt>
                <dd className="mt-1 text-sm text-gray-900">{receipt?.verifiedByName || '-'}</dd>
              </div>
            </dl>
          </div>
        </div>
        
        {/* Attachment Section */}
        <div className="bg-white shadow-sm rounded-lg border border-red-100 overflow-hidden">
          <Disclosure defaultOpen={true}>
            {({ open }) => (
              <>
                <Disclosure.Button className="w-full px-4 py-5 sm:px-6 text-left bg-red-50 hover:bg-red-100 transition-colors duration-150">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      Dokumen Terlampir
                    </h3>
                    <ChevronUpIcon
                      className={`${
                        open ? 'transform rotate-180' : ''
                      } w-5 h-5 text-red-500`}
                    />
                  </div>
                </Disclosure.Button>
                <Disclosure.Panel className="px-4 py-5 sm:p-6">
                  {displayAttachments.length > 0 ? (
                    <ul className="divide-y divide-red-100">
                      {displayAttachments.map((attachment, index) => (
                        <li key={index} className="py-4 flex">
                          <div className="flex-shrink-0 mr-4">
                            {getFileIcon(attachment.type)}
                          </div>
                          <div className="flex flex-1 justify-between">
                            <div className="text-sm">
                              <p className="font-medium text-gray-900">{attachment.name}</p>
                              <p className="text-gray-500 mt-1">{formatFileSize(attachment.size)}</p>
                            </div>
                            <div className="text-sm text-gray-500 ml-4">
                              {attachment.uploadDate && <p>Diunggah: {formatDate(attachment.uploadDate)}</p>}
                              <div className="flex mt-4 space-x-2">
                                {/* View attachments button */}
                                {receipt.attachments && receipt.attachments.length > 0 && (
                                  <button
                                    onClick={() => setOpenAttachments(true)}
                                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-md shadow-sm hover:from-red-700 hover:to-orange-600"
                                  >
                                    <DocumentTextIcon className="w-5 h-5 mr-2" />
                                    Lihat Lampiran ({receipt.attachments.length})
                                  </button>
                                )}
                                
                                {/* Download delivery note button */}
                                <button
                                  onClick={downloadDeliveryNote}
                                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-md shadow-sm hover:from-red-700 hover:to-orange-600"
                                >
                                  <TruckIcon className="w-5 h-5 mr-2" />
                                  Unduh Surat Jalan
                                </button>
                                
                                {/* Download receipt acknowledgement button */}
                                <button
                                  onClick={downloadReceiptAcknowledgement}
                                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-md shadow-sm hover:from-red-700 hover:to-orange-600"
                                >
                                  <ClipboardDocumentCheckIcon className="w-5 h-5 mr-2" />
                                  Unduh Bukti Terima
                                </button>
                              </div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="py-4 flex items-center justify-center">
                      <ExclamationTriangleIcon className="h-5 w-5 text-red-400" aria-hidden="true" />
                      <span className="ml-2 text-sm text-gray-500">Tidak ada dokumen terlampir</span>
                    </div>
                  )}
                </Disclosure.Panel>
              </>
            )}
          </Disclosure>
        </div>
        
        {/* Items Table */}
        <div className="bg-white shadow-sm rounded-lg border border-red-100 overflow-hidden">
          <div className="px-4 py-5 sm:px-6 bg-red-50">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Daftar Barang
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Detail barang yang diterima
            </p>
          </div>
          <div className="border-t border-red-100">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-red-100">
                <thead className="bg-red-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Produk
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Jumlah Diterima
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Satuan
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      No. Batch
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tanggal Kadaluarsa
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Catatan
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-red-100">
                  {receipt?.items && receipt.items.length > 0 ? (
                    receipt.items.map((item) => (
                      <tr key={item.id} className="hover:bg-red-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.productName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.receivedQuantity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.unit}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.batchNumber || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.expiryDate ? formatDate(item.expiryDate) : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {item.notes || '-'}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                        Tidak ada barang
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        
        {/* Notes Section */}
        {receipt?.notes && (
          <div className="bg-white shadow-sm rounded-lg border border-red-100 overflow-hidden">
            <Disclosure>
              {({ open }) => (
                <>
                  <Disclosure.Button className="w-full px-4 py-5 sm:px-6 text-left bg-red-50 hover:bg-red-100 transition-colors duration-150">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg leading-6 font-medium text-gray-900">
                        Catatan
                      </h3>
                      <ChevronUpIcon
                        className={`${
                          open ? 'transform rotate-180' : ''
                        } w-5 h-5 text-red-500`}
                      />
                    </div>
                  </Disclosure.Button>
                  <Disclosure.Panel className="px-4 py-5 sm:p-6">
                    <p className="text-sm text-gray-500">{receipt.notes}</p>
                  </Disclosure.Panel>
                </>
              )}
            </Disclosure>
          </div>
        )}
      </div>
    </InventoryLayout>
  );
};

export default ReceiptDetailPage;
