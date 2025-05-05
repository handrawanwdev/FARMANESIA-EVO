import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { BiCalendarPlus, BiSearch, BiTrash, BiPencil, BiInfoCircle, BiFilter, BiCalendarCheck } from 'react-icons/bi';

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

// Komponen untuk tampilan jadwal per bulan
const MonthlySchedule = ({ schedules, employees, month, year, onEditSchedule }) => {
  const daysInMonth = new Date(year, month, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const monthName = new Date(year, month - 1).toLocaleString('id-ID', { month: 'long' });
  
  // Menyusun data jadwal berdasarkan tanggal dan karyawan
  const scheduleMap = {};
  
  schedules.forEach(schedule => {
    const date = new Date(schedule.date);
    const day = date.getDate();
    const employeeId = schedule.employee_id;
    
    if (!scheduleMap[employeeId]) {
      scheduleMap[employeeId] = {};
    }
    
    scheduleMap[employeeId][day] = schedule;
  });
  
  // Fungsi untuk mendapatkan warna berdasarkan shift
  const getShiftColor = (shift) => {
    switch(shift) {
      case 'Pagi':
        return 'bg-blue-100 text-blue-800';
      case 'Siang':
        return 'bg-orange-100 text-orange-800';
      case 'Malam':
        return 'bg-purple-100 text-purple-800';
      case 'Libur':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  return (
    <div className="bg-white border border-red-100 rounded-lg shadow-sm overflow-x-auto">
      <div className="p-4 border-b border-red-100 bg-gradient-to-r from-red-50 to-orange-50">
        <h3 className="font-bold text-lg text-gray-800">{monthName} {year}</h3>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sticky left-0 bg-gray-50 z-10 min-w-[200px]">
                Karyawan
              </th>
              {days.map(day => (
                <th key={day} className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[40px]">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {employees.map(employee => (
              <tr key={employee.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 sticky left-0 bg-white z-10">
                  <div className="flex flex-col">
                    <span>{employee.name}</span>
                    <span className="text-xs text-gray-500">{employee.role}</span>
                  </div>
                </td>
                {days.map(day => {
                  const schedule = scheduleMap[employee.id] && scheduleMap[employee.id][day];
                  return (
                    <td key={day} className="px-2 py-3 whitespace-nowrap text-sm text-center">
                      {schedule ? (
                        <div 
                          className={`px-2 py-1 rounded-md text-xs cursor-pointer ${getShiftColor(schedule.shift)}`}
                          onClick={() => onEditSchedule(schedule.id)}
                          title={`${schedule.shift}: ${schedule.start_time}-${schedule.end_time}`}
                        >
                          {schedule.shift.charAt(0)}
                        </div>
                      ) : (
                        <div 
                          className="w-6 h-6 mx-auto rounded-full border border-dashed border-gray-300 cursor-pointer hover:border-red-500"
                          onClick={() => onEditSchedule(null, { employee_id: employee.id, date: `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}` })}
                          title="Tambah jadwal"
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  
  const router = useRouter();

  // Fetch data jadwal
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Format tanggal untuk API
        const startDate = `${currentYear}-${currentMonth.toString().padStart(2, '0')}-01`;
        const lastDay = new Date(currentYear, currentMonth, 0).getDate();
        const endDate = `${currentYear}-${currentMonth.toString().padStart(2, '0')}-${lastDay}`;
        
        // Fetch schedules
        const schedulesResponse = await axios.get('/api/schedules', {
          params: {
            start_date: startDate,
            end_date: endDate,
            role: selectedRole || undefined
          }
        });
        
        // Fetch employees
        const employeesResponse = await axios.get('/api/employees', {
          params: {
            search,
            role: selectedRole || undefined,
            status: 'active'
          }
        });
        
        setSchedules(schedulesResponse.data.data.flatMap(emp => 
          emp.schedules ? emp.schedules : []
        ));
        setEmployees(employeesResponse.data.data);
        
      } catch (err) {
        console.error('Error fetching schedules:', err);
        setError('Gagal memuat data jadwal. Silakan coba lagi.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [search, selectedRole, currentMonth, currentYear]);

  // Handle edit schedule
  const handleEditSchedule = (scheduleId, defaultValues = null) => {
    if (scheduleId) {
      router.push(`/schedules/edit/${scheduleId}`);
    } else if (defaultValues) {
      router.push({
        pathname: '/schedules/add',
        query: defaultValues
      });
    }
  };

  // Handle navigation bulan
  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  return (
    <Layout>
      <Head>
        <title>Jadwal Karyawan - Farmanesia EVO</title>
      </Head>
      
      <div className="container mx-auto px-4 py-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Manajemen Jadwal</h1>
          <Button
            onClick={() => router.push('/schedules/add')}
            className="bg-gradient-to-r from-red-600 to-orange-500 text-white"
          >
            <BiCalendarPlus className="mr-2" />
            Tambah Jadwal
          </Button>
        </div>

        <NavBar active="Jadwal Karyawan" />

        {/* Search & Filter */}
        <div className="mb-6 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari karyawan..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
            <BiSearch className="absolute left-3 top-2.5 text-gray-400 text-xl" />
          </div>
          
          <div className="w-full md:w-64 relative">
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="">Semua Peran</option>
              <option value="PHARMACIST">Apoteker</option>
              <option value="CASHIER">Kasir</option>
              <option value="MANAGER">Manager</option>
              <option value="STAFF">Staff</option>
            </select>
            <BiFilter className="absolute left-3 top-2.5 text-gray-400 text-xl" />
          </div>
        </div>

        {/* Month navigation */}
        <div className="mb-6 flex justify-between items-center">
          <Button 
            onClick={handlePrevMonth}
            className="border border-red-200 bg-white text-red-600 hover:bg-red-50"
          >
            &larr; Bulan Sebelumnya
          </Button>
          
          <h2 className="text-lg font-medium text-gray-700">
            {new Date(currentYear, currentMonth - 1).toLocaleString('id-ID', { month: 'long', year: 'numeric' })}
          </h2>
          
          <Button
            onClick={handleNextMonth}
            className="border border-red-200 bg-white text-red-600 hover:bg-red-50"
          >
            Bulan Berikutnya &rarr;
          </Button>
        </div>

        {/* Error message */}
        {error && (
          <Alert type="error" message={error} className="mb-4" />
        )}

        {/* Schedules */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader size="lg" />
          </div>
        ) : employees.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-red-100">
            <p className="text-gray-500">Tidak ada karyawan yang ditemukan</p>
            <Button 
              onClick={() => router.push('/schedules/employees/add')}
              className="mt-4 bg-gradient-to-r from-red-600 to-orange-500 text-white"
            >
              Tambah Karyawan Baru
            </Button>
          </div>
        ) : (
          <MonthlySchedule
            schedules={schedules}
            employees={employees}
            month={currentMonth}
            year={currentYear}
            onEditSchedule={handleEditSchedule}
          />
        )}
        
        {/* Legend */}
        <div className="mt-6 bg-white p-4 rounded-lg border border-red-100 shadow-sm">
          <h3 className="font-medium text-gray-700 mb-2">Keterangan Shift:</h3>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center">
              <span className="inline-block w-6 h-6 bg-blue-100 text-blue-800 text-xs rounded-md flex items-center justify-center mr-2">P</span>
              <span className="text-sm">Pagi (08:00-14:00)</span>
            </div>
            <div className="flex items-center">
              <span className="inline-block w-6 h-6 bg-orange-100 text-orange-800 text-xs rounded-md flex items-center justify-center mr-2">S</span>
              <span className="text-sm">Siang (14:00-20:00)</span>
            </div>
            <div className="flex items-center">
              <span className="inline-block w-6 h-6 bg-purple-100 text-purple-800 text-xs rounded-md flex items-center justify-center mr-2">M</span>
              <span className="text-sm">Malam (20:00-08:00)</span>
            </div>
            <div className="flex items-center">
              <span className="inline-block w-6 h-6 bg-gray-100 text-gray-800 text-xs rounded-md flex items-center justify-center mr-2">L</span>
              <span className="text-sm">Libur</span>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
