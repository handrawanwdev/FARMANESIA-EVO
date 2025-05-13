import React, { useState } from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardFooter,
  CardDescription 
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  FaSearch, 
  FaIdCard, 
  FaHistory, 
  FaUser, 
  FaCalendarAlt, 
  FaCheck,
  FaTimes,
  FaChevronRight,
  FaStethoscope,
  FaUserPlus,
  FaFileMedical
} from 'react-icons/fa';

export interface PatientHistoryItem {
  id: string;
  date: Date;
  polyclinic: string;
  doctor: string;
  diagnosis: string;
  prescriptions: string[];
}

export interface PatientData {
  id: string;
  name: string;
  medicalRecordNumber: string;
  identityNumber: string;
  birthDate: Date;
  gender: string;
  address: string;
  phone: string;
  insuranceType: string;
  insuranceNumber: string;
  lastVisit: Date | null;
  history: PatientHistoryItem[];
}

interface PatientHistorySearchProps {
  isLoading: boolean;
  onSearch: (searchType: string, term: string) => Promise<PatientData | null>;
  onRegisterNew: () => void;
  onRegisterVisit: (patientId: string) => void;
}

const PatientHistorySearch: React.FC<PatientHistorySearchProps> = ({
  isLoading,
  onSearch,
  onRegisterNew,
  onRegisterVisit
}) => {
  const [searchType, setSearchType] = useState<'nik' | 'rm'>('nik');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [patient, setPatient] = useState<PatientData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      setError('Masukkan nomor identitas atau nomor rekam medis');
      return;
    }

    setIsSearching(true);
    setError(null);
    setSearchPerformed(true);
    
    try {
      const result = await onSearch(searchType, searchTerm);
      setPatient(result);
      if (!result) {
        setError(`Pasien dengan ${searchType === 'nik' ? 'NIK' : 'No. RM'} "${searchTerm}" tidak ditemukan`);
      }
    } catch (err) {
      setError('Terjadi kesalahan saat mencari data pasien');
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const formatDate = (date: Date | null) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <Card className="border-red-100 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center text-gray-800">
          <FaSearch className="mr-2 text-red-500" />
          Cari Riwayat Pasien
        </CardTitle>
        <CardDescription>
          Cari pasien berdasarkan NIK atau nomor rekam medis
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="nik" onValueChange={(value) => setSearchType(value as 'nik' | 'rm')}>
          <TabsList className="bg-white border border-red-100 p-1 mb-4 w-full md:w-80">
            <TabsTrigger 
              value="nik"
              className="flex-1 data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              <FaIdCard className="mr-2 h-4 w-4" />
              Cari dengan NIK
            </TabsTrigger>
            <TabsTrigger 
              value="rm"
              className="flex-1 data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
            >
              <FaFileMedical className="mr-2 h-4 w-4" />
              Cari dengan No. RM
            </TabsTrigger>
          </TabsList>
          
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-2">
              <div className="flex-grow">
                <Input
                  placeholder={searchType === 'nik' ? 'Masukkan NIK Pasien' : 'Masukkan Nomor Rekam Medis'}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="border-red-100 focus:border-red-300 bg-white"
                />
              </div>
              <Button 
                className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                onClick={handleSearch}
                disabled={isSearching || isLoading}
              >
                <FaSearch className="mr-2 h-4 w-4" />
                Cari Pasien
              </Button>
              <Button 
                variant="outline"
                className="border-red-200 text-red-600 hover:bg-red-50"
                onClick={onRegisterNew}
              >
                <FaUserPlus className="mr-2 h-4 w-4" />
                Pasien Baru
              </Button>
            </div>
            
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-md flex items-start">
                <FaTimes className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">{error}</p>
                  <p className="text-sm mt-1">Silakan coba dengan nomor lain atau daftarkan sebagai pasien baru</p>
                </div>
              </div>
            )}

            {isSearching ? (
              <div className="space-y-4">
                <Skeleton className="h-24 w-full bg-gray-100" />
                <Skeleton className="h-32 w-full bg-gray-100" />
              </div>
            ) : searchPerformed && patient ? (
              <div className="space-y-4">
                <div className="border border-green-200 bg-green-50 p-4 rounded-lg">
                  <div className="flex items-start">
                    <div className="bg-green-100 rounded-full p-2 mr-3">
                      <FaCheck className="text-green-500 h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-medium text-green-700">Pasien Ditemukan</h3>
                      <p className="text-green-600 text-sm">
                        Pasien dengan {searchType === 'nik' ? 'NIK' : 'No. RM'} {searchTerm} sudah terdaftar di sistem
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white border border-gray-100 rounded-lg p-4">
                  <div className="flex flex-col md:flex-row justify-between">
                    <div>
                      <h3 className="text-xl font-medium text-gray-800">{patient.name}</h3>
                      <div className="mt-1 space-y-1">
                        <p className="text-sm text-gray-500 flex items-center">
                          <FaIdCard className="mr-2 h-3 w-3" /> NIK: {patient.identityNumber}
                        </p>
                        <p className="text-sm text-gray-500 flex items-center">
                          <FaFileMedical className="mr-2 h-3 w-3" /> No. RM: {patient.medicalRecordNumber}
                        </p>
                        <p className="text-sm text-gray-500 flex items-center">
                          <FaCalendarAlt className="mr-2 h-3 w-3" /> 
                          Tanggal Lahir: {formatDate(patient.birthDate)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 md:mt-0">
                      <Button 
                        onClick={() => onRegisterVisit(patient.id)}
                        className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                      >
                        <FaStethoscope className="mr-2 h-4 w-4" />
                        Daftar Kunjungan Baru
                      </Button>
                    </div>
                  </div>
                </div>
                
                <Card className="border-gray-100">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-gray-800 text-lg">Riwayat Kunjungan</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {patient.history && patient.history.length > 0 ? (
                      <div className="space-y-3">
                        {patient.history.map((visit) => (
                          <div key={visit.id} className="border border-gray-100 rounded-lg p-3 hover:bg-gray-50">
                            <div className="flex justify-between items-start">
                              <h4 className="font-medium text-gray-800">{formatDate(visit.date)}</h4>
                              <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">
                                {visit.polyclinic}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-500 mt-1">Dokter: {visit.doctor}</p>
                            <p className="text-sm font-medium text-gray-700 mt-2">Diagnosis: {visit.diagnosis}</p>
                            {visit.prescriptions.length > 0 && (
                              <div className="mt-2">
                                <p className="text-xs text-gray-500">Resep:</p>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {visit.prescriptions.map((med, index) => (
                                    <Badge key={index} variant="outline" className="bg-gray-50 text-gray-600 border-gray-200">
                                      {med}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <div className="bg-gray-50 h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-3">
                          <FaHistory className="h-6 w-6 text-gray-300" />
                        </div>
                        <h3 className="text-gray-800 font-medium">Belum Ada Riwayat Kunjungan</h3>
                        <p className="text-gray-500 text-sm mt-1">
                          Pasien belum pernah melakukan kunjungan sebelumnya
                        </p>
                      </div>
                    )}
                  </CardContent>
                  {patient.history && patient.history.length > 0 && (
                    <CardFooter className="pt-0 justify-end">
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                        Lihat Semua Riwayat <FaChevronRight className="ml-1 h-3 w-3" />
                      </Button>
                    </CardFooter>
                  )}
                </Card>
              </div>
            ) : (
              searchPerformed && !isSearching && !patient && (
                <div className="text-center py-8">
                  <div className="bg-gray-50 h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FaUser className="h-8 w-8 text-gray-300" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-800">Pasien Tidak Ditemukan</h3>
                  <p className="text-gray-500 mt-1 mb-4">
                    Pasien dengan {searchType === 'nik' ? 'NIK' : 'No. RM'} {searchTerm} tidak ditemukan
                  </p>
                  <Button 
                    onClick={onRegisterNew}
                    className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                  >
                    <FaUserPlus className="mr-2 h-4 w-4" />
                    Daftarkan Pasien Baru
                  </Button>
                </div>
              )
            )}
          </div>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default PatientHistorySearch;
