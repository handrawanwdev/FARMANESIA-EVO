import React, { useState, useEffect, Fragment } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Disclosure, Dialog, Transition } from '@headlessui/react';
import { ChevronUpIcon, DocumentIcon, DocumentTextIcon, ArrowDownTrayIcon, ExclamationTriangleIcon, InformationCircleIcon, TruckIcon, ClipboardDocumentCheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import generateDeliveryNoteFromReceipt, { generateReceiptAcknowledgement } from '../../../utils/delivery-note-template';
import { DummyDataGenerator } from '../../../utils/dummy-data-generator';
import { FaSpinner, FaFileInvoiceDollar, FaUsers, FaCheckCircle, FaCalendarAlt, FaUniversity } from 'react-icons/fa';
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
