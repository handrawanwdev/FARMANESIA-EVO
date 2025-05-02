import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import LoadingSpinner from '../../components/LoadingSpinner';

// Mock data for dashboard
const mockDashboardData = {
  summary: {
    totalAppointments: 47,
    todayAppointments: 12,
    pendingAppointments: 8,
    completedAppointments: 4,
    totalPatients: 356,
    activePatients: 145,
    todayPatients: 8,
    totalDoctors: 14,
    availableDoctors: 8
  },
  recentAppointments: [
    { id: 'AP001', patientName: 'Ahmad Santoso', doctorName: 'dr. Budi Prakoso, Sp.PD', date: '2025-05-02', time: '09:00', status: 'SCHEDULED', type: 'Konsultasi' },
    { id: 'AP002', patientName: 'Siti Rahayu', doctorName: 'dr. Anita Susanti, Sp.A', date: '2025-05-02', time: '10:30', status: 'WAITING', type: 'Check-up Anak' },
    { id: 'AP003', patientName: 'Rahmad Hidayat', doctorName: 'dr. Denny Wijaya, Sp.JP', date: '2025-05-02', time: '11:15', status: 'IN_PROGRESS', type: 'Periksa Jantung' },
    { id: 'AP004', patientName: 'Maya Indah', doctorName: 'dr. Lisa Permata, Sp.KK', date: '2025-05-02', time: '13:00', status: 'SCHEDULED', type: 'Konsultasi Kulit' },
    { id: 'AP005', patientName: 'Doni Kusuma', doctorName: 'dr. Budi Prakoso, Sp.PD', date: '2025-05-02', time: '14:30', status: 'SCHEDULED', type: 'Medical Check-up' }
  ],
  appointmentsByType: [
    { name: 'Konsultasi', count: 24 },
    { name: 'Medical Check-up', count: 18 },
    { name: 'Pemeriksaan Lab', count: 12 },
    { name: 'Vaksinasi', count: 8 },
    { name: 'Kontrol Rutin', count: 15 },
    { name: 'Prosedur Minor', count: 5 }
  ],
  patientsByGender: [
    { name: 'Laki-laki', value: 162 },
    { name: 'Perempuan', value: 194 }
  ],
  patientsByAge: [
    { name: '0-12', count: 45 },
    { name: '13-18', count: 32 },
    { name: '19-35', count: 108 },
    { name: '36-50', count: 95 },
    { name: '51-65', count: 56 },
    { name: '65+', count: 20 }
  ],
  appointmentsByDoctor: [
    { name: 'dr. Budi Prakoso', count: 12 },
    { name: 'dr. Anita Susanti', count: 8 },
    { name: 'dr. Denny Wijaya', count: 6 },
    { name: 'dr. Lisa Permata', count: 7 },
    { name: 'dr. Rudi Hartono', count: 5 },
    { name: 'dr. Nina Saraswati', count: 9 }
  ],
  isLive: false
};

export default function ClinicDashboard() {
  const { data: session } = useSession();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#10b981', '#3b82f6', '#6366f1'];

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Set up timeout to ensure UI responsiveness
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Fetch timeout')), 5000)
        );

        const fetchPromise = fetch('/api/clinic/dashboard');

        // Use Promise.race to implement timeout
        const response = await Promise.race([fetchPromise, timeoutPromise]);
        const data = await response.json();
        setDashboardData(data);
      } catch (error) {
        console.error('Error fetching clinic dashboard data:', error);
        setDashboardData(mockDashboardData);
      } finally {
        setLoading(false);
      }
    };

    // Fallback to mock data first for immediate UI display
    setDashboardData(mockDashboardData);
    
    // Then try to fetch real data
    fetchDashboardData();
  }, []);

  if (loading && !dashboardData) {
    return <LoadingSpinner />;
  }

  if (!dashboardData) {
    return <div className="text-red-500">Gagal memuat data dashboard klinik.</div>;
  }

  const { summary, recentAppointments, appointmentsByType, patientsByGender, patientsByAge, appointmentsByDoctor } = dashboardData;

  // Status warna untuk status janji temu
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SCHEDULED':
        return 'bg-blue-100 text-blue-800';
      case 'WAITING':
        return 'bg-yellow-100 text-yellow-800';
      case 'IN_PROGRESS':
        return 'bg-green-100 text-green-800';
      case 'COMPLETED':
        return 'bg-gray-100 text-gray-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {!dashboardData.isLive && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
          <div className="flex">
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                Menampilkan data contoh. Koneksi ke database tidak tersedia.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
          <h3 className="text-gray-500 text-sm font-medium mb-2">Janji Temu</h3>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-2xl font-bold text-gray-900">{summary.totalAppointments}</p>
              <p className="text-gray-500 text-xs">Total</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{summary.todayAppointments}</p>
              <p className="text-gray-500 text-xs">Hari Ini</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-orange-500">{summary.pendingAppointments}</p>
              <p className="text-gray-500 text-xs">Menunggu</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-500">{summary.completedAppointments}</p>
              <p className="text-gray-500 text-xs">Selesai Hari Ini</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
          <h3 className="text-gray-500 text-sm font-medium mb-2">Pasien</h3>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-2xl font-bold text-gray-900">{summary.totalPatients}</p>
              <p className="text-gray-500 text-xs">Total</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{summary.activePatients}</p>
              <p className="text-gray-500 text-xs">Aktif</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-orange-500">{summary.todayPatients}</p>
              <p className="text-gray-500 text-xs">Kunjungan Hari Ini</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
          <h3 className="text-gray-500 text-sm font-medium mb-2">Dokter</h3>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-2xl font-bold text-gray-900">{summary.totalDoctors}</p>
              <p className="text-gray-500 text-xs">Total</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-500">{summary.availableDoctors}</p>
              <p className="text-gray-500 text-xs">Tersedia Hari Ini</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Appointments */}
      <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Janji Temu Hari Ini</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pasien
                </th>
                <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Dokter
                </th>
                <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Waktu
                </th>
                <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Jenis
                </th>
                <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentAppointments.map((appointment, index) => (
                <tr key={appointment.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {appointment.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {appointment.patientName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {appointment.doctorName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {appointment.time}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {appointment.type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(appointment.status)}`}>
                      {appointment.status === 'SCHEDULED' && 'Terjadwal'}
                      {appointment.status === 'WAITING' && 'Menunggu'}
                      {appointment.status === 'IN_PROGRESS' && 'Sedang Ditangani'}
                      {appointment.status === 'COMPLETED' && 'Selesai'}
                      {appointment.status === 'CANCELLED' && 'Dibatalkan'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Appointment Types Chart */}
        <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Janji Temu Berdasarkan Jenis</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={appointmentsByType} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={150} />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" name="Jumlah" fill="#f97316" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Patients by Gender Chart */}
        <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Pasien Berdasarkan Jenis Kelamin</h3>
          <div className="h-80 flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={patientsByGender}
                  cx="50%"
                  cy="50%"
                  labelLine={true}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  nameKey="name"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {patientsByGender.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Patients by Age Chart */}
        <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Pasien Berdasarkan Usia</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={patientsByAge}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" name="Jumlah Pasien" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Appointments by Doctor Chart */}
        <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Janji Temu Berdasarkan Dokter</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={appointmentsByDoctor}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" name="Jumlah Janji Temu" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
