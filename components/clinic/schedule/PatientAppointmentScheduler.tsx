import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { format, addDays, startOfWeek, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { toast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';
import { CalendarIcon, X } from 'lucide-react';
import { 
  FaCheck, 
  FaCalendarAlt, 
  FaClock, 
  FaMapMarkerAlt, 
  FaUserMd, 
  FaClipboardList, 
  FaSpinner 
} from 'react-icons/fa';
import DoctorScheduleClinic from './DoctorScheduleClinic';
import { getFormattedDoctorSchedules } from '@/services/clinic/doctorScheduleService';

interface Patient {
  id: string;
  name: string;
  gender: string;
  age?: number;
  mrNumber: string;
  phone?: string;
  insurance?: string;
}

interface PatientAppointmentSchedulerProps {
  patient: Patient;
  onAppointmentCreated?: (appointmentData: any) => void;
  onClose?: () => void;
  isOpen?: boolean;
}

const PatientAppointmentScheduler: React.FC<PatientAppointmentSchedulerProps> = ({
  patient,
  onAppointmentCreated,
  onClose,
  isOpen = false
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [showScheduler, setShowScheduler] = useState(isOpen);
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
  const [selectedSchedule, setSelectedSchedule] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [patientNote, setPatientNote] = useState('');
  const [formattedDoctors, setFormattedDoctors] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [appointmentReason, setAppointmentReason] = useState('');
  
  // Tambahan untuk dialog konfirmasi
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [appointmentDetails, setAppointmentDetails] = useState<any>(null);

  // Mengambil data dokter dan jadwal
  useEffect(() => {
    if (showScheduler && currentStep === 1) {
      loadDoctorSchedules();
    }
  }, [showScheduler, currentStep]);

  // Memuat data dokter dan jadwal
  const loadDoctorSchedules = async () => {
    setIsLoading(true);
    try {
      const result = await getFormattedDoctorSchedules();
      if (result.success) {
        setFormattedDoctors(result.data);
      } else {
        toast({
          title: "Gagal memuat jadwal",
          description: "Terjadi kesalahan saat memuat jadwal dokter.",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error loading doctor schedules:', error);
      toast({
        title: "Gagal memuat jadwal",
        description: "Terjadi kesalahan saat memuat jadwal dokter.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Reset state ketika dialog dibuka/ditutup
  useEffect(() => {
    if (isOpen) {
      setShowScheduler(true);
    } else {
      setShowScheduler(false);
    }
  }, [isOpen]);

  // Handle saat jadwal dipilih
  const handleScheduleSelect = (doctorId: string, scheduleId: string, date: Date) => {
    const doctor = formattedDoctors.find(d => d.id === doctorId);
    const schedule = doctor?.schedules.find((s: any) => s.id === scheduleId);
    
    if (doctor && schedule) {
      setSelectedDoctor(doctor);
      setSelectedSchedule(schedule);
      setSelectedDate(date);
      setCurrentStep(2);
    } else {
      toast({
        title: "Jadwal tidak ditemukan",
        description: "Jadwal yang dipilih tidak valid.",
        variant: "destructive"
      });
    }
  };

  // Handle saat form jadwal disubmit
  const handleSubmitAppointment = async () => {
    if (!selectedDoctor || !selectedSchedule || !selectedDate) {
      toast({
        title: "Data tidak lengkap",
        description: "Silakan pilih jadwal dokter dan tanggal kunjungan.",
        variant: "destructive"
      });
      return;
    }

    if (!appointmentReason.trim()) {
      toast({
        title: "Alasan kunjungan diperlukan",
        description: "Silakan masukkan alasan kunjungan.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Format data janji temu
      const appointmentData = {
        patientId: patient.id,
        patientName: patient.name,
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        scheduleId: selectedSchedule.id,
        date: format(selectedDate, 'yyyy-MM-dd'),
        time: selectedSchedule.startTime,
        reason: appointmentReason,
        notes: patientNote,
        status: 'scheduled',
        createdAt: new Date().toISOString()
      };
      
      // Dalam implementasi nyata, kirim ke API:
      // const response = await axios.post('/api/klinik/appointments', appointmentData);
      
      // Simpan detail untuk konfirmasi
      setAppointmentDetails(appointmentData);
      setShowConfirmation(true);
      
      // Callback jika diperlukan
      if (onAppointmentCreated) {
        onAppointmentCreated(appointmentData);
      }
    } catch (error) {
      console.error('Error creating appointment:', error);
      toast({
        title: "Gagal membuat janji temu",
        description: "Terjadi kesalahan saat membuat janji temu.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseScheduler = () => {
    setShowScheduler(false);
    setCurrentStep(1);
    setSelectedDoctor(null);
    setSelectedSchedule(null);
    setSelectedDate(undefined);
    setPatientNote('');
    setAppointmentReason('');
    
    if (onClose) {
      onClose();
    }
  };

  const handleCloseConfirmation = () => {
    setShowConfirmation(false);
    handleCloseScheduler();
  };

  return (
    <>
      {/* Tombol untuk membuka scheduler jika standalone */}
      {!isOpen && (
        <Button 
          className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
          onClick={() => setShowScheduler(true)}
        >
          <FaCalendarAlt className="mr-2" />
          Jadwalkan Kontrol
        </Button>
      )}
      
      {/* Dialog scheduler */}
      <Dialog open={showScheduler} onOpenChange={setShowScheduler}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" onEscapeKeyDown={handleCloseScheduler}>
          <DialogHeader>
            <DialogTitle>Jadwalkan Kontrol untuk Pasien</DialogTitle>
            <DialogDescription>
              Pasien: {patient.name} ({patient.gender}, {patient.age || '?'} Tahun) • No. RM: {patient.mrNumber}
            </DialogDescription>
          </DialogHeader>
          
          {currentStep === 1 ? (
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 rounded-md flex items-start space-x-3">
                <FaClipboardList className="text-blue-500 mt-1 flex-shrink-0" />
                <div>
                  <h4 className="text-blue-700 font-medium">Petunjuk</h4>
                  <p className="text-sm text-blue-600">Pilih jadwal dokter yang tersedia, lalu tentukan tanggal untuk janji temu pasien.</p>
                </div>
              </div>
              
              {isLoading ? (
                <div className="flex justify-center items-center min-h-[300px]">
                  <div className="flex flex-col items-center">
                    <FaSpinner className="text-red-500 animate-spin text-2xl" />
                    <p className="mt-4 text-gray-600">Memuat jadwal dokter...</p>
                  </div>
                </div>
              ) : (
                <DoctorScheduleClinic 
                  patientId={patient.id} 
                  onScheduleSelect={handleScheduleSelect}
                />
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="border-red-100">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Detail Jadwal Terpilih</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <FaUserMd className="text-red-500 mr-2" />
                        <h3 className="font-medium">{selectedDoctor?.name}</h3>
                      </div>
                      <p className="text-sm text-gray-600 ml-6">{selectedDoctor?.specialty}</p>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <FaClock className="text-red-500 mr-2" />
                        <span className="text-sm">{selectedSchedule?.startTime} - {selectedSchedule?.endTime}</span>
                      </div>
                      <div className="flex items-center">
                        <FaCalendarAlt className="text-red-500 mr-2" />
                        <span className="text-sm">{selectedSchedule?.dayName}</span>
                      </div>
                      <div className="flex items-center">
                        <FaMapMarkerAlt className="text-red-500 mr-2" />
                        <span className="text-sm">{selectedSchedule?.location}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="border-red-100">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Pilih Tanggal</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal border-red-100",
                            !selectedDate && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {selectedDate ? (
                            format(selectedDate, "EEEE, dd MMMM yyyy", { locale: id })
                          ) : (
                            <span>Pilih tanggal</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={setSelectedDate}
                          disabled={(date) => {
                            const day = date.getDay();
                            const scheduleDay = selectedSchedule?.day;
                            // Hanya aktifkan hari yang sesuai dengan jadwal dokter
                            return day !== scheduleDay || date < new Date();
                          }}
                          locale={id}
                          className="border rounded"
                        />
                      </PopoverContent>
                    </Popover>
                    
                    {selectedDate && (
                      <div className="mt-4 p-2 bg-green-50 rounded-md text-center">
                        <p className="text-green-700 text-sm">
                          <FaCheck className="inline-block mr-1" /> Tanggal tersedia
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reason">Alasan Kunjungan <span className="text-red-500">*</span></Label>
                  <Input 
                    id="reason" 
                    className="border-red-100"
                    placeholder="Cth: Kontrol rutin, Keluhan baru, Evaluasi pengobatan"
                    value={appointmentReason}
                    onChange={(e) => setAppointmentReason(e.target.value)}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="note">Catatan Tambahan</Label>
                  <Textarea 
                    id="note" 
                    className="border-red-100 min-h-[100px]"
                    placeholder="Tambahkan catatan untuk dokter (opsional)"
                    value={patientNote}
                    onChange={(e) => setPatientNote(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter className="flex justify-between">
            {currentStep === 1 ? (
              <Button variant="outline" onClick={handleCloseScheduler}>
                Batal
              </Button>
            ) : (
              <div className="flex space-x-2">
                <Button variant="outline" onClick={() => setCurrentStep(1)}>
                  Kembali
                </Button>
                <Button
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                  onClick={handleSubmitAppointment}
                  disabled={!selectedDate || !appointmentReason.trim() || isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <FaSpinner className="mr-2 animate-spin" />
                      Memproses...
                    </>
                  ) : (
                    <>
                      <FaCheck className="mr-2" />
                      Buat Janji Temu
                    </>
                  )}
                </Button>
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Dialog konfirmasi */}
      <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Janji Temu Berhasil Dibuat</DialogTitle>
            <DialogDescription>
              Janji temu berhasil dijadwalkan dengan detail berikut:
            </DialogDescription>
          </DialogHeader>
          
          {appointmentDetails && (
            <div className="space-y-4 py-4">
              <div className="p-4 bg-green-50 rounded-md text-center">
                <FaCheck className="text-green-500 text-2xl mx-auto mb-2" />
                <p className="text-green-800 font-medium">Janji temu berhasil dijadwalkan</p>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-500">Pasien:</span>
                  <span className="font-medium">{appointmentDetails.patientName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Dokter:</span>
                  <span className="font-medium">{appointmentDetails.doctorName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Tanggal:</span>
                  <span className="font-medium">
                    {format(parseISO(appointmentDetails.date), 'EEEE, dd MMMM yyyy', { locale: id })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Jam:</span>
                  <span className="font-medium">{appointmentDetails.time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Alasan:</span>
                  <span className="font-medium">{appointmentDetails.reason}</span>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button 
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
              onClick={handleCloseConfirmation}
            >
              Tutup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PatientAppointmentScheduler;
