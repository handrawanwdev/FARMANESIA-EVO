import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { BiCalendarCheck, BiSearch, BiTrash, BiPencil, BiInfoCircle, BiFilter, BiUserCircle } from 'react-icons/bi';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

// Komponen
import Layout from '../../components/Layout';
import Loader from '../../components/Loader';
import Pagination from '../../components/Pagination';
import Alert from '../../components/Alert';
import { Button } from '../../components/Button';

// Navigasi Horizontal untuk modul Schedules
const NavBar = ({ active }) => {
  const links = [
    { name: 'Jadwal Karyawan', href: '/schedules' },
    { name: 'Appointment', href: '/schedules/appointments' },
    { name: 'Layanan', href: '/schedules/services' },
    { name: 'Pertukaran Shift', href: '/schedules/exchanges' },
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

// Komponen Card Appointment
const AppointmentCard = ({ appointment, onEdit, onCancel, onView }) => {
  // Format tanggal
  const appointmentDate = parseISO(appointment.scheduled_date);
  const formattedDate = format(appointmentDate, 'EEEE, dd MMMM yyyy', { locale: id });
  const formattedTime = format(appointmentDate, 'HH:mm', { locale: id });
  
  // Status appointment dengan warna yang sesuai
  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'confirmed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'completed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };
  
  return (
    <div className="border border-red-100 rounded-lg shadow-sm bg-white p-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-medium text-lg">{appointment.service ? appointment.service.name : 'Layanan'}</h3>
          <p className="text-gray-700 text-sm font-medium">{formattedDate}</p>
          <p className="text-gray-600 text-sm">{formattedTime} WIB • {appointment.duration} menit</p>
        </div>
        <div className="flex space-x-2">
          <div className={`py-1 px-3 text-xs font-medium rounded-full border ${getStatusBadge(appointment.status)}`}>
            {appointment.status === 'pending' && 'Menunggu Konfirmasi'}
            {appointment.status === 'confirmed' && 'Terkonfirmasi'}
            {appointment.status === 'cancelled' && 'Dibatalkan'}
            {appointment.status === 'completed' && 'Selesai'}
          </div>
        </div>
      </div>
      
      <div className="mt-3 pt-3 border-t border-gray-100">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-2">
          <div className="flex items-center text-sm text-gray-600">
            <div className="flex items-center mr-4">
              <BiUserCircle className="text-gray-500 mr-1" />
              <span>{appointment.customer ? appointment.customer.name : 'Pelanggan'}</span>
            </div>
            <div className="flex items-center">
              <span className="inline-block w-2 h-2 rounded-full bg-red-500 mr-1"></span>
              <span>{appointment.employee ? appointment.employee.name : 'Karyawan'}</span>
            </div>
          </div>
          <div className="flex space-x-2">
            <button 
              onClick={() => onView(appointment.id)}
              className="text-xs px-2 py-1 border border-blue-200 rounded text-blue-600 hover:bg-blue-50"
              title="Lihat Detail"
            >
              <BiInfoCircle className="inline mr-1" />
              Detail
            </button>
            {appointment.status !== 'completed' && appointment.status !== 'cancelled' && (
              <>
                <button 
                  onClick={() => onEdit(appointment.id)} 
                  className="text-xs px-2 py-1 border border-green-200 rounded text-green-600 hover:bg-green-50"
                  title="Edit"
                >
                  <BiPencil className="inline mr-1" />
                  Edit
                </button>
                <button 
                  onClick={() => onCancel(appointment.id)}
                  className="text-xs px-2 py-1 border border-red-200 rounded text-red-600 hover:bg-red-50"
                  title="Batal"
                >
                  <BiTrash className="inline mr-1" />
                  Batal
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0
  });
  
  const router = useRouter();

  // Fetch data appointments
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch appointments
        const appointmentsResponse = await axios.get('/api/appointments', {
          params: {
            search,
            status: selectedStatus || undefined,
            service_id: selectedService || undefined,
            limit: pagination.limit,
            offset: (pagination.page - 1) * pagination.limit
          }
        });
        
        // Fetch services untuk filter
        const servicesResponse = await axios.get('/api/services');
        
        // Fetch employees untuk filter
        const employeesResponse = await axios.get('/api/employees', {
          params: {
            status: 'active'
          }
        });
        
        setAppointments(appointmentsResponse.data.data);
        setServices(servicesResponse.data.data);
        setEmployees(employeesResponse.data.data);
        setPagination(prev => ({
          ...prev,
          total: appointmentsResponse.data.meta?.total || appointmentsResponse.data.data.length
        }));
        
      } catch (err) {
        console.error('Error fetching appointments:', err);
        setError('Gagal memuat data appointment. Silakan coba lagi.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [search, selectedStatus, selectedService, pagination.page, pagination.limit]);

  // Handle view appointment detail
  const handleViewAppointment = (id) => {
    router.push(`/schedules/appointments/${id}`);
  };

  // Handle edit appointment
  const handleEditAppointment = (id) => {
    router.push(`/schedules/appointments/edit/${id}`);
  };

  // Handle cancel appointment
  const handleCancelAppointment = async (id) => {
    // Konfirmasi pembatalan
    if (!confirm('Anda yakin ingin membatalkan appointment ini?')) {
      return;
    }
    
    try {
      setLoading(true);
      await axios.patch(`/api/appointments/${id}`, {
        status: 'cancelled'
      });
      
      // Update status di state tanpa perlu fetch ulang data
      setAppointments(appointments.map(app => 
        app.id === id ? { ...app, status: 'cancelled' } : app
      ));
      
      setError(null);
    } catch (err) {
      console.error('Error cancelling appointment:', err);
      setError('Gagal membatalkan appointment. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  // Handle pagination
  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, page }));
  };

  // Mengelompokkan appointment berdasarkan tanggal
  const groupedAppointments = appointments.reduce((acc, appointment) => {
    const date = appointment.scheduled_date.split('T')[0];
    if (!acc[date]) acc[date] = [];
    acc[date].push(appointment);
    return acc;
  }, {});

  // Mengurutkan tanggal dari yang terbaru
  const sortedDates = Object.keys(groupedAppointments).sort((a, b) => 
    new Date(b) - new Date(a)
  );

  return (
    <Layout>
      <Head>
        <title>Appointment - Farmanesia EVO</title>
      </Head>
      
      <div className="container mx-auto px-4 py-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Manajemen Appointment</h1>
          <Button
            onClick={() => router.push('/schedules/appointments/add')}
            className="bg-gradient-to-r from-red-600 to-orange-500 text-white"
          >
            <BiCalendarCheck className="mr-2" />
            Tambah Appointment
          </Button>
        </div>

        <NavBar active="Appointment" />

        {/* Search & Filter */}
        <div className="mb-6 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari berdasarkan nama pelanggan..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
            <BiSearch className="absolute left-3 top-2.5 text-gray-400 text-xl" />
          </div>
          
          <div className="w-full md:w-64 relative">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="">Semua Status</option>
              <option value="pending">Menunggu Konfirmasi</option>
              <option value="confirmed">Terkonfirmasi</option>
              <option value="cancelled">Dibatalkan</option>
              <option value="completed">Selesai</option>
            </select>
            <BiFilter className="absolute left-3 top-2.5 text-gray-400 text-xl" />
          </div>
          
          <div className="w-full md:w-64 relative">
            <select
              value={selectedService}
              onChange={(e) => setSelectedService(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="">Semua Layanan</option>
              {services.map(service => (
                <option key={service.id} value={service.id}>
                  {service.name}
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

        {/* Appointments list */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader size="lg" />
          </div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-red-100">
            <p className="text-gray-500">Tidak ada appointment yang ditemukan</p>
            <Button 
              onClick={() => router.push('/schedules/appointments/add')}
              className="mt-4 bg-gradient-to-r from-red-600 to-orange-500 text-white"
            >
              Buat Appointment Baru
            </Button>
          </div>
        ) : (
          <div className="space-y-8">
            {sortedDates.map(date => (
              <div key={date}>
                <h3 className="font-medium text-gray-700 mb-3">
                  {format(parseISO(date), 'EEEE, dd MMMM yyyy', { locale: id })}
                </h3>
                <div className="space-y-4">
                  {groupedAppointments[date].map(appointment => (
                    <AppointmentCard
                      key={appointment.id}
                      appointment={appointment}
                      onView={handleViewAppointment}
                      onEdit={handleEditAppointment}
                      onCancel={handleCancelAppointment}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && appointments.length > 0 && (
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
