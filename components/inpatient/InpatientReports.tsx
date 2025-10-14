import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  FaFileAlt, FaDownload, FaPrint, FaCalendarAlt, 
  FaChartBar, FaUsers, FaBed, FaClock 
} from 'react-icons/fa';

interface InpatientReportsProps {
  onGenerateReport?: (reportType: string, filters: any) => void;
}

const InpatientReports: React.FC<InpatientReportsProps> = ({ onGenerateReport }) => {
  const [selectedReport, setSelectedReport] = useState('');
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });
  const [filters, setFilters] = useState({
    roomType: '',
    department: '',
    doctor: ''
  });

  const reportTypes = [
    {
      id: 'occupancy',
      name: 'Laporan Okupansi Bed',
      description: 'Tingkat okupansi bed per periode',
      icon: <FaBed className="text-blue-500" />
    },
    {
      id: 'admissions',
      name: 'Laporan Admisi & Discharge',
      description: 'Data masuk dan keluar pasien',
      icon: <FaUsers className="text-green-500" />
    },
    {
      id: 'length-of-stay',
      name: 'Laporan Length of Stay',
      description: 'Rata-rata lama rawat inap',
      icon: <FaClock className="text-orange-500" />
    },
    {
      id: 'revenue',
      name: 'Laporan Pendapatan Rawat Inap',
      description: 'Analisis pendapatan per ruangan',
      icon: <FaChartBar className="text-purple-500" />
    },
    {
      id: 'patient-census',
      name: 'Sensus Pasien Harian',
      description: 'Jumlah pasien per hari',
      icon: <FaCalendarAlt className="text-red-500" />
    },
    {
      id: 'discharge-summary',
      name: 'Ringkasan Discharge',
      description: 'Laporan pasien yang pulang',
      icon: <FaFileAlt className="text-gray-500" />
    }
  ];

  const handleGenerateReport = () => {
    if (!selectedReport) return;
    
    const reportData = {
      type: selectedReport,
      dateRange,
      filters,
      generatedAt: new Date().toISOString()
    };
    
    if (onGenerateReport) {
      onGenerateReport(selectedReport, reportData);
    }
  };

  return (
    <div className="space-y-6">
      {/* Report Type Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Pilih Jenis Laporan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reportTypes.map(report => (
              <div
                key={report.id}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedReport === report.id
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedReport(report.id)}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-1">{report.icon}</div>
                  <div>
                    <h3 className="font-medium text-sm">{report.name}</h3>
                    <p className="text-xs text-gray-600 mt-1">{report.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Report Filters */}
      {selectedReport && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Filter Laporan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Date Range */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startDate">Tanggal Mulai</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="endDate">Tanggal Akhir</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                />
              </div>
            </div>

            {/* Additional Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="roomType">Tipe Ruangan</Label>
                <Select value={filters.roomType} onValueChange={(value) => setFilters(prev => ({ ...prev, roomType: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Semua Tipe" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Semua Tipe</SelectItem>
                    <SelectItem value="standard">Standard</SelectItem>
                    <SelectItem value="vip">VIP</SelectItem>
                    <SelectItem value="icu">ICU</SelectItem>
                    <SelectItem value="isolation">Isolasi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="department">Departemen</Label>
                <Select value={filters.department} onValueChange={(value) => setFilters(prev => ({ ...prev, department: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Semua Departemen" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Semua Departemen</SelectItem>
                    <SelectItem value="internal">Penyakit Dalam</SelectItem>
                    <SelectItem value="surgery">Bedah</SelectItem>
                    <SelectItem value="pediatric">Anak</SelectItem>
                    <SelectItem value="obstetric">Obstetri</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="doctor">Dokter</Label>
                <Select value={filters.doctor} onValueChange={(value) => setFilters(prev => ({ ...prev, doctor: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Semua Dokter" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Semua Dokter</SelectItem>
                    <SelectItem value="dr-anisa">dr. Anisa Wijaya, Sp.PD</SelectItem>
                    <SelectItem value="dr-budi">dr. Budi Santoso, Sp.JP</SelectItem>
                    <SelectItem value="dr-citra">dr. Citra Dewi, Sp.A</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Generate Button */}
            <div className="flex gap-2 pt-4">
              <Button 
                className="bg-gradient-to-r from-red-600 to-orange-500"
                onClick={handleGenerateReport}
              >
                <FaFileAlt className="mr-2" size={14} />
                Generate Laporan
              </Button>
              <Button variant="outline">
                <FaDownload className="mr-2" size={14} />
                Export Excel
              </Button>
              <Button variant="outline">
                <FaPrint className="mr-2" size={14} />
                Print
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Reports */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Laporan Cepat</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-auto p-4 flex-col">
              <FaBed className="mb-2 text-blue-500" size={20} />
              <span className="text-sm">Okupansi Hari Ini</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex-col">
              <FaUsers className="mb-2 text-green-500" size={20} />
              <span className="text-sm">Admisi Minggu Ini</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex-col">
              <FaClock className="mb-2 text-orange-500" size={20} />
              <span className="text-sm">LOS Bulan Ini</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex-col">
              <FaChartBar className="mb-2 text-purple-500" size={20} />
              <span className="text-sm">Revenue Bulanan</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Reports */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Laporan Terbaru</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              {
                name: 'Laporan Okupansi Bed - September 2025',
                type: 'occupancy',
                date: '2025-09-12',
                size: '2.3 MB'
              },
              {
                name: 'Sensus Pasien Harian - 11 Sep 2025',
                type: 'patient-census',
                date: '2025-09-11',
                size: '1.1 MB'
              },
              {
                name: 'Laporan Length of Stay - Agustus 2025',
                type: 'length-of-stay',
                date: '2025-09-01',
                size: '1.8 MB'
              }
            ].map((report, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <FaFileAlt className="text-gray-400" />
                  <div>
                    <p className="font-medium text-sm">{report.name}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(report.date).toLocaleDateString('id-ID')} • {report.size}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    <FaDownload size={12} />
                  </Button>
                  <Button size="sm" variant="outline">
                    <FaPrint size={12} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default InpatientReports;
