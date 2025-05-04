import React, { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import ScheduleNavigation from '@/components/schedule/ScheduleNavigation';
import EmployeeScheduleView from '@/components/schedule/EmployeeScheduleView';
import ScheduleExchangeView from '@/components/schedule/ScheduleExchangeView';

// Placeholder components - akan diimplementasikan secara terpisah
const CalendarView = () => (
  <div className="p-4">
    <h2 className="text-xl font-bold text-gray-800 mb-4">Kalender</h2>
    <div className="border border-red-100 rounded-md p-4 bg-white">
      <p className="text-gray-600">Tampilan kalender akan tersedia di sini.</p>
    </div>
  </div>
);

const AppointmentsView = () => (
  <div className="p-4">
    <h2 className="text-xl font-bold text-gray-800 mb-4">Appointment</h2>
    <div className="border border-red-100 rounded-md p-4 bg-white">
      <p className="text-gray-600">Daftar janji temu akan tersedia di sini.</p>
    </div>
  </div>
);

const DoctorScheduleView = () => (
  <div className="p-4">
    <h2 className="text-xl font-bold text-gray-800 mb-4">Jadwal Dokter</h2>
    <div className="border border-red-100 rounded-md p-4 bg-white">
      <p className="text-gray-600">Jadwal dokter akan tersedia di sini.</p>
    </div>
  </div>
);

const MyScheduleView = () => (
  <div className="p-4">
    <h2 className="text-xl font-bold text-gray-800 mb-4">Jadwal Saya</h2>
    <div className="border border-red-100 rounded-md p-4 bg-white">
      <p className="text-gray-600">Jadwal pengguna akan tersedia di sini.</p>
    </div>
  </div>
);

const ReportsView = () => (
  <div className="p-4">
    <h2 className="text-xl font-bold text-gray-800 mb-4">Laporan</h2>
    <div className="border border-red-100 rounded-md p-4 bg-white">
      <p className="text-gray-600">Laporan jadwal akan tersedia di sini.</p>
    </div>
  </div>
);

interface ModuleScheduleProps {
  defaultTab?: string;
}

export const ModuleSchedule: React.FC<ModuleScheduleProps> = ({ defaultTab = "calendar" }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);

  return (
    <div>
      <Card className="border border-red-100 bg-white shadow-sm">
        <Tabs
          defaultValue={activeTab}
          onValueChange={setActiveTab}
          className="w-full"
        >
          <div className="px-4 pt-4">
            <TabsList className="grid grid-cols-7 mb-4">
              <TabsTrigger 
                value="calendar"
                className={`${
                  activeTab === "calendar" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white" 
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                Kalender
              </TabsTrigger>
              <TabsTrigger 
                value="appointments"
                className={`${
                  activeTab === "appointments" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                Appointment
              </TabsTrigger>
              <TabsTrigger 
                value="doctors"
                className={`${
                  activeTab === "doctors" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                Jadwal Dokter
              </TabsTrigger>
              <TabsTrigger 
                value="employees"
                className={`${
                  activeTab === "employees" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                Jadwal Karyawan
              </TabsTrigger>
              <TabsTrigger 
                value="exchanges"
                className={`${
                  activeTab === "exchanges" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                Pertukaran
              </TabsTrigger>
              <TabsTrigger 
                value="my-schedule"
                className={`${
                  activeTab === "my-schedule" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                Jadwal Saya
              </TabsTrigger>
              <TabsTrigger 
                value="reports"
                className={`${
                  activeTab === "reports" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                Laporan
              </TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="calendar">
            <CalendarView />
          </TabsContent>
          
          <TabsContent value="appointments">
            <AppointmentsView />
          </TabsContent>
          
          <TabsContent value="doctors">
            <DoctorScheduleView />
          </TabsContent>
          
          <TabsContent value="employees">
            <EmployeeScheduleView />
          </TabsContent>
          
          <TabsContent value="exchanges">
            <ScheduleExchangeView />
          </TabsContent>
          
          <TabsContent value="my-schedule">
            <MyScheduleView />
          </TabsContent>
          
          <TabsContent value="reports">
            <ReportsView />
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
};

export default ModuleSchedule;