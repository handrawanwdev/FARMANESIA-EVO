import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/lib/i18n';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  CurrencyDollarIcon,
  BriefcaseIcon,
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';

interface SalaryGrade {
  id: string;
  grade: string;
  minSalary: number;
  maxSalary: number;
  description: string;
}

interface Position {
  id: string;
  title: string;
  department: string;
  salaryGradeId: string;
  requirements: string[];
  responsibilities: string[];
  status: 'ACTIVE' | 'INACTIVE';
}

interface EmployeeSalary {
  employeeId: string;
  employeeName: string;
  position: string;
  department: string;
  baseSalary: number;
  allowances: {
    type: string;
    amount: number;
  }[];
  deductions: {
    type: string;
    amount: number;
  }[];
  totalSalary: number;
  effectiveDate: string;
}

interface SalaryPositionConfigProps {
  mode: 'grades' | 'positions' | 'salaries';
  onModeChange: (mode: 'grades' | 'positions' | 'salaries') => void;
}

export default function SalaryPositionConfig({ mode, onModeChange }: SalaryPositionConfigProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [salaryGrades, setSalaryGrades] = useState<SalaryGrade[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [employeeSalaries, setEmployeeSalaries] = useState<EmployeeSalary[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);

  // Mock data
  const mockSalaryGrades: SalaryGrade[] = [
    {
      id: 'grade-1',
      grade: 'Grade I',
      minSalary: 3500000,
      maxSalary: 5000000,
      description: 'Entry level positions'
    },
    {
      id: 'grade-2',
      grade: 'Grade II',
      minSalary: 5000000,
      maxSalary: 7500000,
      description: 'Junior level positions'
    },
    {
      id: 'grade-3',
      grade: 'Grade III',
      minSalary: 7500000,
      maxSalary: 12000000,
      description: 'Senior level positions'
    },
    {
      id: 'grade-4',
      grade: 'Grade IV',
      minSalary: 12000000,
      maxSalary: 20000000,
      description: 'Management level positions'
    }
  ];

  const mockPositions: Position[] = [
    {
      id: 'pos-1',
      title: 'Dokter Umum',
      department: 'CLINICAL',
      salaryGradeId: 'grade-3',
      requirements: ['Sarjana Kedokteran', 'STR aktif', 'SIP aktif'],
      responsibilities: ['Pemeriksaan pasien', 'Diagnosis penyakit', 'Pemberian resep'],
      status: 'ACTIVE'
    },
    {
      id: 'pos-2',
      title: 'Apoteker',
      department: 'PHARMACY',
      salaryGradeId: 'grade-3',
      requirements: ['Sarjana Farmasi', 'STRA aktif', 'SIPA aktif'],
      responsibilities: ['Dispensing obat', 'Konseling pasien', 'Manajemen stok'],
      status: 'ACTIVE'
    },
    {
      id: 'pos-3',
      title: 'Perawat',
      department: 'CLINICAL',
      salaryGradeId: 'grade-2',
      requirements: ['D3/S1 Keperawatan', 'STR aktif'],
      responsibilities: ['Asuhan keperawatan', 'Administrasi pasien', 'Edukasi kesehatan'],
      status: 'ACTIVE'
    }
  ];

  const mockEmployeeSalaries: EmployeeSalary[] = [
    {
      employeeId: 'staff-001',
      employeeName: 'Dr. Andi Wijaya',
      position: 'Dokter Umum Senior',
      department: 'CLINICAL',
      baseSalary: 10000000,
      allowances: [
        { type: 'Tunjangan Profesi', amount: 2000000 },
        { type: 'Tunjangan Transport', amount: 500000 }
      ],
      deductions: [
        { type: 'BPJS Kesehatan', amount: 100000 },
        { type: 'BPJS Ketenagakerjaan', amount: 200000 }
      ],
      totalSalary: 12200000,
      effectiveDate: '2024-01-01'
    },
    {
      employeeId: 'staff-002',
      employeeName: 'Dewi Sartika',
      position: 'Apoteker Penanggung Jawab',
      department: 'PHARMACY',
      baseSalary: 8500000,
      allowances: [
        { type: 'Tunjangan Profesi', amount: 1500000 },
        { type: 'Tunjangan Transport', amount: 500000 }
      ],
      deductions: [
        { type: 'BPJS Kesehatan', amount: 85000 },
        { type: 'BPJS Ketenagakerjaan', amount: 170000 }
      ],
      totalSalary: 10245000,
      effectiveDate: '2024-02-01'
    }
  ];

  useEffect(() => {
    setSalaryGrades(mockSalaryGrades);
    setPositions(mockPositions);
    setEmployeeSalaries(mockEmployeeSalaries);
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const renderSalaryGrades = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">{t('hr.salaryGrades')}</h3>
        <Button onClick={() => setShowAddForm(true)}>
          <PlusIcon className="h-4 w-4 mr-2" />
          {t('hr.addSalaryGrade')}
        </Button>
      </div>
      
      <div className="grid gap-4">
        {salaryGrades.map((grade) => (
          <Card key={grade.id} className="border-l-4 border-l-green-500">
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{grade.grade}</h4>
                  <p className="text-sm text-gray-600 mb-2">{grade.description}</p>
                  <div className="flex items-center space-x-4 text-sm">
                    <span className="text-gray-500">
                      {t('hr.salaryRange')}: {formatCurrency(grade.minSalary)} - {formatCurrency(grade.maxSalary)}
                    </span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <PencilSquareIcon className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderPositions = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">{t('hr.positions')}</h3>
        <Button onClick={() => setShowAddForm(true)}>
          <PlusIcon className="h-4 w-4 mr-2" />
          {t('hr.addPosition')}
        </Button>
      </div>
      
      <div className="grid gap-4">
        {positions.map((position) => {
          const salaryGrade = salaryGrades.find(g => g.id === position.salaryGradeId);
          return (
            <Card key={position.id} className="border-l-4 border-l-blue-500">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-semibold text-gray-900">{position.title}</h4>
                      <Badge variant={position.status === 'ACTIVE' ? 'default' : 'secondary'}>
                        {position.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600">{position.department}</p>
                    {salaryGrade && (
                      <p className="text-sm text-green-600">
                        {salaryGrade.grade}: {formatCurrency(salaryGrade.minSalary)} - {formatCurrency(salaryGrade.maxSalary)}
                      </p>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">
                      <PencilSquareIcon className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <TrashIcon className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium text-gray-700 mb-1">{t('hr.requirements')}:</p>
                    <ul className="list-disc list-inside text-gray-600 space-y-1">
                      {position.requirements.map((req, index) => (
                        <li key={index}>{req}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-medium text-gray-700 mb-1">{t('hr.responsibilities')}:</p>
                    <ul className="list-disc list-inside text-gray-600 space-y-1">
                      {position.responsibilities.map((resp, index) => (
                        <li key={index}>{resp}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );

  const renderEmployeeSalaries = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">{t('hr.employeeSalaries')}</h3>
        <Button onClick={() => setShowAddForm(true)}>
          <PlusIcon className="h-4 w-4 mr-2" />
          {t('hr.setSalary')}
        </Button>
      </div>
      
      <div className="grid gap-4">
        {employeeSalaries.map((salary) => (
          <Card key={salary.employeeId} className="border-l-4 border-l-purple-500">
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{salary.employeeName}</h4>
                  <p className="text-sm text-gray-600">{salary.position} - {salary.department}</p>
                  <p className="text-sm text-gray-500">
                    {t('hr.effectiveDate')}: {new Date(salary.effectiveDate).toLocaleDateString('id-ID')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-green-600">{formatCurrency(salary.totalSalary)}</p>
                  <p className="text-sm text-gray-500">{t('hr.totalSalary')}</p>
                </div>
              </div>
              
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="font-medium text-gray-700 mb-2">{t('hr.baseSalary')}</p>
                  <p className="text-gray-900">{formatCurrency(salary.baseSalary)}</p>
                </div>
                
                <div>
                  <p className="font-medium text-gray-700 mb-2">{t('hr.allowances')}</p>
                  <div className="space-y-1">
                    {salary.allowances.map((allowance, index) => (
                      <div key={index} className="flex justify-between">
                        <span className="text-gray-600">{allowance.type}:</span>
                        <span className="text-green-600">+{formatCurrency(allowance.amount)}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <p className="font-medium text-gray-700 mb-2">{t('hr.deductions')}</p>
                  <div className="space-y-1">
                    {salary.deductions.map((deduction, index) => (
                      <div key={index} className="flex justify-between">
                        <span className="text-gray-600">{deduction.type}:</span>
                        <span className="text-red-600">-{formatCurrency(deduction.amount)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-2 mt-4">
                <Button variant="outline" size="sm">
                  <ChartBarIcon className="h-4 w-4 mr-1" />
                  {t('hr.salaryHistory')}
                </Button>
                <Button variant="outline" size="sm">
                  <PencilSquareIcon className="h-4 w-4 mr-1" />
                  {t('hr.adjustSalary')}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <CurrencyDollarIcon className="h-5 w-5" />
          <span>{t('hr.salaryPositionManagement')}</span>
        </CardTitle>
        <CardDescription>
          {t('hr.manageSalaryPositionDescription')}
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {/* Mode Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'grades', label: t('hr.salaryGrades'), icon: ChartBarIcon },
              { id: 'positions', label: t('hr.positions'), icon: BriefcaseIcon },
              { id: 'salaries', label: t('hr.employeeSalaries'), icon: CurrencyDollarIcon }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => onModeChange(tab.id as any)}
                  className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                    mode === tab.id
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
        
        {/* Content */}
        <div className="mt-6">
          {mode === 'grades' && renderSalaryGrades()}
          {mode === 'positions' && renderPositions()}
          {mode === 'salaries' && renderEmployeeSalaries()}
        </div>
      </CardContent>
    </Card>
  );
}
