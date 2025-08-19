import React, { useState, useEffect, Fragment } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Disclosure, Dialog, Transition } from '@headlessui/react';
import { ChevronUpIcon, DocumentIcon, DocumentTextIcon, ArrowDownTrayIcon, ExclamationTriangleIcon, InformationCircleIcon, TruckIcon, ClipboardDocumentCheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import generateDeliveryNoteFromReceipt, { generateReceiptAcknowledgement } from '../../../utils/delivery-note-template';
import { DummyDataGenerator } from '../../../utils/dummy-data-generator';
import { FaSpinner } from 'react-icons/fa';
import InventoryLayout from '../../../components/layouts/inventory-layout';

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
      setDownloadingAttachment(attachment.id || '');
      
      // Build download URL - if mock attachment, add mock parameter
      let downloadUrl = `/api/purchasing/receipts/attachments?attachmentId=${attachment.id}`;
      
      if (isFromMock || receipt?.isUsingMockAttachments) {
        downloadUrl += '&mock=true';
      }
      
      // Create a hidden anchor and trigger download
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = attachment.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Error downloading attachment:', err);
      alert('Failed to download attachment');
    } finally {
      setDownloadingAttachment(null);
    }
  };

  // Handle downloading delivery note
  const downloadDeliveryNote = () => {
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
  // Render loading state
  if (loading) {
    return (
      <InventoryLayout>
        <div className="flex justify-center items-center min-h-screen">
          <FaSpinner className="animate-spin text-red-600 w-12 h-12" />
        </div>
      </InventoryLayout>
    );
  }

  // Render error state
  if (error && !receipt) {
    return (
      <InventoryLayout>
        <div className="flex flex-col items-center justify-center min-h-screen">
          <ExclamationTriangleIcon className="w-16 h-16 text-red-600 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Data</h2>
          <p className="text-gray-500">{error}</p>
          <button
            onClick={() => router.push('/inventory/receipts')}
            className="mt-4 px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md hover:from-red-700 hover:to-orange-600"
          >
            Back to Receipts
          </button>
        </div>
      </InventoryLayout>
    );
  }

  return (
    <InventoryLayout>
      <Head>
        <title>Detail Penerimaan | FARMANESIA</title>
      </Head>

      {/* Mock data warning banner */}
      {isFromMock && (
        <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mb-6">
          <div className="flex">
            <InformationCircleIcon className="h-6 w-6 text-amber-400" />
            <div className="ml-3">
              <p className="text-sm text-amber-700">
                Menampilkan data contoh. Data aktual akan tersedia saat terhubung dengan database.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Receipt header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Detail Penerimaan {receipt?.receiptNumber}
        </h1>
        <p className="text-gray-500">
          {new Date(receipt?.receiptDate || '').toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      {/* Receipt information */}
      <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Informasi Penerimaan</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">Nomor Penerimaan</p>
            <p className="mt-1">{receipt?.receiptNumber || '-'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Tanggal Penerimaan</p>
            <p className="mt-1">
              {receipt?.receiptDate
                ? new Date(receipt.receiptDate).toLocaleDateString('id-ID')
                : '-'}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Nomor PO</p>
            <p className="mt-1">{receipt?.purchaseOrderNumber || '-'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Supplier</p>
            <p className="mt-1">{receipt?.supplierName || '-'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Nomor Surat Jalan</p>
            <p className="mt-1">{receipt?.deliveryNoteNumber || '-'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Nomor Faktur</p>
            <p className="mt-1">{receipt?.invoiceNumber || '-'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Status</p>
            <p className="mt-1">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                {receipt?.status || 'Diterima'}
              </span>
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Diterima Oleh</p>
            <p className="mt-1">{receipt?.receivedByName || '-'}</p>
          </div>
        </div>
        
        {receipt?.notes && (
          <div className="mt-4">
            <p className="text-sm font-medium text-gray-500">Catatan</p>
            <p className="mt-1 text-gray-700">{receipt.notes}</p>
          </div>
        )}
      </div>
      {/* Receipt items */}
      <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Daftar Item</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nama Produk
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Jumlah PO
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
                  Kedaluwarsa
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Catatan
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {receipt?.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {item.productName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.quantity}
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
                    {item.expiryDate
                      ? new Date(item.expiryDate).toLocaleDateString('id-ID')
                      : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.notes || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Attachments section */}
      <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Dokumen & Lampiran</h2>
        
        {/* Attachments list */}
        <div className="mb-6">
          <h3 className="text-md font-medium text-gray-700 mb-2">Lampiran</h3>
          {receipt?.attachments && receipt.attachments.length > 0 ? (
            <ul className="space-y-2">
              {receipt.attachments.map((attachment) => (
                <li key={attachment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                  <div className="flex items-center">
                    <DocumentIcon className="h-5 w-5 text-gray-400 mr-2" />
                    <span className="text-sm font-medium text-gray-900">{attachment.name}</span>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleOpenAttachment(attachment)}
                      className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    >
                      Lihat
                    </button>
                    <button
                      onClick={() => handleDownloadAttachment(attachment)}
                      disabled={downloadingAttachment === attachment.id}
                      className="inline-flex items-center px-3 py-1.5 border border-transparent shadow-sm text-xs font-medium rounded text-white bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    >
                      {downloadingAttachment === attachment.id ? (
                        <FaSpinner className="animate-spin mr-1" />
                      ) : (
                        <ArrowDownTrayIcon className="h-4 w-4 mr-1" />
                      )}
                      Unduh
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500">Tidak ada lampiran</p>
          )}
        </div>
        
        {/* Buttons for generating documents */}
        <div className="space-y-4 sm:space-y-0 sm:flex sm:space-x-4">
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
            <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              >
                <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-3xl sm:p-6">
                  <div>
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
                    <div className="mt-3 text-center sm:mt-0 sm:text-left">
                      <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-gray-900 mb-4">
                        {selectedAttachment?.name}
                      </Dialog.Title>
                      <div className="mt-2 max-h-[60vh] overflow-auto">
                        {/* Render attachment based on type */}
                        {selectedAttachment && (
                          <>
                            {selectedAttachment.type.startsWith('image/') ? (
                              // Image preview
                              <img
                                src={selectedAttachment.url}
                                alt={selectedAttachment.name}
                                className="max-w-full h-auto mx-auto"
                              />
                            ) : selectedAttachment.type === 'application/pdf' ? (
                              // PDF preview - using iframe
                              <iframe
                                src={selectedAttachment.url}
                                className="w-full h-[60vh]"
                                title={selectedAttachment.name}
                              />
                            ) : (
                              // Unsupported file type
                              <div className="text-center py-12 px-4">
                                <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
                                <p className="mt-2 text-sm text-gray-500">
                                  Format file tidak didukung untuk pratinjau
                                </p>
                                <button
                                  onClick={() => handleDownloadAttachment(selectedAttachment)}
                                  className="mt-4 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                                >
                                  <ArrowDownTrayIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                                  Unduh File
                                </button>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                    <button
                      type="button"
                      className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
                      onClick={() => setOpenAttachments(false)}
                    >
                      Tutup
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>
    </InventoryLayout>
  );
};

export default ReceiptDetailPage;
