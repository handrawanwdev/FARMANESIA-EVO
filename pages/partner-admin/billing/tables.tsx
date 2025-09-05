import React from 'react';
import { FaEye, FaDownload, FaCreditCard, FaFileInvoiceDollar, FaStore } from 'react-icons/fa';
import { StatusBadge } from './components';
import { Invoice, FreeTrialPharmacy } from './data';
import { formatRupiah } from '../../../utils/format';

// Componente de tabla para invoices
export const InvoicesTable: React.FC<{
  invoices: Invoice[];
  loading: boolean;
  onPayInvoice: (id: string) => void;
  onViewDetails: (id: string) => void;
  onDownload: (id: string) => void;
}> = ({ invoices, loading, onPayInvoice, onViewDetails, onDownload }) => {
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

// Componente de tabla para free trials
export const FreeTrialsTable: React.FC<{
  freeTrials: FreeTrialPharmacy[];
  loading: boolean;
  onConvertTrial: (id: string) => void;
  onExtendTrial: (id: string) => void;
  onViewDetails: (id: string) => void;
}> = ({ freeTrials, loading, onConvertTrial, onExtendTrial, onViewDetails }) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (freeTrials.length === 0) {
    return (
      <div className="text-center py-10 bg-white">
        <FaStore className="mx-auto h-10 w-10 text-gray-300 mb-2" />
        <p className="text-gray-500">Tidak ada apotek dalam masa uji coba</p>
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
              Apotek
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Paket
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Tanggal Mulai
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Berakhir Pada
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Sisa Hari
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {freeTrials.map((pharmacy) => (
            <tr key={pharmacy.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {pharmacy.partnerName}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {pharmacy.planType}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {new Date(pharmacy.startDate).toLocaleDateString('id-ID')}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {new Date(pharmacy.endDate).toLocaleDateString('id-ID')}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {pharmacy.daysLeft} hari
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <StatusBadge status={pharmacy.status} />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm">
                <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2">
                  <button
                    onClick={() => onViewDetails(pharmacy.id)}
                    className="text-blue-600 hover:text-blue-800"
                    title="Lihat Detail"
                  >
                    <FaEye />
                  </button>
                  {(pharmacy.status === 'active' || pharmacy.status === 'expiring') && (
                    <>
                      <button
                        onClick={() => onConvertTrial(pharmacy.id)}
                        className="px-2 py-1 text-xs text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-md hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                      >
                        Upgrade
                      </button>
                      <button
                        onClick={() => onExtendTrial(pharmacy.id)}
                        className="px-2 py-1 text-xs text-red-600 bg-white border border-red-200 rounded-md hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                      >
                        Perpanjang
                      </button>
                    </>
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

// Componente de paginación
export const Pagination: React.FC<{
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}> = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;
  
  const maxPageButtons = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxPageButtons / 2));
  let endPage = Math.min(totalPages, startPage + maxPageButtons - 1);
  
  if (endPage - startPage + 1 < maxPageButtons) {
    startPage = Math.max(1, endPage - maxPageButtons + 1);
  }
  
  const pageNumbers = Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i);
  
  return (
    <div className="flex justify-center mt-4 space-x-2">
      <button
        onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`px-3 py-1 rounded-md ${
          currentPage === 1
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-white text-red-600 border border-red-200 hover:bg-red-50'
        }`}
      >
        &laquo; Prev
      </button>
      
      {pageNumbers.map((pageNumber) => (
        <button
          key={pageNumber}
          onClick={() => onPageChange(pageNumber)}
          className={`px-3 py-1 rounded-md ${
            currentPage === pageNumber
              ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-red-50 hover:text-red-600'
          }`}
        >
          {pageNumber}
        </button>
      ))}
      
      <button
        onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`px-3 py-1 rounded-md ${
          currentPage === totalPages
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-white text-red-600 border border-red-200 hover:bg-red-50'
        }`}
      >
        Next &raquo;
      </button>
    </div>
  );
};

// Default export to satisfy Next.js page requirements
const BillingTablesPage = () => {
  return null;
};

export default BillingTablesPage;
