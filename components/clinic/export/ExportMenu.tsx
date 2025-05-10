import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FaFilePdf, FaFileExcel, FaCalendarAlt, FaUserFriends, FaChartBar, FaDownload } from 'react-icons/fa';
import { format, addDays, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import pdfExporter from '@/utils/export/pdfExporter';
import excelExporter from '@/utils/export/excelExporter';
import poliUmumService from '@/services/api/poliUmumService';

interface ExportMenuProps {
  className?: string;
}

const ExportMenu: React.FC<ExportMenuProps> = ({ className = '' }) => {
  const [activeTab, setActiveTab] = useState('medical-records');
  const [exportType, setExportType] = useState<'pdf' | 'excel'>('pdf');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Patient selection
  const [patientSearchTerm, setPatientSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<{
    id: string;
    name: string;
    mrNumber: string;
  } | null>(null);
  
  // Record selection
  const [selectedRecord, setSelectedRecord] = useState<string | null>(null);
  
  // Date range
  const [dateRangeFrom, setDateRangeFrom] = useState<Date | undefined>(startOfMonth(new Date()));
  const [dateRangeTo, setDateRangeTo] = useState<Date | undefined>(endOfMonth(new Date()));
  
  // Report type
  const [reportType, setReportType] = useState<'queue' | 'diagnosis' | 'patients'>('queue');
  
  // Mock patient search results
  const patientSearchResults = [
    { id: '1', name: 'Ahmad Fadli', mrNumber: 'MR-221034' },
    { id: '2', name: 'Siti Nurhayati', mrNumber: 'MR-221045' },
    { id: '3', name: 'Budi Santoso', mrNumber: 'MR-223078' }
  ];
  
  // Mock medical records for selected patient
  const patientMedicalRecords = [
    { id: '125', date: '2025-02-15', doctor: 'dr. Anisa Wijaya, Sp.PD', diagnosis: 'Faringitis akut (J02.9)' },
    { id: '118', date: '2024-11-22', doctor: 'dr. Budi Rahardjo', diagnosis: 'Gastritis (K29.7)' },
    { id: '94', date: '2024-08-05', doctor: 'dr. Citra Dewi', diagnosis: 'Artritis (M13.9)' }
  ];
  
  // Reset states
  const resetStates = () => {
    setError(null);
    setSuccess(null);
    setIsLoading(false);
  };
  
  // Handle search for patients
  const handlePatientSearch = async () => {
    if (!patientSearchTerm) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      // In a real app, this would be an API call
      // const response = await poliUmumService.getPatientById(patientSearchTerm);
      // setPatientSearchResults(response.data);
      
      // For now, we're using mock data
      console.log('Searching for patient:', patientSearchTerm);
      
      // Simulating API delay
      setTimeout(() => {
        setIsLoading(false);
      }, 500);
    } catch (error) {
      console.error('Error searching for patient:', error);
      setError('Terjadi kesalahan saat mencari pasien. Silakan coba lagi.');
      setIsLoading(false);
    }
  };
  
  // Handle selection of a patient
  const handleSelectPatient = (patient: { id: string; name: string; mrNumber: string }) => {
    setSelectedPatient(patient);
    setSelectedRecord(null); // Reset selected record when patient changes
  };
  
  // Handle exporting single medical record as PDF
  const handleExportMedicalRecord = async () => {
    if (!selectedPatient || !selectedRecord) {
      setError('Pilih pasien dan rekam medis terlebih dahulu.');
      return;
    }
    
    try {
      setIsLoading(true);
      setError(null);
      
      // In a real app, this would fetch the specific examination data
      // const examinationData = await poliUmumService.getExaminationById(selectedRecord);
      
      // Mock examination data for demonstration
      const mockExaminationData = {
        id: selectedRecord,
        patientId: selectedPatient.id,
        mrNumber: selectedPatient.mrNumber,
        chiefComplaint: 'Demam, batuk berdahak sejak 3 hari yang lalu',
        presentIllnessHistory: 'Pasien mengeluh demam naik turun disertai batuk berdahak berwarna putih kekuningan sejak 3 hari yang lalu. Demam terutama muncul pada malam hari.',
        pastMedicalHistory: 'Pasien memiliki riwayat asma sejak kecil tetapi jarang kambuh dalam 5 tahun terakhir.',
        allergies: ['Seafood', 'Amoxicillin'],
        bloodPressureSystolic: '120',
        bloodPressureDiastolic: '80',
        temperature: '38.2',
        heartRate: '88',
        weight: '58',
        height: '160',
        bmi: '22.7',
        diagnoses: [
          {
            id: 'd1',
            code: 'J02.9',
            description: 'Faringitis akut, unspecified',
            type: 'primary',
            notes: 'Diagnosa ditegakkan berdasarkan gejala klinis dan pemeriksaan fisik'
          }
        ],
        procedures: {
          selected: ['Pemeriksaan fisik umum', 'Edukasi pasien'],
          custom: [],
          notes: ''
        },
        medications: [
          {
            id: 'm1',
            name: 'Paracetamol 500 mg',
            dose: '500 mg',
            route: 'Oral',
            frequency: '3x1 tablet',
            quantity: 10,
            instructions: 'Diminum setelah makan'
          }
        ],
        followUp: {
          type: 'discharge',
          dischargeInstructions: 'Istirahat yang cukup di rumah. Minum obat sesuai petunjuk.',
          finalNotes: 'Pasien diperbolehkan pulang dalam kondisi umum baik.'
        },
        ermData: {
          createdBy: 'dr. Anisa Wijaya, Sp.PD',
          createdAt: '2025-02-15T09:30:00',
          status: 'final'
        }
      };
      
      // Mock patient data
      const mockPatientData = {
        id: selectedPatient.id,
        name: selectedPatient.name,
        age: 32,
        gender: 'Wanita',
        mrNumber: selectedPatient.mrNumber,
        dob: '1993-05-12',
        address: 'Jl. Bunga Melati No. 23, Jakarta Selatan',
        phone: '081234567890',
        insurance: 'BPJS Kesehatan',
        insuranceNumber: '0002342341511',
      };
      
      // Generate PDF
      if (exportType === 'pdf') {
        const pdfBlob = await pdfExporter.createMedicalRecordPDF(
          mockExaminationData as any,
          mockPatientData,
          {
            filename: `rme_${selectedPatient.mrNumber}_${selectedRecord}`
          }
        );
        
        // Download the PDF
        pdfExporter.downloadPDF(pdfBlob, `rme_${selectedPatient.mrNumber}_${selectedRecord}`);
        
        setSuccess('Rekam medis berhasil diekspor ke PDF.');
      } else {
        // For Excel export, we need patient history - for demo, we'll use mock data
        const allRecords = patientMedicalRecords.map(record => ({
          ...mockExaminationData,
          id: record.id,
          ermData: {
            ...mockExaminationData.ermData,
            createdAt: record.date,
            createdBy: record.doctor
          },
          diagnoses: [
            {
              id: 'd1',
              code: record.diagnosis.split('(')[1].replace(')', ''),
              description: record.diagnosis.split('(')[0].trim(),
              type: 'primary',
              notes: ''
            }
          ]
        }));
        
        const excelBlob = excelExporter.createPatientHistoryExcel(
          allRecords as any[],
          mockPatientData,
          {
            filename: `riwayat_${selectedPatient.mrNumber}`
          }
        );
        
        // Download the Excel file
        excelExporter.downloadExcel(excelBlob, `riwayat_${selectedPatient.mrNumber}`);
        
        setSuccess('Riwayat medis pasien berhasil diekspor ke Excel.');
      }
    } catch (error) {
      console.error('Error exporting medical record:', error);
      setError('Terjadi kesalahan saat mengekspor rekam medis. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle exporting statistics report
  const handleExportStatistics = async () => {
    if (!dateRangeFrom || !dateRangeTo) {
      setError('Tentukan rentang tanggal terlebih dahulu.');
      return;
    }
    
    try {
      setIsLoading(true);
      setError(null);
      
      // Format dates for API
      const fromFormatted = format(dateRangeFrom, 'yyyy-MM-dd');
      const toFormatted = format(dateRangeTo, 'yyyy-MM-dd');
      
      // In a real app, this would fetch the statistics data from API
      // const statisticsData = await poliUmumService.getClinicStatistics(fromFormatted, toFormatted);
      
      // Mock statistics data for demonstration
      const mockQueueData = [
        {
          date: '2025-05-01',
          totalPatients: 28,
          waitingTime: 15.3,
          examinationTime: 12.7,
          completedPatients: 25,
          cancelledPatients: 3,
          diagnosisCounts: [
            { code: 'J02.9', description: 'Faringitis akut', count: 8 },
            { code: 'J00', description: 'Common cold', count: 6 },
            { code: 'K29.7', description: 'Gastritis', count: 5 }
          ]
        },
        {
          date: '2025-05-02',
          totalPatients: 32,
          waitingTime: 18.5,
          examinationTime: 11.2,
          completedPatients: 30,
          cancelledPatients: 2,
          diagnosisCounts: [
            { code: 'J02.9', description: 'Faringitis akut', count: 10 },
            { code: 'J00', description: 'Common cold', count: 8 },
            { code: 'J06.9', description: 'ISPA', count: 7 }
          ]
        },
        {
          date: '2025-05-03',
          totalPatients: 25,
          waitingTime: 12.1,
          examinationTime: 13.8,
          completedPatients: 24,
          cancelledPatients: 1,
          diagnosisCounts: [
            { code: 'A09', description: 'Diare', count: 6 },
            { code: 'J00', description: 'Common cold', count: 5 },
            { code: 'M54.5', description: 'Nyeri punggung bawah', count: 4 }
          ]
        }
      ];
      
      // Generate Excel file
      const excelBlob = excelExporter.createQueueStatisticsExcel(
        mockQueueData,
        { from: fromFormatted, to: toFormatted },
        {
          filename: `statistik_${format(dateRangeFrom, 'yyyyMMdd')}_${format(dateRangeTo, 'yyyyMMdd')}`,
          title: reportType === 'queue' ? 'Laporan Statistik Antrian' : 
                reportType === 'diagnosis' ? 'Laporan Diagnosis' : 'Laporan Pasien',
        }
      );
      
      // Download the Excel file
      excelExporter.downloadExcel(
        excelBlob, 
        `statistik_${reportType}_${format(dateRangeFrom, 'yyyyMMdd')}_${format(dateRangeTo, 'yyyyMMdd')}`
      );
      
      setSuccess('Laporan statistik berhasil diekspor ke Excel.');
    } catch (error) {
      console.error('Error exporting statistics:', error);
      setError('Terjadi kesalahan saat mengekspor statistik. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className={`border-red-100 ${className}`}>
      <CardHeader>
        <CardTitle className="text-lg font-bold text-gray-800 flex items-center">
          <FaDownload className="mr-2 text-red-500" />
          Ekspor Data
        </CardTitle>
        <CardDescription>
          Ekspor data rekam medis dan statistik ke PDF atau Excel
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        {success && (
          <Alert className="mb-4 bg-green-50 border-green-200 text-green-800">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Berhasil</AlertTitle>
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}
        
        <Tabs value={activeTab} onValueChange={(value) => {
          setActiveTab(value);
          resetStates();
        }}>
          <TabsList className="grid grid-cols-2">
            <TabsTrigger value="medical-records" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              <FaFilePdf className="mr-2" />
              Rekam Medis
            </TabsTrigger>
            <TabsTrigger value="statistics" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              <FaChartBar className="mr-2" />
              Statistik
            </TabsTrigger>
          </TabsList>
          
          {/* Medical Records Export Tab */}
          <TabsContent value="medical-records" className="space-y-4">
            <div className="space-y-4 mt-4">
              <div>
                <Label>Format</Label>
                <RadioGroup 
                  defaultValue={exportType} 
                  className="flex space-x-4 mt-2"
                  onValueChange={(value) => setExportType(value as 'pdf' | 'excel')}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="pdf" id="r-pdf" />
                    <Label htmlFor="r-pdf" className="font-normal cursor-pointer flex items-center">
                      <FaFilePdf className="mr-2 text-red-600" />
                      PDF
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="excel" id="r-excel" />
                    <Label htmlFor="r-excel" className="font-normal cursor-pointer flex items-center">
                      <FaFileExcel className="mr-2 text-green-600" />
                      Excel
                    </Label>
                  </div>
                </RadioGroup>
              </div>
              
              <div className="space-y-2">
                <Label>Cari Pasien</Label>
                <div className="flex space-x-2">
                  <Input 
                    placeholder="Nama atau No. RM Pasien" 
                    value={patientSearchTerm}
                    onChange={(e) => setPatientSearchTerm(e.target.value)}
                    className="flex-grow"
                  />
                  <Button 
                    variant="outline" 
                    onClick={handlePatientSearch}
                    disabled={isLoading || !patientSearchTerm}
                  >
                    Cari
                  </Button>
                </div>
                
                {/* Patient Search Results */}
                {patientSearchTerm && (
                  <div className="mt-2 space-y-1">
                    {patientSearchResults.map((patient) => (
                      <div 
                        key={patient.id} 
                        className={`p-2 rounded cursor-pointer hover:bg-gray-100 flex justify-between items-center ${
                          selectedPatient?.id === patient.id ? 'bg-blue-50 border border-blue-200' : ''
                        }`}
                        onClick={() => handleSelectPatient(patient)}
                      >
                        <div>
                          <div className="font-medium">{patient.name}</div>
                          <div className="text-sm text-gray-500">{patient.mrNumber}</div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-blue-600"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectPatient(patient);
                          }}
                        >
                          Pilih
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Medical Records Selection */}
              {selectedPatient && (
                <div className="space-y-2 mt-4">
                  <Label>Pilih Rekam Medis</Label>
                  
                  <div className="mt-2 space-y-1">
                    {patientMedicalRecords.map((record) => (
                      <div 
                        key={record.id} 
                        className={`p-2 rounded cursor-pointer hover:bg-gray-100 flex justify-between items-center ${
                          selectedRecord === record.id ? 'bg-blue-50 border border-blue-200' : ''
                        }`}
                        onClick={() => setSelectedRecord(record.id)}
                      >
                        <div>
                          <div className="font-medium">
                            {format(new Date(record.date), 'PPP', { locale: id })}
                          </div>
                          <div className="text-sm text-gray-500">
                            {record.doctor} • {record.diagnosis}
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-blue-600"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedRecord(record.id);
                          }}
                        >
                          Pilih
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {selectedPatient && (
                <div className="pt-4">
                  <Button 
                    className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
                    onClick={handleExportMedicalRecord}
                    disabled={isLoading || !selectedRecord}
                  >
                    {exportType === 'pdf' ? (
                      <>
                        <FaFilePdf className="mr-2" />
                        {isLoading ? 'Mengekspor...' : 'Ekspor ke PDF'}
                      </>
                    ) : (
                      <>
                        <FaFileExcel className="mr-2" />
                        {isLoading ? 'Mengekspor...' : 'Ekspor ke Excel'}
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>
          </TabsContent>
          
          {/* Statistics Export Tab */}
          <TabsContent value="statistics" className="space-y-4">
            <div className="space-y-4 mt-4">
              <div>
                <Label>Jenis Laporan</Label>
                <Select 
                  defaultValue={reportType} 
                  onValueChange={(value) => setReportType(value as 'queue' | 'diagnosis' | 'patients')}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Pilih jenis laporan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="queue">Laporan Antrian & Kunjungan</SelectItem>
                    <SelectItem value="diagnosis">Laporan Diagnosis</SelectItem>
                    <SelectItem value="patients">Laporan Demografis Pasien</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Rentang Tanggal</Label>
                <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2">
                  <div className="flex-1 space-y-2">
                    <Label>Dari</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !dateRangeFrom && "text-muted-foreground"
                          )}
                        >
                          <FaCalendarAlt className="mr-2 h-4 w-4" />
                          {dateRangeFrom ? (
                            format(dateRangeFrom, "PPP", { locale: id })
                          ) : (
                            <span>Pilih tanggal</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={dateRangeFrom}
                          onSelect={setDateRangeFrom}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  
                  <div className="flex-1 space-y-2">
                    <Label>Sampai</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !dateRangeTo && "text-muted-foreground"
                          )}
                        >
                          <FaCalendarAlt className="mr-2 h-4 w-4" />
                          {dateRangeTo ? (
                            format(dateRangeTo, "PPP", { locale: id })
                          ) : (
                            <span>Pilih tanggal</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={dateRangeTo}
                          onSelect={setDateRangeTo}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              </div>
              
              <div className="pt-4">
                <Button 
                  className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
                  onClick={handleExportStatistics}
                  disabled={isLoading || !dateRangeFrom || !dateRangeTo}
                >
                  <FaFileExcel className="mr-2" />
                  {isLoading ? 'Mengekspor...' : 'Ekspor ke Excel'}
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
      
      <CardFooter className="bg-gray-50 border-t text-sm text-gray-500 justify-center">
        Data diekspor sesuai dengan izin akses pengguna saat ini.
      </CardFooter>
    </Card>
  );
};

export default ExportMenu;
