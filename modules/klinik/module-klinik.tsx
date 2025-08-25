import React, { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import DoctorScheduleClinic from '@/components/clinic/schedule/DoctorScheduleClinic';

// Placeholder components - to be implemented separately
const PatientRegistrationView = () => (
  <div className="p-4">
    <h2 className="text-xl font-bold text-gray-800 mb-4">Pendaftaran Pasien</h2>
    <div className="border border-red-100 rounded-md p-4 bg-white">
      <p className="text-gray-600">Form pendaftaran pasien baru akan tersedia di sini.</p>
    </div>
  </div>
);

const PatientRecordView = () => (
  <div className="p-4">
    <h2 className="text-xl font-bold text-gray-800 mb-4">Rekam Medis</h2>
    <div className="border border-red-100 rounded-md p-4 bg-white">
      <p className="text-gray-600">Data rekam medis pasien akan tersedia di sini.</p>
    </div>
  </div>
);

const MedicineInventoryView = () => (
  <div className="p-4">
    <h2 className="text-xl font-bold text-gray-800 mb-4">Inventaris Obat</h2>
    <div className="border border-red-100 rounded-md p-4 bg-white">
      <p className="text-gray-600">Informasi persediaan obat akan tersedia di sini.</p>
    </div>
  </div>
);

const MedicalEquipmentView = () => (
  <div className="p-4">
    <h2 className="text-xl font-bold text-gray-800 mb-4">Peralatan Medis</h2>
    <div className="border border-red-100 rounded-md p-4 bg-white">
      <p className="text-gray-600">Informasi peralatan medis akan tersedia di sini.</p>
    </div>
  </div>
);

const ClinicReportsView = () => (
  <div className="p-4">
    <h2 className="text-xl font-bold text-gray-800 mb-4">Laporan Klinik</h2>
    <div className="border border-red-100 rounded-md p-4 bg-white">
      <p className="text-gray-600">Laporan dan statistik klinik akan tersedia di sini.</p>
    </div>
  </div>
);

const DoctorScheduleView = () => (
  <div className="p-4">
    <DoctorScheduleClinic hidePatientActions={false} />
  </div>
);

interface ModuleKlinikProps {
  defaultTab?: string;
}

export const ModuleKlinik: React.FC<ModuleKlinikProps> = ({ defaultTab = "doctors" }) => {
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
            <TabsList className="grid grid-cols-6 mb-4">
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
                value="registration"
                className={`${
                  activeTab === "registration" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                Pendaftaran
              </TabsTrigger>
              <TabsTrigger 
                value="records"
                className={`${
                  activeTab === "records" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                Rekam Medis
              </TabsTrigger>
              <TabsTrigger 
                value="medicine"
                className={`${
                  activeTab === "medicine" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                Inventaris Obat
              </TabsTrigger>
              <TabsTrigger 
                value="equipment"
                className={`${
                  activeTab === "equipment" 
                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white"
                    : "bg-white hover:bg-red-50 hover:text-red-600"
                }`}
              >
                Peralatan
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
          
          <TabsContent value="doctors">
            <DoctorScheduleView />
          </TabsContent>
          
          <TabsContent value="registration">
            <PatientRegistrationView />
          </TabsContent>
          
          <TabsContent value="records">
            <PatientRecordView />
          </TabsContent>
          
          <TabsContent value="medicine">
            <MedicineInventoryView />
          </TabsContent>
          
          <TabsContent value="equipment">
            <MedicalEquipmentView />
          </TabsContent>
          
          <TabsContent value="reports">
            <ClinicReportsView />
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
};

export default ModuleKlinik;
