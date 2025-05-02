import React, { ReactNode, useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Footer from '../shared/footer';
import { 
  FaChevronLeft, FaChevronRight, FaBars, FaHome, FaHospital, 
  FaUserMd, FaUserInjured, FaCalendarCheck, FaNotesMedical, 
  FaPrescriptionBottleAlt, FaFileMedical, FaChartLine, 
  FaBell, FaCog, FaSignOutAlt, FaFlask 
} from 'react-icons/fa';
import Link from 'next/link';
import ClinicNavbar from '../clinic/clinic-navbar';

interface ClinicLayoutProps {
  children: React.ReactNode;
}

const ClinicLayout = ({ children }: ClinicLayoutProps) => {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar Navigation */}
      <div className="fixed left-0 top-0 h-screen z-40 bg-white shadow-lg transition-all duration-300 w-16">
        <div className="flex flex-col h-full">
          <div className="flex items-center p-4 border-b">
            <button className="rounded-full p-2 bg-orange-100 hover:bg-orange-200 text-orange-600 transition-all mx-auto">
              <FaBars size={16} />
            </button>
          </div>
          <div className="flex-1 py-4 overflow-y-auto">
            <ul className="space-y-2 px-2">
              <li className="relative group">
                <Link href="/dashboard" className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                  <div className="flex items-center justify-center">
                    <FaHome className="text-xl" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Dashboard</div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </Link>
              </li>
              <li className="relative group">
                <Link href="/clinic" className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 bg-gradient-to-r from-red-500 to-orange-500 text-white">
                  <div className="flex items-center justify-center">
                    <FaHospital className="text-xl" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Klinik</div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </Link>
              </li>
              <li className="relative group">
                <Link href="/clinic/patients" className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                  <div className="flex items-center justify-center">
                    <FaUserInjured className="text-xl" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Pasien</div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </Link>
              </li>
              <li className="relative group">
                <Link href="/clinic/appointments" className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                  <div className="flex items-center justify-center">
                    <FaCalendarCheck className="text-xl" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Janji Temu</div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </Link>
              </li>
              <li className="relative group">
                <Link href="/clinic/medical-records" className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                  <div className="flex items-center justify-center">
                    <FaNotesMedical className="text-xl" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Rekam Medis</div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </Link>
              </li>
              <li className="relative group">
                <Link href="/clinic/prescriptions" className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                  <div className="flex items-center justify-center">
                    <FaPrescriptionBottleAlt className="text-xl" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Resep</div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </Link>
              </li>
              <li className="relative group">
                <Link href="/clinic/lab" className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                  <div className="flex items-center justify-center">
                    <FaFlask className="text-xl" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Lab</div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </Link>
              </li>
              <li className="relative group">
                <Link href="/clinic/reports" className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                  <div className="flex items-center justify-center">
                    <FaChartLine className="text-xl" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Laporan</div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </Link>
              </li>
            </ul>
          </div>
          <div className="p-4 border-t">
            <button className="flex items-center rounded-lg p-3 w-full cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50 group">
              <div className="flex items-center justify-center">
                <FaSignOutAlt className="text-xl" />
              </div>
              <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Logout</div>
                <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
              </div>
            </button>
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col pl-16"> {/* Added pl-16 to offset the sidebar */}
        {/* Header */}
        <div className="fixed top-0 right-0 left-16 z-50 bg-white shadow-sm"> {/* Changed left-0 to left-16 */}
          <div className="h-1.5 w-full bg-gradient-to-r from-red-500 to-orange-500"></div> {/* Updated gradient colors to match user preference */}
          <ClinicNavbar 
            scrolled={scrolled} 
            showPatientSearch={true}
            showDoctorFilter={true}
          />
        </div>
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-auto pt-16">
          <div className="container mx-auto py-4 px-4">
            {children}
          </div>
        </main>
        
        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
};

export default ClinicLayout;
