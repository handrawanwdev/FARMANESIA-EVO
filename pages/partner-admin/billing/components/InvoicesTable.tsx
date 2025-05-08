import React from 'react';
import { FaEye, FaDownload, FaCreditCard, FaFileInvoiceDollar } from 'react-icons/fa';
import { formatRupiah } from '../../../../utils/format';
import StatusBadge from './StatusBadge';

interface Invoice {
  id: string;
  partnerId: string;
  partnerName: string;
  subscriptionPackage: string;
  amount: number;
  status: string;
  createdAt: Date;
  paidAt?: Date;
  dueDate: Date;
}

interface InvoicesTableProps {
  invoices: Invoice[];
  loading: boolean;
  onPayInvoice: (id: string) => void;
  onViewDetails: (id: string) => void;
  onDownload: (id: string) => void;
}

const InvoicesTable: React.FC<InvoicesTableProps> = ({
  invoices,
  loading,
  onPayInvoice,
  onViewDetails,
  onDownload
}) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (invoices.length === 0) {
    return (
      <div className="text-center py-10 bg-white">
        <FaFileInvoiceDollar className="mx-auto h-10 w-10 text-gray-300 mb-2" />
        <p className="text-gray-500">Tidak ada invoice yang ditemukan</p>
        <p className="text-sm text-gray-400 mt-1">Coba sesuaikan filter pencarian Anda</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Invoice ID
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Partner
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Paket
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Jumlah
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Tanggal Terbit
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Tanggal Jatuh Tempo
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {invoices.map((invoice) => (
            <tr key={invoice.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {invoice.id}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {invoice.partnerName}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {invoice.subscriptionPackage}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatRupiah(invoice.amount)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <StatusBadge status={invoice.status} />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {new Date(invoice.createdAt).toLocaleDateString('id-ID')}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {new Date(invoice.dueDate).toLocaleDateString('id-ID')}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm">
                <div className="flex space-x-2">
                  <button
                    onClick={() => onViewDetails(invoice.id)}
                    className="text-blue-600 hover:text-blue-800"
                    title="Lihat Detail"
                  >
                    <FaEye />
                  </button>
                  <button
                    onClick={() => onDownload(invoice.id)}
                    className="text-green-600 hover:text-green-800"
                    title="Download"
                  >
                    <FaDownload />
                  </button>
                  {invoice.status === 'pending' && (
                    <button
                      onClick={() => onPayInvoice(invoice.id)}
                      className="text-red-600 hover:text-red-800"
                      title="Bayar"
                    >
                      <FaCreditCard />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default InvoicesTable;
