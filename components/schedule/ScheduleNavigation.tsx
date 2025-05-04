import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { FaCalendarAlt, FaCalendarCheck, FaClipboardList, FaChartBar, FaUserClock, FaExchangeAlt } from 'react-icons/fa';

interface NavigationItem {
  name: string;
  href: string;
  icon: React.ReactNode;
}

const ScheduleNavigation: React.FC = () => {
  const router = useRouter();
  const { pathname } = router;

  const navigationItems: NavigationItem[] = [
    {
      name: 'Kalender',
      href: '/schedule',
      icon: <FaCalendarAlt className="mr-2" />
    },
    {
      name: 'Appointment',
      href: '/schedule/appointments',
      icon: <FaCalendarCheck className="mr-2" />
    },
    {
      name: 'Jadwal Dokter',
      href: '/schedule/doctors',
      icon: <FaUserClock className="mr-2" />
    },
    {
      name: 'Jadwal Saya',
      href: '/schedule/my-schedules',
      icon: <FaClipboardList className="mr-2" />
    },
    {
      name: 'Pertukaran Jadwal',
      href: '/schedule/exchanges',
      icon: <FaExchangeAlt className="mr-2" />
    },
    {
      name: 'Laporan',
      href: '/schedule/reports',
      icon: <FaChartBar className="mr-2" />
    }
  ];

  const isActive = (href: string) => {
    if (href === '/schedule') {
      return pathname === '/schedule';
    }
    return pathname.startsWith(href);
  };

  return (
    <div className="w-full mb-6">
      <div className="border border-red-100 rounded-lg shadow-sm bg-white overflow-hidden">
        <nav className="flex overflow-x-auto py-1 px-1">
          {navigationItems.map((item) => (
            <Link
              href={item.href}
              key={item.name}
              className={`flex items-center px-4 py-2 text-sm font-medium rounded-md mx-1 whitespace-nowrap
                ${
                  isActive(item.href)
                    ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
                    : 'text-gray-700 hover:bg-red-50 hover:text-red-600'
                }
              `}
            >
              {item.icon}
              {item.name}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default ScheduleNavigation;
