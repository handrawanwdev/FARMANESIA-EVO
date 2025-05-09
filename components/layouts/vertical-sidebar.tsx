import React from 'react';
import Link from 'next/link';
import { 
  FaBars, 
  FaHome, 
  FaShoppingCart, 
  FaBoxes, 
  FaTruck, 
  FaMoneyBillWave, 
  FaUsers, 
  FaChartLine, 
  FaCalendarAlt, 
  FaBell, 
  FaCog, 
  FaSignOutAlt,
  FaStethoscope 
} from 'react-icons/fa';

export const VerticalSidebar: React.FC = () => {
  return (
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
              <Link href="/pos" className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                <div className="flex items-center justify-center">
                  <FaShoppingCart className="text-xl" />
                </div>
                <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">POS</div>
                  <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                </div>
              </Link>
            </li>
            <li className="relative group">
              <Link href="/inventory" className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 bg-gradient-to-r from-red-500 to-orange-500 text-white">
                <div className="flex items-center justify-center">
                  <FaBoxes className="text-xl" />
                </div>
                <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Inventory</div>
                  <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                </div>
              </Link>
            </li>
            <li className="relative group">
              <Link href="/purchasing" className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                <div className="flex items-center justify-center">
                  <FaTruck className="text-xl" />
                </div>
                <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Purchasing</div>
                  <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                </div>
              </Link>
            </li>
            <li className="relative group">
              <Link href="/finance" className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                <div className="flex items-center justify-center">
                  <FaMoneyBillWave className="text-xl" />
                </div>
                <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Finance</div>
                  <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                </div>
              </Link>
            </li>
            <li className="relative group">
              <Link href="/customers" className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                <div className="flex items-center justify-center">
                  <FaUsers className="text-xl" />
                </div>
                <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Customers</div>
                  <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                </div>
              </Link>
            </li>
            <li className="relative group">
              <Link href="/klinik" className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                <div className="flex items-center justify-center">
                  <FaStethoscope className="text-xl" />
                </div>
                <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Klinik</div>
                  <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                </div>
              </Link>
            </li>
            <li className="relative group">
              <Link href="/reports" className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                <div className="flex items-center justify-center">
                  <FaChartLine className="text-xl" />
                </div>
                <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Reports</div>
                  <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                </div>
              </Link>
            </li>
            <li className="relative group">
              <Link href="/schedule" className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                <div className="flex items-center justify-center">
                  <FaCalendarAlt className="text-xl" />
                </div>
                <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Schedule</div>
                  <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                </div>
              </Link>
            </li>
            <li className="relative group">
              <Link href="/notifications" className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                <div className="flex items-center justify-center">
                  <FaBell className="text-xl" />
                </div>
                <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Notifications</div>
                  <div className="absolute top-3 -left-1 w-2 h-2 bg-gray-800 rotate-45"></div>
                </div>
              </Link>
            </li>
            <li className="relative group">
              <Link href="/settings" className="flex items-center rounded-lg p-3 cursor-pointer transition-all duration-200 text-gray-700 hover:bg-orange-50">
                <div className="flex items-center justify-center">
                  <FaCog className="text-xl" />
                </div>
                <div className="absolute left-14 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="bg-gray-800 text-white px-3 py-2 rounded shadow-lg whitespace-nowrap">Settings</div>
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
  );
};

export default VerticalSidebar;
