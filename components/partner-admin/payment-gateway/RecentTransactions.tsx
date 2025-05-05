import React, { useState, useEffect } from 'react';
import { FaSearch, FaSort, FaEye, FaDownload } from 'react-icons/fa';
import { 
  getXenditTransactions, 
  XenditTransaction, 
  formatCurrency, 
  getPaymentMethodLabel, 
  getTransactionStatusLabel, 
  getStatusBadgeColor,
  formatDate
} from '../../../services/xendit-service';

interface RecentTransactionsProps {
  limit?: number;
}

const RecentTransactions: React.FC<RecentTransactionsProps> = ({ limit = 10 }) => {
  const [transactions, setTransactions] = useState<XenditTransaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<XenditTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<string>('created_at');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [error, setError] = useState<string | null>(null);

  // Fetch transactions from the API
  useEffect(() => {
    const fetchTransactions = async () => {
      setIsLoading(true);
      try {
        const data = await getXenditTransactions();
        setTransactions(data);
        setFilteredTransactions(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching transactions:', err);
        setError('Gagal memuat data transaksi. Silakan coba lagi nanti.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  // Apply search filter and sort
  useEffect(() => {
    let results = [...transactions];
    
    // Apply search filter if searchTerm exists
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      results = results.filter(
        transaction => 
          transaction.id.toLowerCase().includes(term) ||
          transaction.external_id.toLowerCase().includes(term) ||
          transaction.partner_name.toLowerCase().includes(term) ||
          transaction.payment_method.toLowerCase().includes(term) ||
          transaction.status.toLowerCase().includes(term)
      );
    }
    
    // Apply sorting
    results = results.sort((a, b) => {
      const fieldA = sortField === 'amount' ? a[sortField] : String(a[sortField as keyof XenditTransaction]).toLowerCase();
      const fieldB = sortField === 'amount' ? b[sortField] : String(b[sortField as keyof XenditTransaction]).toLowerCase();
      
      if (sortField === 'amount') {
        return sortDirection === 'asc' 
          ? (fieldA as number) - (fieldB as number) 
          : (fieldB as number) - (fieldA as number);
      }
      
      if (sortField === 'created_at') {
        return sortDirection === 'asc' 
          ? new Date(fieldA as string).getTime() - new Date(fieldB as string).getTime() 
          : new Date(fieldB as string).getTime() - new Date(fieldA as string).getTime();
      }
      
      return sortDirection === 'asc' 
        ? (fieldA as string).localeCompare(fieldB as string) 
        : (fieldB as string).localeCompare(fieldA as string);
    });
    
    // Apply limit
    if (limit) {
      results = results.slice(0, limit);
    }
    
    setFilteredTransactions(results);
  }, [transactions, searchTerm, sortField, sortDirection, limit]);

  // Handle sort click
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Handle search
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  return (
    <div className="bg-white rounded-lg border border-red-100 shadow-sm p-4">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-semibold text-gray-800">Transaksi Terbaru</h2>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Cari transaksi..."
            className="pl-10 pr-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
        </div>
      ) : error ? (
        <div className="flex flex-col justify-center items-center h-64 text-center">
          <div className="text-red-500 text-lg mb-2">⚠️ {error}</div>
          <button 
            className="mt-4 px-4 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200"
            onClick={() => window.location.reload()}
          >
            Muat Ulang
          </button>
        </div>
      ) : filteredTransactions.length === 0 ? (
        <div className="flex flex-col justify-center items-center h-64 text-center">
          <div className="text-gray-500 text-lg mb-2">Tidak ada transaksi ditemukan</div>
          {searchTerm && (
            <button 
              className="mt-4 px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
              onClick={() => setSearchTerm('')}
            >
              Reset Pencarian
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('id')}
                >
                  <div className="flex items-center">
                    ID Transaksi
                    <FaSort className="ml-1 h-3 w-3" />
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('partner_name')}
                >
                  <div className="flex items-center">
                    Partner
                    <FaSort className="ml-1 h-3 w-3" />
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('amount')}
                >
                  <div className="flex items-center">
                    Jumlah
                    <FaSort className="ml-1 h-3 w-3" />
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('payment_method')}
                >
                  <div className="flex items-center">
                    Metode Pembayaran
                    <FaSort className="ml-1 h-3 w-3" />
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('status')}
                >
                  <div className="flex items-center">
                    Status
                    <FaSort className="ml-1 h-3 w-3" />
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort('created_at')}
                >
                  <div className="flex items-center">
                    Tanggal
                    <FaSort className="ml-1 h-3 w-3" />
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTransactions.map((transaction) => (
                <tr key={transaction.id} className="hover:bg-red-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {transaction.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {transaction.partner_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {formatCurrency(transaction.amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {getPaymentMethodLabel(transaction.payment_method)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(transaction.status)}`}>
                      {getTransactionStatusLabel(transaction.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(transaction.created_at)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      className="text-red-600 hover:text-red-900 mr-4"
                      title="Lihat Detail"
                    >
                      <FaEye className="h-4 w-4" />
                    </button>
                    <button
                      className="text-red-600 hover:text-red-900"
                      title="Unduh Invoice"
                    >
                      <FaDownload className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default RecentTransactions;
