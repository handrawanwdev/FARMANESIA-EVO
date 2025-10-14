import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Clock, Users, Activity, UserPlus, Search, FileText, Download, Upload, Send, Bed, ArrowRight, CheckCircle } from 'lucide-react';
import UGDPatientRegistrationIntegrated from '@/components/ugd/UGDPatientRegistrationIntegrated';
import UGDTriageSystem from '@/components/ugd/UGDTriageSystem';
import UGDPatientQueue from '@/components/ugd/UGDPatientQueue';
import UGDTreatmentProtocols from '@/components/ugd/UGDTreatmentProtocols';
import UGDResourceManagement from '@/components/ugd/UGDResourceManagement';
import UGDStatisticsDashboard from '@/components/ugd/UGDStatisticsDashboard';
import KlinikLayout from '@/components/clinic/layout/KlinikLayout';

const UGDDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data untuk statistik
  const stats = {
    critical: 3,
    urgent: 8,
    stable: 13,
    total: 24,
    waitingTime: 15,
    bedsAvailable: 6
  };

  const recentPatients = [
    { id: 1, name: 'Ahmad Santoso', triage: 'critical', time: '14:30', complaint: 'Nyeri dada akut' },
    { id: 2, name: 'Siti Nurhaliza', triage: 'urgent', time: '14:45', complaint: 'Sesak napas' },
    { id: 3, name: 'Budi Prasetyo', triage: 'stable', time: '15:00', complaint: 'Demam tinggi' }
  ];

  const getTriageColor = (triage: string) => {
    switch (triage) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'urgent': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'stable': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <KlinikLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <div className="bg-red-100 p-3 rounded-full mr-4">
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Unit Gawat Darurat (UGD)</h1>
              <p className="text-gray-600">Sistem manajemen darurat terintegrasi</p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-11">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="emergency">Kedatangan Darurat</TabsTrigger>
            <TabsTrigger value="referral">Rujukan</TabsTrigger>
            <TabsTrigger value="transfer">Transfer Rawat Inap</TabsTrigger>
            <TabsTrigger value="outpatient">Rawat Jalan</TabsTrigger>
            <TabsTrigger value="registration">Registrasi</TabsTrigger>
            <TabsTrigger value="triage">Triage</TabsTrigger>
            <TabsTrigger value="queue">Antrian</TabsTrigger>
            <TabsTrigger value="protocols">Protokol</TabsTrigger>
            <TabsTrigger value="resources">Sumber Daya</TabsTrigger>
            <TabsTrigger value="statistics">Statistik</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <Card className="border-red-200 bg-red-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-red-600">Kritis</p>
                      <p className="text-2xl font-bold text-red-700">{stats.critical}</p>
                    </div>
                    <AlertTriangle className="w-8 h-8 text-red-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-orange-200 bg-orange-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-orange-600">Urgent</p>
                      <p className="text-2xl font-bold text-orange-700">{stats.urgent}</p>
                    </div>
                    <Clock className="w-8 h-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-green-200 bg-green-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-600">Stabil</p>
                      <p className="text-2xl font-bold text-green-700">{stats.stable}</p>
                    </div>
                    <Users className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-600">Total</p>
                      <p className="text-2xl font-bold text-blue-700">{stats.total}</p>
                    </div>
                    <Activity className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-purple-200 bg-purple-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-purple-600">Waktu Tunggu</p>
                      <p className="text-2xl font-bold text-purple-700">{stats.waitingTime}m</p>
                    </div>
                    <Clock className="w-8 h-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-indigo-200 bg-indigo-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-indigo-600">Bed Tersedia</p>
                      <p className="text-2xl font-bold text-indigo-700">{stats.bedsAvailable}</p>
                    </div>
                    <Users className="w-8 h-8 text-indigo-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Patients */}
            <Card>
              <CardHeader>
                <CardTitle>Pasien Terbaru</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentPatients.map((patient) => (
                    <div key={patient.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div>
                          <p className="font-medium">{patient.name}</p>
                          <p className="text-sm text-gray-600">{patient.complaint}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Badge className={getTriageColor(patient.triage)}>
                          {patient.triage.toUpperCase()}
                        </Badge>
                        <span className="text-sm text-gray-500">{patient.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Emergency Arrival Tab */}
          <TabsContent value="emergency" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Quick Emergency Registration */}
              <Card className="border-red-200 bg-red-50">
                <CardHeader>
                  <CardTitle className="text-red-700 flex items-center">
                    <AlertTriangle className="w-5 h-5 mr-2" />
                    Registrasi Cepat Pasien Darurat
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nama Pasien</label>
                      <input type="text" className="w-full p-2 border rounded-md" placeholder="Nama lengkap" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Umur</label>
                      <input type="number" className="w-full p-2 border rounded-md" placeholder="Tahun" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Keluhan Utama</label>
                    <textarea className="w-full p-2 border rounded-md" rows={2} placeholder="Keluhan utama pasien"></textarea>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Cara Datang</label>
                      <select className="w-full p-2 border rounded-md">
                        <option>Ambulans</option>
                        <option>Kendaraan Pribadi</option>
                        <option>Jalan Kaki</option>
                        <option>Rujukan</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tingkat Kesadaran</label>
                      <select className="w-full p-2 border rounded-md">
                        <option>Sadar Penuh</option>
                        <option>Somnolen</option>
                        <option>Stupor</option>
                        <option>Koma</option>
                      </select>
                    </div>
                  </div>
                  <Button className="w-full bg-red-600 hover:bg-red-700">
                    Daftar & Lanjut ke Triage
                  </Button>
                </CardContent>
              </Card>

              {/* Quick Triage Assessment */}
              <Card className="border-orange-200 bg-orange-50">
                <CardHeader>
                  <CardTitle className="text-orange-700 flex items-center">
                    <Clock className="w-5 h-5 mr-2" />
                    Penilaian Triage Cepat
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tekanan Darah</label>
                      <input type="text" className="w-full p-2 border rounded-md" placeholder="120/80" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nadi</label>
                      <input type="number" className="w-full p-2 border rounded-md" placeholder="80" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Suhu</label>
                      <input type="number" step="0.1" className="w-full p-2 border rounded-md" placeholder="36.5" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Respirasi</label>
                      <input type="number" className="w-full p-2 border rounded-md" placeholder="20" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">SpO2</label>
                      <input type="number" className="w-full p-2 border rounded-md" placeholder="98" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Skala Nyeri (1-10)</label>
                    <input type="range" min="1" max="10" className="w-full" />
                  </div>
                  <div className="p-3 bg-white rounded-md border">
                    <h4 className="font-medium text-gray-800 mb-2">Prioritas Triage:</h4>
                    <div className="flex space-x-2">
                      <Badge className="bg-red-100 text-red-800">KRITIS - Resusitasi</Badge>
                    </div>
                  </div>
                  <Button className="w-full bg-orange-600 hover:bg-orange-700">
                    Simpan Triage & Lanjut
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Emergency Action Buttons */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button className="h-20 bg-red-600 hover:bg-red-700 flex flex-col items-center justify-center">
                <AlertTriangle className="w-6 h-6 mb-1" />
                <span className="text-sm">Kode Biru</span>
              </Button>
              <Button className="h-20 bg-yellow-600 hover:bg-yellow-700 flex flex-col items-center justify-center">
                <Activity className="w-6 h-6 mb-1" />
                <span className="text-sm">Kode Kuning</span>
              </Button>
              <Button className="h-20 bg-green-600 hover:bg-green-700 flex flex-col items-center justify-center">
                <Users className="w-6 h-6 mb-1" />
                <span className="text-sm">Panggil Tim</span>
              </Button>
              <Button className="h-20 bg-purple-600 hover:bg-purple-700 flex flex-col items-center justify-center">
                <Clock className="w-6 h-6 mb-1" />
                <span className="text-sm">Rujuk Segera</span>
              </Button>
            </div>

            {/* Current Emergency Cases */}
            <Card>
              <CardHeader>
                <CardTitle>Kasus Darurat Aktif</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Badge className="bg-red-100 text-red-800">KRITIS</Badge>
                      <div>
                        <p className="font-medium">Ahmad Santoso (45th)</p>
                        <p className="text-sm text-gray-600">Nyeri dada akut - Ruang Resusitasi</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">14:30</p>
                      <p className="text-xs text-gray-500">5 menit lalu</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Badge className="bg-orange-100 text-orange-800">URGENT</Badge>
                      <div>
                        <p className="font-medium">Siti Nurhaliza (32th)</p>
                        <p className="text-sm text-gray-600">Sesak napas - Bed 3</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">14:45</p>
                      <p className="text-xs text-gray-500">Sedang ditangani</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Referral Tab */}
          <TabsContent value="referral" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Incoming Referrals */}
              <Card className="border-blue-200 bg-blue-50">
                <CardHeader>
                  <CardTitle className="text-blue-700 flex items-center">
                    <Upload className="w-5 h-5 mr-2" />
                    Rujukan Masuk
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Asal Rujukan</label>
                    <input type="text" className="w-full p-2 border rounded-md" placeholder="Nama faskes perujuk" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Rujukan</label>
                      <input type="text" className="w-full p-2 border rounded-md" placeholder="No. rujukan" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Rujukan</label>
                      <input type="date" className="w-full p-2 border rounded-md" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Dokter Perujuk</label>
                    <input type="text" className="w-full p-2 border rounded-md" placeholder="Nama dokter" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis Awal</label>
                    <textarea className="w-full p-2 border rounded-md" rows={2} placeholder="Diagnosis dari faskes perujuk"></textarea>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Alasan Rujukan</label>
                    <textarea className="w-full p-2 border rounded-md" rows={2} placeholder="Indikasi rujukan"></textarea>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Upload Surat Rujukan</label>
                    <input type="file" className="w-full p-2 border rounded-md" accept=".pdf,.jpg,.png" />
                  </div>
                  <Button className="w-full bg-blue-600 hover:bg-blue-700">
                    <FileText className="w-4 h-4 mr-2" />
                    Simpan Dokumentasi Rujukan
                  </Button>
                </CardContent>
              </Card>

              {/* Outgoing Referrals */}
              <Card className="border-green-200 bg-green-50">
                <CardHeader>
                  <CardTitle className="text-green-700 flex items-center">
                    <Send className="w-5 h-5 mr-2" />
                    Buat Rujukan Keluar
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tujuan Rujukan</label>
                    <select className="w-full p-2 border rounded-md">
                      <option>RS Rujukan Tingkat Lanjut</option>
                      <option>RS Spesialis Jantung</option>
                      <option>RS Spesialis Bedah</option>
                      <option>RS Spesialis Anak</option>
                      <option>Lainnya</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nama Pasien</label>
                      <input type="text" className="w-full p-2 border rounded-md" placeholder="Nama lengkap" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">No. RM</label>
                      <input type="text" className="w-full p-2 border rounded-md" placeholder="Medical record" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis UGD</label>
                    <textarea className="w-full p-2 border rounded-md" rows={2} placeholder="Diagnosis dari UGD"></textarea>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tindakan yang Telah Dilakukan</label>
                    <textarea className="w-full p-2 border rounded-md" rows={2} placeholder="Riwayat tindakan di UGD"></textarea>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Alasan Rujukan</label>
                    <select className="w-full p-2 border rounded-md">
                      <option>Keterbatasan Sarana/Prasarana</option>
                      <option>Keterbatasan SDM Spesialis</option>
                      <option>Kasus Kompleks</option>
                      <option>Permintaan Keluarga</option>
                      <option>Lainnya</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kondisi Saat Rujukan</label>
                    <select className="w-full p-2 border rounded-md">
                      <option>Stabil</option>
                      <option>Tidak Stabil - Perlu Pendampingan</option>
                      <option>Kritis - Perlu Ambulans</option>
                    </select>
                  </div>
                  <Button className="w-full bg-green-600 hover:bg-green-700">
                    <Download className="w-4 h-4 mr-2" />
                    Generate Surat Rujukan
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Referral History */}
            <Card>
              <CardHeader>
                <CardTitle>Riwayat Rujukan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Incoming Referral History */}
                  <div>
                    <h4 className="font-medium text-gray-800 mb-3">Rujukan Masuk Hari Ini</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Badge className="bg-blue-100 text-blue-800">MASUK</Badge>
                          <div>
                            <p className="font-medium">Ahmad Santoso</p>
                            <p className="text-sm text-gray-600">Dari: Puskesmas Kedoya - Dr. Budi</p>
                            <p className="text-xs text-gray-500">Diagnosis: Suspect MI</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">14:30</p>
                          <Button size="sm" variant="outline">
                            <FileText className="w-3 h-3 mr-1" />
                            Lihat
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Badge className="bg-blue-100 text-blue-800">MASUK</Badge>
                          <div>
                            <p className="font-medium">Siti Nurhaliza</p>
                            <p className="text-sm text-gray-600">Dari: RS Swasta ABC - Dr. Ani</p>
                            <p className="text-xs text-gray-500">Diagnosis: Trauma Kepala</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">13:15</p>
                          <Button size="sm" variant="outline">
                            <FileText className="w-3 h-3 mr-1" />
                            Lihat
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Outgoing Referral History */}
                  <div>
                    <h4 className="font-medium text-gray-800 mb-3">Rujukan Keluar Hari Ini</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Badge className="bg-green-100 text-green-800">KELUAR</Badge>
                          <div>
                            <p className="font-medium">Budi Prasetyo</p>
                            <p className="text-sm text-gray-600">Ke: RSUP Fatmawati - Bedah Saraf</p>
                            <p className="text-xs text-gray-500">Alasan: Keterbatasan SDM Spesialis</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">12:45</p>
                          <Button size="sm" variant="outline">
                            <Download className="w-3 h-3 mr-1" />
                            Print
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Referral Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-600">Rujukan Masuk</p>
                      <p className="text-2xl font-bold text-blue-700">12</p>
                    </div>
                    <Upload className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-green-200 bg-green-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-600">Rujukan Keluar</p>
                      <p className="text-2xl font-bold text-green-700">8</p>
                    </div>
                    <Send className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-yellow-200 bg-yellow-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-yellow-600">Pending</p>
                      <p className="text-2xl font-bold text-yellow-700">3</p>
                    </div>
                    <Clock className="w-8 h-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-purple-200 bg-purple-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-purple-600">Total Bulan Ini</p>
                      <p className="text-2xl font-bold text-purple-700">156</p>
                    </div>
                    <FileText className="w-8 h-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Transfer to Inpatient Tab */}
          <TabsContent value="transfer" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Transfer Request Form */}
              <Card className="border-purple-200 bg-purple-50">
                <CardHeader>
                  <CardTitle className="text-purple-700 flex items-center">
                    <Bed className="w-5 h-5 mr-2" />
                    Request Transfer ke Rawat Inap
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nama Pasien</label>
                      <input type="text" className="w-full p-2 border rounded-md" placeholder="Nama lengkap" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">No. RM</label>
                      <input type="text" className="w-full p-2 border rounded-md" placeholder="Medical record" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis UGD</label>
                    <textarea className="w-full p-2 border rounded-md" rows={2} placeholder="Diagnosis saat ini"></textarea>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bangsal Tujuan</label>
                    <select className="w-full p-2 border rounded-md">
                      <option>Bangsal Penyakit Dalam</option>
                      <option>Bangsal Bedah</option>
                      <option>Bangsal Anak</option>
                      <option>Bangsal Kebidanan</option>
                      <option>ICU</option>
                      <option>ICCU</option>
                      <option>NICU</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kelas Perawatan</label>
                    <select className="w-full p-2 border rounded-md">
                      <option>Kelas III (BPJS)</option>
                      <option>Kelas II</option>
                      <option>Kelas I</option>
                      <option>VIP</option>
                      <option>VVIP</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Alasan Transfer</label>
                    <textarea className="w-full p-2 border rounded-md" rows={2} placeholder="Indikasi rawat inap"></textarea>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kondisi Pasien</label>
                    <select className="w-full p-2 border rounded-md">
                      <option>Stabil</option>
                      <option>Perlu Monitoring Ketat</option>
                      <option>Kritis</option>
                    </select>
                  </div>
                  <Button className="w-full bg-purple-600 hover:bg-purple-700">
                    <ArrowRight className="w-4 h-4 mr-2" />
                    Submit Transfer Request
                  </Button>
                </CardContent>
              </Card>

              {/* Bed Availability */}
              <Card className="border-blue-200 bg-blue-50">
                <CardHeader>
                  <CardTitle className="text-blue-700 flex items-center">
                    <Bed className="w-5 h-5 mr-2" />
                    Ketersediaan Bed Rawat Inap
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-white border rounded-lg">
                      <div>
                        <p className="font-medium">Bangsal Penyakit Dalam</p>
                        <p className="text-sm text-gray-600">Kapasitas: 30 bed</p>
                      </div>
                      <div className="text-right">
                        <Badge className="bg-green-100 text-green-800">8 Tersedia</Badge>
                        <p className="text-xs text-gray-500 mt-1">22 Terisi</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-white border rounded-lg">
                      <div>
                        <p className="font-medium">Bangsal Bedah</p>
                        <p className="text-sm text-gray-600">Kapasitas: 25 bed</p>
                      </div>
                      <div className="text-right">
                        <Badge className="bg-yellow-100 text-yellow-800">3 Tersedia</Badge>
                        <p className="text-xs text-gray-500 mt-1">22 Terisi</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-white border rounded-lg">
                      <div>
                        <p className="font-medium">Bangsal Anak</p>
                        <p className="text-sm text-gray-600">Kapasitas: 20 bed</p>
                      </div>
                      <div className="text-right">
                        <Badge className="bg-green-100 text-green-800">5 Tersedia</Badge>
                        <p className="text-xs text-gray-500 mt-1">15 Terisi</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-white border rounded-lg">
                      <div>
                        <p className="font-medium">ICU</p>
                        <p className="text-sm text-gray-600">Kapasitas: 12 bed</p>
                      </div>
                      <div className="text-right">
                        <Badge className="bg-red-100 text-red-800">1 Tersedia</Badge>
                        <p className="text-xs text-gray-500 mt-1">11 Terisi</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-white border rounded-lg">
                      <div>
                        <p className="font-medium">ICCU</p>
                        <p className="text-sm text-gray-600">Kapasitas: 8 bed</p>
                      </div>
                      <div className="text-right">
                        <Badge className="bg-red-100 text-red-800">0 Tersedia</Badge>
                        <p className="text-xs text-gray-500 mt-1">8 Terisi</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-3 bg-white rounded-md border">
                    <h4 className="font-medium text-gray-800 mb-2">Informasi Bed</h4>
                    <p className="text-sm text-gray-600">
                      Update terakhir: 15:30 | Refresh otomatis setiap 15 menit
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Transfer History & Pending */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Pending Transfers */}
              <Card>
                <CardHeader>
                  <CardTitle>Transfer Pending Approval</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Badge className="bg-yellow-100 text-yellow-800">PENDING</Badge>
                        <div>
                          <p className="font-medium">Ahmad Santoso</p>
                          <p className="text-sm text-gray-600">Ke: Bangsal Penyakit Dalam</p>
                          <p className="text-xs text-gray-500">Diagnosis: Pneumonia</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">14:45</p>
                        <div className="flex space-x-1 mt-1">
                          <Button size="sm" className="bg-green-600 hover:bg-green-700">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Approve
                          </Button>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Badge className="bg-yellow-100 text-yellow-800">PENDING</Badge>
                        <div>
                          <p className="font-medium">Siti Nurhaliza</p>
                          <p className="text-sm text-gray-600">Ke: ICU</p>
                          <p className="text-xs text-gray-500">Diagnosis: Respiratory Failure</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">13:20</p>
                        <div className="flex space-x-1 mt-1">
                          <Button size="sm" className="bg-green-600 hover:bg-green-700">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Approve
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Completed Transfers */}
              <Card>
                <CardHeader>
                  <CardTitle>Transfer Selesai Hari Ini</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Badge className="bg-green-100 text-green-800">SELESAI</Badge>
                        <div>
                          <p className="font-medium">Budi Prasetyo</p>
                          <p className="text-sm text-gray-600">Ke: Bangsal Bedah - Bed 15</p>
                          <p className="text-xs text-gray-500">Transfer: 12:30</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">✓ Berhasil</p>
                        <Button size="sm" variant="outline">
                          <FileText className="w-3 h-3 mr-1" />
                          Handover
                        </Button>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Badge className="bg-green-100 text-green-800">SELESAI</Badge>
                        <div>
                          <p className="font-medium">Dewi Sartika</p>
                          <p className="text-sm text-gray-600">Ke: Bangsal Anak - Bed 8</p>
                          <p className="text-xs text-gray-500">Transfer: 11:15</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">✓ Berhasil</p>
                        <Button size="sm" variant="outline">
                          <FileText className="w-3 h-3 mr-1" />
                          Handover
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Transfer Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="border-purple-200 bg-purple-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-purple-600">Transfer Hari Ini</p>
                      <p className="text-2xl font-bold text-purple-700">15</p>
                    </div>
                    <ArrowRight className="w-8 h-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-yellow-200 bg-yellow-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-yellow-600">Pending Approval</p>
                      <p className="text-2xl font-bold text-yellow-700">2</p>
                    </div>
                    <Clock className="w-8 h-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-green-200 bg-green-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-600">Berhasil</p>
                      <p className="text-2xl font-bold text-green-700">13</p>
                    </div>
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-600">Bed Tersedia</p>
                      <p className="text-2xl font-bold text-blue-700">17</p>
                    </div>
                    <Bed className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Outpatient Tab */}
          <TabsContent value="outpatient" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Manajemen Rawat Jalan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Pendaftaran Rawat Jalan */}
                  <Card className="border-blue-200 bg-blue-50">
                    <CardContent className="p-4">
                      <div className="flex items-center mb-3">
                        <UserPlus className="w-6 h-6 text-blue-600 mr-2" />
                        <h3 className="font-medium text-blue-800">Pendaftaran Pasien</h3>
                      </div>
                      <p className="text-sm text-blue-700 mb-4">
                        Daftarkan pasien untuk konsultasi rawat jalan
                      </p>
                      <Button className="w-full bg-blue-600 hover:bg-blue-700">
                        <UserPlus className="w-4 h-4 mr-2" />
                        Daftar Pasien Baru
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Jadwal Dokter */}
                  <Card className="border-green-200 bg-green-50">
                    <CardContent className="p-4">
                      <div className="flex items-center mb-3">
                        <Clock className="w-6 h-6 text-green-600 mr-2" />
                        <h3 className="font-medium text-green-800">Jadwal Dokter</h3>
                      </div>
                      <p className="text-sm text-green-700 mb-4">
                        Lihat jadwal praktek dokter hari ini
                      </p>
                      <Button variant="outline" className="w-full border-green-300 text-green-700 hover:bg-green-100">
                        <Clock className="w-4 h-4 mr-2" />
                        Lihat Jadwal
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Antrian Poli */}
                  <Card className="border-orange-200 bg-orange-50">
                    <CardContent className="p-4">
                      <div className="flex items-center mb-3">
                        <Users className="w-6 h-6 text-orange-600 mr-2" />
                        <h3 className="font-medium text-orange-800">Antrian Poli</h3>
                      </div>
                      <p className="text-sm text-orange-700 mb-4">
                        Monitor antrian pasien per poliklinik
                      </p>
                      <Button variant="outline" className="w-full border-orange-300 text-orange-700 hover:bg-orange-100">
                        <Users className="w-4 h-4 mr-2" />
                        Lihat Antrian
                      </Button>
                    </CardContent>
                  </Card>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
                  <Card className="border-purple-200 bg-purple-50">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-purple-600">Pasien Hari Ini</p>
                          <p className="text-2xl font-bold text-purple-700">45</p>
                        </div>
                        <Users className="w-8 h-8 text-purple-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-blue-200 bg-blue-50">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-blue-600">Dokter Aktif</p>
                          <p className="text-2xl font-bold text-blue-700">8</p>
                        </div>
                        <Activity className="w-8 h-8 text-blue-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-green-200 bg-green-50">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-green-600">Selesai Konsultasi</p>
                          <p className="text-2xl font-bold text-green-700">32</p>
                        </div>
                        <CheckCircle className="w-8 h-8 text-green-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-yellow-200 bg-yellow-50">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-yellow-600">Dalam Antrian</p>
                          <p className="text-2xl font-bold text-yellow-700">13</p>
                        </div>
                        <Clock className="w-8 h-8 text-yellow-600" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Recent Outpatient Activities */}
                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle>Aktivitas Rawat Jalan Terbaru</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="bg-green-100 p-2 rounded-full">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          </div>
                          <div>
                            <p className="font-medium">Maria Sari</p>
                            <p className="text-sm text-gray-600">Poli Umum - Dr. Ahmad</p>
                            <p className="text-xs text-gray-500">Konsultasi selesai</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">15:30</p>
                          <Badge className="bg-green-100 text-green-800">Selesai</Badge>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="bg-blue-100 p-2 rounded-full">
                            <Activity className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium">Budi Santoso</p>
                            <p className="text-sm text-gray-600">Poli Jantung - Dr. Sari</p>
                            <p className="text-xs text-gray-500">Sedang konsultasi</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">15:45</p>
                          <Badge className="bg-blue-100 text-blue-800">Aktif</Badge>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="bg-yellow-100 p-2 rounded-full">
                            <Clock className="w-4 h-4 text-yellow-600" />
                          </div>
                          <div>
                            <p className="font-medium">Dewi Lestari</p>
                            <p className="text-sm text-gray-600">Poli Anak - Dr. Maya</p>
                            <p className="text-xs text-gray-500">Menunggu antrian</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">16:00</p>
                          <Badge className="bg-yellow-100 text-yellow-800">Antri</Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Registration Tab */}
          <TabsContent value="registration" className="space-y-6">
            <UGDPatientRegistrationIntegrated />
          </TabsContent>

          {/* Triage Tab */}
          <TabsContent value="triage" className="space-y-6">
            <UGDTriageSystem />
          </TabsContent>

          {/* Queue Tab */}
          <TabsContent value="queue" className="space-y-6">
            <UGDPatientQueue />
          </TabsContent>

          {/* Treatment Protocols Tab */}
          <TabsContent value="protocols" className="space-y-6">
            <UGDTreatmentProtocols />
          </TabsContent>

          {/* Resource Management Tab */}
          <TabsContent value="resources" className="space-y-6">
            <UGDResourceManagement />
          </TabsContent>

          {/* Statistics Tab */}
          <TabsContent value="statistics" className="space-y-6">
            <UGDStatisticsDashboard />
          </TabsContent>
        </Tabs>
      </div>
    </KlinikLayout>
  );
};

export default UGDDashboard;
