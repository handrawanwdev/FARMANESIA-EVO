import React, { useState } from 'react';
import { useTranslation } from '@/lib/i18n';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  UserIcon, 
  PhoneIcon, 
  EnvelopeIcon, 
  MapPinIcon,
  CalendarIcon,
  IdentificationIcon,
  AcademicCapIcon,
  BriefcaseIcon,
  PencilSquareIcon
} from '@heroicons/react/24/outline';

interface EmployeeBiodataProps {
  employee: {
    id: string;
    name: string;
    email: string;
    phoneNumber?: string;
    address?: string;
    dateOfBirth?: string;
    placeOfBirth?: string;
    nationalId?: string;
    religion?: string;
    maritalStatus?: string;
    emergencyContact?: {
      name: string;
      relationship: string;
      phone: string;
    };
    education?: {
      level: string;
      institution: string;
      major: string;
      graduationYear: string;
    }[];
    workExperience?: {
      company: string;
      position: string;
      startDate: string;
      endDate: string;
      description: string;
    }[];
    skills?: string[];
    certifications?: {
      name: string;
      issuer: string;
      issueDate: string;
      expiryDate?: string;
    }[];
  };
  onEdit?: () => void;
  editable?: boolean;
}

export default function EmployeeBiodata({ employee, onEdit, editable = false }: EmployeeBiodataProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('personal');

  const tabs = [
    { id: 'personal', label: t('hr.personalInfo'), icon: UserIcon },
    { id: 'education', label: t('hr.education'), icon: AcademicCapIcon },
    { id: 'experience', label: t('hr.workExperience'), icon: BriefcaseIcon },
    { id: 'skills', label: t('hr.skillsCertifications'), icon: IdentificationIcon },
  ];

  const renderPersonalInfo = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-4">
        <div className="flex items-center space-x-3">
          <UserIcon className="h-5 w-5 text-gray-400" />
          <div>
            <p className="text-sm font-medium text-gray-500">{t('hr.fullName')}</p>
            <p className="text-gray-900">{employee.name}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <EnvelopeIcon className="h-5 w-5 text-gray-400" />
          <div>
            <p className="text-sm font-medium text-gray-500">{t('hr.email')}</p>
            <p className="text-gray-900">{employee.email}</p>
          </div>
        </div>
        
        {employee.phoneNumber && (
          <div className="flex items-center space-x-3">
            <PhoneIcon className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-sm font-medium text-gray-500">{t('hr.phoneNumber')}</p>
              <p className="text-gray-900">{employee.phoneNumber}</p>
            </div>
          </div>
        )}
        
        {employee.dateOfBirth && (
          <div className="flex items-center space-x-3">
            <CalendarIcon className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-sm font-medium text-gray-500">{t('hr.dateOfBirth')}</p>
              <p className="text-gray-900">{new Date(employee.dateOfBirth).toLocaleDateString('id-ID')}</p>
            </div>
          </div>
        )}
        
        {employee.placeOfBirth && (
          <div className="flex items-center space-x-3">
            <MapPinIcon className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-sm font-medium text-gray-500">{t('hr.placeOfBirth')}</p>
              <p className="text-gray-900">{employee.placeOfBirth}</p>
            </div>
          </div>
        )}
      </div>
      
      <div className="space-y-4">
        {employee.nationalId && (
          <div className="flex items-center space-x-3">
            <IdentificationIcon className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-sm font-medium text-gray-500">{t('hr.nationalId')}</p>
              <p className="text-gray-900">{employee.nationalId}</p>
            </div>
          </div>
        )}
        
        {employee.religion && (
          <div>
            <p className="text-sm font-medium text-gray-500">{t('hr.religion')}</p>
            <p className="text-gray-900">{employee.religion}</p>
          </div>
        )}
        
        {employee.maritalStatus && (
          <div>
            <p className="text-sm font-medium text-gray-500">{t('hr.maritalStatus')}</p>
            <p className="text-gray-900">{employee.maritalStatus}</p>
          </div>
        )}
        
        {employee.address && (
          <div>
            <p className="text-sm font-medium text-gray-500">{t('hr.address')}</p>
            <p className="text-gray-900">{employee.address}</p>
          </div>
        )}
        
        {employee.emergencyContact && (
          <div>
            <p className="text-sm font-medium text-gray-500">{t('hr.emergencyContact')}</p>
            <div className="mt-1 text-gray-900">
              <p>{employee.emergencyContact.name} ({employee.emergencyContact.relationship})</p>
              <p className="text-sm text-gray-600">{employee.emergencyContact.phone}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderEducation = () => (
    <div className="space-y-4">
      {employee.education && employee.education.length > 0 ? (
        employee.education.map((edu, index) => (
          <Card key={index} className="border-l-4 border-l-blue-500">
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold text-gray-900">{edu.level}</h4>
                  <p className="text-gray-600">{edu.institution}</p>
                  <p className="text-sm text-gray-500">{edu.major}</p>
                </div>
                <Badge variant="outline">{edu.graduationYear}</Badge>
              </div>
            </CardContent>
          </Card>
        ))
      ) : (
        <p className="text-gray-500 text-center py-8">{t('hr.noEducationData')}</p>
      )}
    </div>
  );

  const renderExperience = () => (
    <div className="space-y-4">
      {employee.workExperience && employee.workExperience.length > 0 ? (
        employee.workExperience.map((exp, index) => (
          <Card key={index} className="border-l-4 border-l-green-500">
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-semibold text-gray-900">{exp.position}</h4>
                  <p className="text-gray-600">{exp.company}</p>
                </div>
                <Badge variant="outline">
                  {exp.startDate} - {exp.endDate || t('hr.present')}
                </Badge>
              </div>
              {exp.description && (
                <p className="text-sm text-gray-700 mt-2">{exp.description}</p>
              )}
            </CardContent>
          </Card>
        ))
      ) : (
        <p className="text-gray-500 text-center py-8">{t('hr.noExperienceData')}</p>
      )}
    </div>
  );

  const renderSkillsCertifications = () => (
    <div className="space-y-6">
      {/* Skills */}
      <div>
        <h4 className="font-semibold text-gray-900 mb-3">{t('hr.skills')}</h4>
        {employee.skills && employee.skills.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {employee.skills.map((skill, index) => (
              <Badge key={index} variant="secondary">{skill}</Badge>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">{t('hr.noSkillsData')}</p>
        )}
      </div>
      
      {/* Certifications */}
      <div>
        <h4 className="font-semibold text-gray-900 mb-3">{t('hr.certifications')}</h4>
        {employee.certifications && employee.certifications.length > 0 ? (
          <div className="space-y-3">
            {employee.certifications.map((cert, index) => (
              <Card key={index} className="border-l-4 border-l-purple-500">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="font-medium text-gray-900">{cert.name}</h5>
                      <p className="text-sm text-gray-600">{cert.issuer}</p>
                      <p className="text-xs text-gray-500">
                        {t('hr.issued')}: {cert.issueDate}
                        {cert.expiryDate && ` | ${t('hr.expires')}: ${cert.expiryDate}`}
                      </p>
                    </div>
                    <Badge 
                      variant={cert.expiryDate && new Date(cert.expiryDate) < new Date() ? "destructive" : "default"}
                    >
                      {cert.expiryDate && new Date(cert.expiryDate) < new Date() 
                        ? t('hr.expired') 
                        : t('hr.valid')
                      }
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">{t('hr.noCertificationsData')}</p>
        )}
      </div>
    </div>
  );

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center space-x-2">
            <UserIcon className="h-5 w-5" />
            <span>{t('hr.employeeBiodata')}</span>
          </CardTitle>
          <CardDescription>
            {t('hr.detailedEmployeeInformation')}
          </CardDescription>
        </div>
        {editable && onEdit && (
          <Button variant="outline" size="sm" onClick={onEdit}>
            <PencilSquareIcon className="h-4 w-4 mr-2" />
            {t('common.edit')}
          </Button>
        )}
      </CardHeader>
      
      <CardContent>
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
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
          {activeTab === 'personal' && renderPersonalInfo()}
          {activeTab === 'education' && renderEducation()}
          {activeTab === 'experience' && renderExperience()}
          {activeTab === 'skills' && renderSkillsCertifications()}
        </div>
      </CardContent>
    </Card>
  );
}
