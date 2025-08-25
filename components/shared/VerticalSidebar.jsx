import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';
import { 
  FaBars, FaHome, FaShoppingCart, FaBoxes, FaTruck, 
  FaMoneyBillWave, FaUsers, FaChartBar, FaCalendarAlt, 
  FaBell, FaCog, FaSignOutAlt, FaUserShield
} from 'react-icons/fa';

const VerticalSidebar = ({ activeModule = '/finance' }) => {
  const { user } = useAuth();
  const router = useRouter();
  const [role, setRole] = useState('');
  
  // Set user role when auth loads
  useEffect(() => {
    if (user && user.role) {
      setRole(user.role);
    }
  }, [user]);
  return (
    <div className="fixed left-0 top-16 bottom-0 bg-white shadow-lg transition-all duration-300 z-40 w-16" 
         style={{boxShadow: "rgba(0, 0, 0, 0.05) 0px 4px 12px", borderRight: "1px solid rgba(0, 0, 0, 0.05)"}}>
      <div className="flex flex-col h-full">
        <div className="flex justify-center p-3 border-b">
          <button 
            className="rounded-full p-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:shadow-md transition-all" 
            title="Expand Sidebar"
          >
            <FaBars size={14} />
          </button>
        </div>
        <div className="flex-1 py-3 overflow-y-auto">
          <ul className="px-2 space-y-2">
            {/* Dashboard link - Role-based URL */}
            <li className="relative group">
              <Link href={role === 'ADMIN' ? '/admins/dashboard' : 
                          role === 'MANAGER' ? '/partner-admin/dashboard' : 
                          '/dashboard'}>
                <div className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                  <div className="flex items-center justify-center">
                    <FaHome className="mx-auto text-lg" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap text-sm">Dashboard</div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </div>
              </Link>
            </li>
            {/* POS link - Shown to all, but redirects cashier to specialized page */}
            <li className="relative group">
              <Link href={role === 'CASHIER' ? '/pos/kasir' : '/pos'}>
                <div className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                  <div className="flex items-center justify-center">
                    <FaShoppingCart className="mx-auto text-lg" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap text-sm">POS</div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </div>
              </Link>
            </li>
            <li className="relative group">
              <Link href="/inventory">
                <div className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                  <div className="flex items-center justify-center">
                    <FaBoxes className="mx-auto text-lg" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap text-sm">Inventory</div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </div>
              </Link>
            </li>
            <li className="relative group">
              <Link href="/purchasing">
                <div className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                  <div className="flex items-center justify-center">
                    <FaTruck className="mx-auto text-lg" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap text-sm">Purchasing</div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </div>
              </Link>
            </li>
            <li className="relative group">
              <Link href="/finance">
                <div className={`flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 ${activeModule.includes('/finance') ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-md' : 'text-gray-700 hover:bg-orange-50'}`}>
                  <div className="flex items-center justify-center">
                    <FaMoneyBillWave className="mx-auto text-lg" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap text-sm">Finance</div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </div>
              </Link>
            </li>
            <li className="relative group">
              <Link href="/customers">
                <div className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                  <div className="flex items-center justify-center">
                    <FaUsers className="mx-auto text-lg" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap text-sm">Customers</div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </div>
              </Link>
            </li>
            <li className="relative group">
              <Link href="/reports">
                <div className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                  <div className="flex items-center justify-center">
                    <FaChartBar className="mx-auto text-lg" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap text-sm">Reports</div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </div>
              </Link>
            </li>
            <li className="relative group">
              <Link href="/schedule">
                <div className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                  <div className="flex items-center justify-center">
                    <FaCalendarAlt className="mx-auto text-lg" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap text-sm">Schedule</div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </div>
              </Link>
            </li>
          </ul>
        </div>
        <div className="py-3 border-t">
          <ul className="px-2 space-y-2">
            {/* Notifications - Available to all */}
            <li className="relative group">
              <Link href="/notifications">
                <div className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                  <div className="flex items-center justify-center">
                    <FaBell className="mx-auto text-lg" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap text-sm">Notifications</div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </div>
              </Link>
            </li>
            <li className="relative group">
              <Link href="/settings">
                <div className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                  <div className="flex items-center justify-center">
                    <FaCog className="mx-auto text-lg" />
                  </div>
                  <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap text-sm">Settings</div>
                    <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                  </div>
                </div>
              </Link>
            </li>
          </ul>
        </div>
        <div className="p-2 border-t">
          <button className="flex items-center rounded-lg p-3 w-full cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50 group relative">
            <div className="flex items-center justify-center">
              <FaSignOutAlt className="mx-auto text-lg" />
            </div>
            <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
              <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap text-sm">Logout</div>
              <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default VerticalSidebar;
