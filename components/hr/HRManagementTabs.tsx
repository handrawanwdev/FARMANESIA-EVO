import React, { useState } from 'react';
import { useTranslation } from '@/lib/i18n';
import { 
  UserIcon,
  CurrencyDollarIcon,
  MapPinIcon,
  ArrowPathIcon,
  ChartBarIcon,
  ClipboardDocumentListIcon
} from '@heroicons/react/24/outline';
import EmployeeBiodata from './EmployeeBiodata';
import SalaryPositionConfig from './SalaryPositionConfig';
import WorkplaceAssignment from './WorkplaceAssignment';
import EmployeeUserSync from './EmployeeUserSync';
import CrossModuleSync from './CrossModuleSync';

type TabType = 'biodata' | 'salary' | 'workplace' | 'sync' | 'performance' | 'reports';
type SalaryMode = 'grades' | 'positions' | 'salaries';
type WorkplaceMode = 'locations' | 'assignments' | 'schedules';

export default function HRManagementTabs() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>('biodata');
  const [salaryMode, setSalaryMode] = useState<SalaryMode>('grades');
  const [workplaceMode, setWorkplaceMode] = useState<WorkplaceMode>('locations');

  // Mock employee data for biodata demo
  const mockEmployee = {
    id: 'staff-001',
    name: 'Dr. Andi Wijaya',
    email: 'andi.wijaya@farmanesia.com',
    phoneNumber: '+6281234567890',
    address: 'Jl. Sudirman No. 45, Jakarta Selatan 12190',
    dateOfBirth: '1985-03-15',
    placeOfBirth: 'Jakarta',
    nationalId: '3171031503850001',
    religion: 'Islam',
    maritalStatus: 'Menikah',
    emergencyContact: {
      name: 'Siti Wijaya',
      relationship: 'Istri',
      phone: '+6281234567891'
    },
    education: [
      {
        level: 'S1 Kedokteran',
        institution: 'Universitas Indonesia',
        major: 'Kedokteran Umum',
        graduationYear: '2009'
      },
      {
        level: 'Profesi Dokter',
        institution: 'Universitas Indonesia',
        major: 'Kedokteran',
        graduationYear: '2010'
      }
    ],
    workExperience: [
      {
        company: 'RS Cipto Mangunkusumo',
        position: 'Dokter Umum',
        startDate: '2010-08',
        endDate: '2015-12',
        description: 'Pelayanan medis umum di IGD dan rawat jalan'
      },
      {
        company: 'Klinik Sehat Bersama',
        position: 'Dokter Umum Senior',
        startDate: '2016-01',
        endDate: '2023-12',
        description: 'Koordinator pelayanan medis dan supervisi dokter muda'
      }
    ],
    skills: [
      'Diagnosis Medis',
      'Emergency Medicine',
      'Patient Care',
      'Medical Documentation',
      'Team Leadership'
    ],
    certifications: [
      {
        name: 'Surat Tanda Registrasi (STR)',
        issuer: 'Konsil Kedokteran Indonesia',
        issueDate: '2023-01-15',
        expiryDate: '2028-01-15'
      },
      {
        name: 'Surat Izin Praktik (SIP)',
        issuer: 'Dinas Kesehatan DKI Jakarta',
        issueDate: '2024-01-10',
        expiryDate: '2029-01-10'
      },
      {
        name: 'Basic Life Support (BLS)',
        issuer: 'American Heart Association',
        issueDate: '2023-06-20',
        expiryDate: '2025-06-20'
      }
    ]
  };

  const tabs = [
    { 
      id: 'biodata' as TabType, 
      label: t('hr.employeeBiodata'), 
      icon: UserIcon,
      description: t('hr.manageEmployeePersonalData')
    },
    { 
      id: 'salary' as TabType, 
      label: t('hr.salaryPositionManagement'), 
      icon: CurrencyDollarIcon,
      description: t('hr.manageSalaryPositionDescription')
    },
    { 
      id: 'workplace' as TabType, 
      label: t('hr.workplaceAssignment'), 
      icon: MapPinIcon,
      description: t('hr.manageWorkplaceAssignmentDescription')
    },
    { 
      id: 'sync' as TabType, 
      label: t('hr.sync.title'), 
      icon: ArrowPathIcon,
      description: t('hr.sync.description')
    },
    { 
      id: 'performance' as TabType, 
      label: t('hr.performanceEvaluation'), 
      icon: ChartBarIcon,
      description: t('hr.managePerformanceDescription')
    },
    { 
      id: 'reports' as TabType, 
      label: t('hr.hrReports'), 
      icon: ClipboardDocumentListIcon,
      description: t('hr.generateHRReportsDescription')
    }
  ];

  const renderPerformanceEvaluation = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <ChartBarIcon className="h-5 w-5" />
          <h3 className="text-lg font-medium text-gray-900">{t('hr.performanceEvaluation')}</h3>
        </div>
        <p className="text-gray-600 mt-1">
          {t('hr.managePerformanceDescription')}
        </p>
      </div>
      <div className="p-6">
        <div className="text-center py-12">
          <ChartBarIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {t('hr.performanceEvaluationComingSoon')}
          </h3>
          <p className="text-gray-500 max-w-md mx-auto">
            {t('hr.performanceEvaluationDescription')}
          </p>
        </div>
      </div>
    </div>
  );

  const renderHRReports = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <ClipboardDocumentListIcon className="h-5 w-5" />
          <h3 className="text-lg font-medium text-gray-900">{t('hr.hrReports')}</h3>
        </div>
        <p className="text-gray-600 mt-1">
          {t('hr.generateHRReportsDescription')}
        </p>
      </div>
      <div className="p-6">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              title: t('hr.staffReport'),
              description: t('hr.staffReportDescription'),
              icon: UserIcon
            },
            {
              title: t('hr.salaryReport'),
              description: t('hr.salaryReportDescription'),
              icon: CurrencyDollarIcon
            },
            {
              title: t('hr.attendanceReport'),
              description: t('hr.attendanceReportDescription'),
              icon: ChartBarIcon
            }
          ].map((report, index) => {
            const Icon = report.icon;
            return (
              <div key={index} className="border-2 border-dashed border-gray-300 hover:border-orange-300 cursor-pointer transition-colors rounded-lg">
                <div className="p-4 text-center">
                  <Icon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <h4 className="font-medium text-gray-900 mb-1">{report.title}</h4>
                  <p className="text-sm text-gray-500">{report.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-3 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'biodata' && (
          <EmployeeBiodata 
            employee={mockEmployee} 
            editable={true}
            onEdit={() => console.log('Edit employee biodata')}
          />
        )}
        
        {activeTab === 'salary' && (
          <SalaryPositionConfig 
            mode={salaryMode}
            onModeChange={setSalaryMode}
          />
        )}
        
        {activeTab === 'workplace' && (
          <WorkplaceAssignment 
            mode={workplaceMode}
            onModeChange={setWorkplaceMode}
          />
        )}
        
        {activeTab === 'sync' && (
          <div className="space-y-6">
            <EmployeeUserSync />
            <CrossModuleSync />
          </div>
        )}
        
        {activeTab === 'performance' && renderPerformanceEvaluation()}
        
        {activeTab === 'reports' && renderHRReports()}
      </div>
    </div>
  );
}
