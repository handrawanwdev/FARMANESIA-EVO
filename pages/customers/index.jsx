import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { BiUserPlus, BiSearch, BiTrash, BiPencil, BiInfoCircle, BiFilter } from 'react-icons/bi';

// Komponen
import Layout from '../../components/Layout';
import Loader from '../../components/Loader';
import Pagination from '../../components/Pagination';
import Alert from '../../components/Alert';
import { Button } from '../../components/Button';

// Navigasi Horizontal untuk modul Customers
const NavBar = ({ active }) => {
  const links = [
    { name: 'Semua Pelanggan', href: '/customers' },
    { name: 'Segmentasi', href: '/customers/segments' },
    { name: 'Statistik', href: '/customers/statistics' },
    { name: 'Riwayat Transaksi', href: '/customers/transactions' },
  ];

  return (
    <div className="mb-6 border-red-100 bg-white shadow-sm rounded-lg overflow-hidden">
      <div className="flex overflow-x-auto">
        {links.map((link) => (
          <Link href={link.href} key={link.name}>
            <a
              className={`py-3 px-6 text-sm font-medium whitespace-nowrap ${
                active === link.name
                  ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
                  : 'hover:bg-red-50 hover:text-red-600'
              }`}
            >
              {link.name}
            </a>
          </Link>
        ))}
      </div>
    </div>
  );
};

// Komponen Customer Card
const CustomerCard = ({ customer, onEdit, onDelete, onView }) => {
  return (
    <div className="border border-red-100 rounded-lg shadow-sm bg-white p-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-medium text-lg">{customer.name}</h3>
          <p className="text-gray-600 text-sm">{customer.phone}</p>
          {customer.email && <p className="text-gray-500 text-sm">{customer.email}</p>}
        </div>
        <div className="flex space-x-2">
          {customer.segments && customer.segments.length > 0 && (
            <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white text-xs px-2 py-1 rounded-full">
              {customer.segments[0].name}
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-3 pt-3 border-t border-gray-100">
        <div className="flex justify-between">
          <div className="text-sm text-gray-500">
            Terdaftar: {new Date(customer.created_at).toLocaleDateString('id-ID')}
          </div>
          <div className="flex space-x-2">
            <button 
              onClick={() => onView(customer.id)}
              className="text-gray-500 hover:text-blue-600"
              title="Lihat Detail"
            >
              <BiInfoCircle />
            </button>
            <button 
              onClick={() => onEdit(customer.id)} 
              className="text-gray-500 hover:text-green-600"
              title="Edit"
            >
              <BiPencil />
            </button>
            <button 
              onClick={() => onDelete(customer.id)}
              className="text-gray-500 hover:text-red-600"
              title="Hapus"
            >
              <BiTrash />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [segments, setSegments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedSegment, setSelectedSegment] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0
  });
  
  const router = useRouter();

  // Fetch data pelanggan
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch customers
        const customersResponse = await axios.get('/api/customers', {
          params: {
            search,
            segment: selectedSegment,
            limit: pagination.limit,
            offset: (pagination.page - 1) * pagination.limit
          }
        });
        
        // Fetch segments untuk filter
        const segmentsResponse = await axios.get('/api/segments');
        
        setCustomers(customersResponse.data.data);
        setSegments(segmentsResponse.data.data);
        setPagination(prev => ({
          ...prev,
          total: customersResponse.data.meta.total
        }));
        
      } catch (err) {
        console.error('Error fetching customers:', err);
        setError('Gagal memuat data pelanggan. Silakan coba lagi.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [search, selectedSegment, pagination.page, pagination.limit]);

  // Handle view customer detail
  const handleViewCustomer = (id) => {
    router.push(`/customers/${id}`);
  };

  // Handle edit customer
  const handleEditCustomer = (id) => {
    router.push(`/customers/edit/${id}`);
  };

  // Handle delete customer
  const handleDeleteCustomer = async (id) => {
    // Konfirmasi penghapusan
    if (!confirm('Anda yakin ingin menghapus pelanggan ini?')) {
      return;
    }
    
    try {
      setLoading(true);
      await axios.delete(`/api/customers/${id}`);
      // Refresh data setelah hapus
      setCustomers(customers.filter(customer => customer.id !== id));
      setError(null);
    } catch (err) {
      console.error('Error deleting customer:', err);
      setError('Gagal menghapus pelanggan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  // Handle pagination
  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, page }));
  };

  return (
    <Layout>
      <Head>
        <title>Pelanggan - Farmanesia EVO</title>
      </Head>
      
      <div className="container mx-auto px-4 py-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Manajemen Pelanggan</h1>
          <Button
            onClick={() => router.push('/customers/add')}
            className="bg-gradient-to-r from-red-600 to-orange-500 text-white"
          >
            <BiUserPlus className="mr-2" />
            Tambah Pelanggan
          </Button>
        </div>

        <NavBar active="Semua Pelanggan" />

        {/* Search & Filter */}
        <div className="mb-6 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari pelanggan..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
            <BiSearch className="absolute left-3 top-2.5 text-gray-400 text-xl" />
          </div>
          
          <div className="w-full md:w-64 relative">
            <select
              value={selectedSegment}
              onChange={(e) => setSelectedSegment(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="">Semua Segmen</option>
              {segments.map(segment => (
                <option key={segment.id} value={segment.id}>
                  {segment.name}
                </option>
              ))}
            </select>
            <BiFilter className="absolute left-3 top-2.5 text-gray-400 text-xl" />
          </div>
        </div>

        {/* Error message */}
        {error && (
          <Alert type="error" message={error} className="mb-4" />
        )}

        {/* Customers list */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader size="lg" />
          </div>
        ) : customers.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-red-100">
            <p className="text-gray-500">Tidak ada pelanggan yang ditemukan</p>
            <Button 
              onClick={() => router.push('/customers/add')}
              className="mt-4 bg-gradient-to-r from-red-600 to-orange-500 text-white"
            >
              Tambah Pelanggan Baru
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {customers.map(customer => (
              <CustomerCard
                key={customer.id}
                customer={customer}
                onView={handleViewCustomer}
                onEdit={handleEditCustomer}
                onDelete={handleDeleteCustomer}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && customers.length > 0 && (
          <div className="mt-6">
            <Pagination
              totalItems={pagination.total}
              itemsPerPage={pagination.limit}
              currentPage={pagination.page}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </div>
    </Layout>
  );
}
