import React, { useEffect, useState, Fragment } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import InventoryLayout from '../../../components/inventory/InventoryLayout';
import { FaSpinner } from 'react-icons/fa';
import { ChevronUpIcon } from '@heroicons/react/solid';
import { ExclamationTriangleIcon } from '@heroicons/react/24/solid';
import { Disclosure, Dialog, Transition } from '@headlessui/react';
import { DocumentIcon, DocumentTextIcon, ArrowDownTrayIcon, XMarkIcon, TruckIcon, ClipboardDocumentCheckIcon } from '@heroicons/react/24/outline';
import { DummyDataGenerator } from '../../../utils/dummy-data-generator';
import { generateDeliveryNoteFromReceipt, generateReceiptAcknowledgement } from '../../../utils/export/pdfExporter';

// Type definitions
interface Attachment {
  id?: string;
  name: string;
  url: string;
  type: string;
  size?: number;
  uploadDate?: string;
  referenceId?: string;
  referenceType?: string;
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
  isUsingMockAttachments?: boolean;
}

const ReceiptDetailPage = () => {
  const router = useRouter();
  const { id } = router.query;
  const [receipt, setReceipt] = useState<GoodsReceipt | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isFromMock, setIsFromMock] = useState<boolean>(false);
  const [openAttachments, setOpenAttachments] = useState<boolean>(false);
  const [selectedAttachment, setSelectedAttachment] = useState<Attachment | null>(null);
  // Use receipt attachments as the displayAttachments
  const displayAttachments = receipt?.attachments || [];
  const [downloadingAttachment, setDownloadingAttachment] = useState<string | null>(null);

  // Fetch receipt data
  useEffect(() => {
    const fetchReceipt = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const response = await fetch(`/api/purchasing/receipts/bridge?id=${id}`);
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch receipt data');
        }
        
        // Check if data is from mock
        setIsFromMock(data.isFromMock || false);
        
        // Add mock attachments if needed for development testing
        let receiptData = data.receipt;
        
        // If no attachments or running in development/localhost, add mock attachments
        if (
          (!receiptData.attachments || receiptData.attachments.length === 0) && 
          (process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost')
        ) {
          const mockAttachments = [
            {
              id: 'mock-attachment-1',
              name: 'Invoice-123.pdf',
              url: '/sample-document.pdf',
              type: 'application/pdf',
              size: 1024 * 1024,
              uploadDate: new Date().toISOString()
            },
            {
              id: 'mock-attachment-2',
              name: 'Delivery-Note.jpg',
              url: '/images/defaults/delivery-note.jpg',
              type: 'image/jpeg',
              size: 512 * 1024,
              uploadDate: new Date().toISOString()
            }
          ];
          
          receiptData = {
            ...receiptData,
            attachments: mockAttachments,
            isUsingMockAttachments: true
          };
        }
        
        setReceipt(receiptData);
        setError(null);
      } catch (err) {
        console.error('Error fetching receipt:', err);
        setError('Failed to load receipt data. Using mock data instead.');
        
        // Fallback to mock data
        const dummyGenerator = new DummyDataGenerator();
        const mockReceipt = dummyGenerator.generateReceipt(id as string);
        setReceipt(mockReceipt);
        setIsFromMock(true);
      } finally {
        setLoading(false);
      }
    };
    
    fetchReceipt();
  }, [id]);

  // Handle opening attachment preview
  const handleOpenAttachment = (attachment: Attachment) => {
    setSelectedAttachment(attachment);
    setOpenAttachments(true);
  };

  // Handle downloading attachment
  const handleDownloadAttachment = async (attachment: Attachment) => {
    try {
      setDownloadingAttachment(attachment.id);
      
      let url;
      if (isFromMock) {
        // For mock data, we'll create a dummy download that works
        url = `/api/purchasing/receipts/attachments?mockId=${attachment.id}&receiptId=${id}`;
      } else {
        // For real data
        url = `/api/purchasing/receipts/attachments?id=${attachment.id}&receiptId=${id}`;
      }
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to download attachment');
      }
      
      // Get the blob from the response
      const blob = await response.blob();
      
      // Create a URL for the blob
      const downloadUrl = window.URL.createObjectURL(blob);
      
      // Create a temporary anchor element and trigger download
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = attachment.name || 'download';
      document.body.appendChild(a);
      a.click();
      
      // Clean up
      window.URL.revokeObjectURL(downloadUrl);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading attachment:', error);
      setError('Gagal mengunduh lampiran. Silakan coba lagi.');
    } finally {
      setDownloadingAttachment(null);
    }
  };

  // Handle downloading delivery note
  const downloadDeliveryNote = async () => {
    if (receipt) {
      generateDeliveryNoteFromReceipt(receipt);
    }
  };

  // Handle downloading receipt acknowledgement
  const downloadReceiptAcknowledgement = () => {
    if (receipt) {
      generateReceiptAcknowledgement(receipt);
    }
  };
  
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
  
  // Alias the handleOpenAttachment function to viewAttachment for compatibility
  const viewAttachment = handleOpenAttachment;

  if (loading) {
    return (
      <InventoryLayout>
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="h-12 w-12 text-red-600 animate-spin" />
          <span className="ml-2 text-gray-600">Memuat data penerimaan...</span>
        </div>
      </InventoryLayout>
    );
  }

  // We won't show error screen anymore since we're always falling back to mock data

  return (
    <InventoryLayout>
      <Head>
        <title>Detail Penerimaan | Farmanesia</title>
      </Head>
      
      <div className="px-4 py-6">
        {/* Warning banner when using mock data */}
        {isFromMock && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" aria-hidden="true" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  <span className="font-medium">Perhatian:</span>{' '}
                  Data yang ditampilkan adalah data simulasi untuk keperluan pengembangan.
                </p>
      
              </div>
            </div>
          </div>
        )}

        {/* Error message if present */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <ExclamationTriangleIcon className="h-5 w-5 text-red-400" aria-hidden="true" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">
                  <span className="font-medium">Error:</span>{' '}
                  {error}
                </p>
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
                                {/* View attachment button */}
                                <button
                                  onClick={() => viewAttachment(attachment)}
                                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-md shadow-sm hover:from-red-700 hover:to-orange-600"
                                >
                                  <DocumentTextIcon className="w-5 h-5 mr-2" />
                                  Lihat
                                </button>
                                
                                {/* Download attachment button */}
                                <button
                                  onClick={() => handleDownloadAttachment(attachment)}
                                  disabled={downloadingAttachment === (attachment.id || attachment.name)}
                                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-md shadow-sm hover:from-red-700 hover:to-orange-600 disabled:opacity-50"
                                >
                                  <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
                                  {downloadingAttachment === (attachment.id || attachment.name) ? (
                                    <>
                                      <FaSpinner className="animate-spin h-5 w-5 mr-2" />
                                      Mengunduh...
                                    </>
                                  ) : (
                                    'Unduh'
                                  )}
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
        
        {/* Action buttons for the receipt */}
        <div className="flex justify-end space-x-4 mt-6">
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
      </div> {/* Closing div for space-y-6 */}

      {/* Attachment Preview Modal */}
      <Transition.Root show={openAttachments} as={Fragment}>
        <Dialog as="div" className="relative z-10" onClose={setOpenAttachments}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
          </Transition.Child>

          <div className="fixed inset-0 z-10 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              >
                <Dialog.Panel className="relative transform rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-5xl sm:p-6">
                  <div className="absolute right-0 top-0 pr-4 pt-4">
                    <button
                      type="button"
                      className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                      onClick={() => setOpenAttachments(false)}
                    >
                      <span className="sr-only">Close</span>
                      <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="sm:flex sm:items-start">
                    <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                      <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-gray-900">
                        {selectedAttachment?.name || 'Lampiran'}
                      </Dialog.Title>
                      <div className="mt-4 w-full">
                        {selectedAttachment?.type.includes('image') ? (
                          // For images, display the image
                          <img 
                            src={selectedAttachment.url.startsWith('/') ? selectedAttachment.url : `/api/purchasing/receipts/attachments?attachmentId=${selectedAttachment.id}&mock=${isFromMock}`} 
                            alt={selectedAttachment.name} 
                            className="max-w-full h-auto mx-auto"
                          />
                        ) : selectedAttachment?.type.includes('pdf') ? (
                          // For PDFs, use an iframe
                          <iframe 
                            src={selectedAttachment.url.startsWith('/') ? selectedAttachment.url : `/api/purchasing/receipts/attachments?attachmentId=${selectedAttachment.id}&mock=${isFromMock}`} 
                            className="w-full h-[70vh]" 
                            title={selectedAttachment.name}
                          />
                        ) : (
                          // For other file types
                          <div className="text-center py-12">
                            <DocumentIcon className="h-12 w-12 text-gray-400 mx-auto" />
                            <p className="mt-2 text-sm text-gray-500">
                              Pratinjau tidak tersedia untuk tipe file ini. Silakan unduh file untuk melihatnya.
                            </p>
                            <div className="mt-4">
                              <button
                                onClick={() => selectedAttachment && handleDownloadAttachment(selectedAttachment)}
                                className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-md shadow-sm hover:from-red-700 hover:to-orange-600"
                              >
                                <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
                                Unduh File
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>
    </div>
    </div>
    </InventoryLayout>
  );
};

export default ReceiptDetailPage;
