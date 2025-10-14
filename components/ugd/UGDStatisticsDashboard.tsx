import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  FaChartBar, FaUsers, FaBed, FaAmbulance, FaHeartbeat,
  FaClock, FaExclamationTriangle, FaCheckCircle, FaSync,
  FaDownload, FaCalendarAlt, FaTrendingUp, FaTrendingDown,
  FaStethoscope, FaUserMd, FaChartLine, FaChartPie
} from 'react-icons/fa';

interface StatisticsData {
  daily: {
    totalPatients: number;
    criticalPatients: number;
    urgentPatients: number;
    stablePatients: number;
    dischargedPatients: number;
    admittedPatients: number;
    referredPatients: number;
    averageWaitTime: number;
    averageTreatmentTime: number;
    bedOccupancyRate: number;
    staffUtilization: number;
  };
  realTime: {
    currentPatients: number;
    waitingPatients: number;
    inTreatment: number;
    criticalCases: number;
    urgentCases: number;
    availableBeds: number;
    totalBeds: number;
    onDutyStaff: {
      doctors: number;
      nurses: number;
      paramedics: number;
    };
    availableEquipment: {
      ventilators: number;
      defibrillators: number;
      monitors: number;
    };
    ambulanceStatus: {
      available: number;
      onMission: number;
      maintenance: number;
    };
  };
  trends: {
    patientFlowByHour: Array<{ hour: string; patients: number }>;
    triageLevelDistribution: Array<{ level: number; label: string; count: number; percentage: number }>;
    commonDiagnoses: Array<{ diagnosis: string; count: number; percentage: number }>;
  };
}

const UGDStatisticsDashboard: React.FC = () => {
  const [statistics, setStatistics] = useState<StatisticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('daily');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Fetch statistics data
  const fetchStatistics = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch different types of statistics
      const [summaryRes, realtimeRes, trendsRes] = await Promise.all([
        fetch(`/api/ugd/statistics?period=${selectedPeriod}`),
        fetch('/api/ugd/statistics?type=realtime'),
        fetch('/api/ugd/statistics?type=trends')
      ]);

      if (!summaryRes.ok || !realtimeRes.ok || !trendsRes.ok) {
        throw new Error('Failed to fetch statistics');
      }

      const [summaryData, realtimeData, trendsData] = await Promise.all([
        summaryRes.json(),
        realtimeRes.json(),
        trendsRes.json()
      ]);

      setStatistics({
        daily: summaryData.data,
        realTime: realtimeData.data,
        trends: trendsData.data
      });

      setLastUpdate(new Date());
    } catch (err) {
      console.error('Error fetching statistics:', err);
      setError('Gagal memuat data statistik');
      
      // Fallback to mock data
      setStatistics({
        daily: {
          totalPatients: 24,
          criticalPatients: 3,
          urgentPatients: 8,
          stablePatients: 13,
          dischargedPatients: 18,
          admittedPatients: 4,
          referredPatients: 2,
          averageWaitTime: 35,
          averageTreatmentTime: 85,
          bedOccupancyRate: 75,
          staffUtilization: 82
        },
        realTime: {
          currentPatients: 12,
          waitingPatients: 8,
          inTreatment: 4,
          criticalCases: 1,
          urgentCases: 3,
          availableBeds: 3,
          totalBeds: 6,
          onDutyStaff: { doctors: 2, nurses: 4, paramedics: 1 },
          availableEquipment: { ventilators: 1, defibrillators: 2, monitors: 3 },
          ambulanceStatus: { available: 1, onMission: 1, maintenance: 1 }
        },
        trends: {
          patientFlowByHour: [
            { hour: '08:00', patients: 6 },
            { hour: '09:00', patients: 8 },
            { hour: '10:00', patients: 5 },
            { hour: '11:00', patients: 4 },
            { hour: '12:00', patients: 3 }
          ],
          triageLevelDistribution: [
            { level: 1, label: 'Kritis', count: 3, percentage: 12.5 },
            { level: 2, label: 'Mendesak', count: 8, percentage: 33.3 },
            { level: 3, label: 'Urgent', count: 7, percentage: 29.2 },
            { level: 4, label: 'Semi-Urgent', count: 4, percentage: 16.7 },
            { level: 5, label: 'Non-Urgent', count: 2, percentage: 8.3 }
          ],
          commonDiagnoses: [
            { diagnosis: 'Nyeri Dada', count: 5, percentage: 20.8 },
            { diagnosis: 'Demam Tinggi', count: 4, percentage: 16.7 },
            { diagnosis: 'Sesak Napas', count: 3, percentage: 12.5 },
            { diagnosis: 'Trauma', count: 3, percentage: 12.5 },
            { diagnosis: 'Lainnya', count: 7, percentage: 29.2 }
          ]
        }
      });
    } finally {
      setLoading(false);
    }
  };

  // Auto-refresh functionality
  useEffect(() => {
    fetchStatistics();
  }, [selectedPeriod]);

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchStatistics();
      }, 30000); // Refresh every 30 seconds
      
      return () => clearInterval(interval);
    }
  }, [autoRefresh, selectedPeriod]);

  const exportStatistics = () => {
    if (!statistics) return;
    
    const dataStr = JSON.stringify(statistics, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ugd-statistics-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getTriageColor = (level: number) => {
    const colors = ['', 'bg-red-100 text-red-800', 'bg-orange-100 text-orange-800', 
                   'bg-yellow-100 text-yellow-800', 'bg-green-100 text-green-800', 'bg-blue-100 text-blue-800'];
    return colors[level] || 'bg-gray-100 text-gray-800';
  };

  const getTrendIcon = (current: number, previous: number) => {
    if (current > previous) return <FaTrendingUp className="text-green-600" />;
    if (current < previous) return <FaTrendingDown className="text-red-600" />;
    return <FaChartLine className="text-gray-600" />;
  };

  if (loading && !statistics) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <FaSync className="animate-spin text-red-600 text-3xl mx-auto mb-2" />
          <p className="text-gray-600">Memuat statistik UGD...</p>
        </div>
      </div>
    );
  }

  if (!statistics) {
    return (
      <div className="text-center py-8">
        <FaExclamationTriangle className="text-red-600 text-3xl mx-auto mb-2" />
        <p className="text-gray-600">Gagal memuat data statistik</p>
        <Button onClick={fetchStatistics} className="mt-2">
          Coba Lagi
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <Card className="border-red-100 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-red-700">
            <div className="flex items-center">
              <FaChartBar className="mr-2" />
              Dashboard Statistik UGD
              <Badge className="ml-3 bg-green-100 text-green-800">
                <FaSync className={`mr-1 h-3 w-3 ${autoRefresh ? 'animate-spin' : ''}`} />
                Live
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Harian</SelectItem>
                  <SelectItem value="weekly">Mingguan</SelectItem>
                  <SelectItem value="monthly">Bulanan</SelectItem>
                </SelectContent>
              </Select>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={autoRefresh ? "border-green-300 text-green-700" : "border-gray-300"}
              >
                <FaSync className={`mr-1 h-3 w-3 ${autoRefresh ? 'animate-spin' : ''}`} />
                Auto
              </Button>
              <Button variant="outline" size="sm" onClick={exportStatistics}>
                <FaDownload className="mr-1 h-3 w-3" />
                Export
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-gray-500">
            <FaClock className="inline mr-1" />
            Update terakhir: {lastUpdate.toLocaleTimeString('id-ID')}
            {error && (
              <span className="ml-4 text-orange-600">
                <FaExclamationTriangle className="inline mr-1" />
                {error} (menggunakan data fallback)
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Real-time Overview */}
      <Card className="border-red-100 shadow-sm">
        <CardHeader>
          <CardTitle className="text-red-700">
            <FaHeartbeat className="mr-2" />
            Status Real-time UGD
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{statistics.realTime.currentPatients}</div>
              <div className="text-sm text-gray-600">Pasien Saat Ini</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{statistics.realTime.criticalCases}</div>
              <div className="text-sm text-gray-600">Kasus Kritis</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{statistics.realTime.waitingPatients}</div>
              <div className="text-sm text-gray-600">Menunggu</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{statistics.realTime.availableBeds}</div>
              <div className="text-sm text-gray-600">Bed Tersedia</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {statistics.realTime.onDutyStaff.doctors + statistics.realTime.onDutyStaff.nurses}
              </div>
              <div className="text-sm text-gray-600">Staff Bertugas</div>
            </div>
            <div className="text-center p-4 bg-indigo-50 rounded-lg">
              <div className="text-2xl font-bold text-indigo-600">{statistics.realTime.ambulanceStatus.available}</div>
              <div className="text-sm text-gray-600">Ambulans Siap</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Daily Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="border-red-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-red-700 text-lg">
              <FaUsers className="mr-2" />
              Statistik Pasien
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Pasien:</span>
                <span className="font-bold text-lg">{statistics.daily.totalPatients}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Kritis:</span>
                <Badge className="bg-red-100 text-red-800">{statistics.daily.criticalPatients}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Mendesak:</span>
                <Badge className="bg-orange-100 text-orange-800">{statistics.daily.urgentPatients}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Stabil:</span>
                <Badge className="bg-green-100 text-green-800">{statistics.daily.stablePatients}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Pulang:</span>
                <Badge className="bg-blue-100 text-blue-800">{statistics.daily.dischargedPatients}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-red-700 text-lg">
              <FaClock className="mr-2" />
              Waktu Pelayanan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Rata-rata Tunggu:</span>
                <span className="font-bold">{statistics.daily.averageWaitTime} menit</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Rata-rata Perawatan:</span>
                <span className="font-bold">{statistics.daily.averageTreatmentTime} menit</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Okupansi Bed:</span>
                <span className="font-bold">{statistics.daily.bedOccupancyRate}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Utilisasi Staff:</span>
                <span className="font-bold">{statistics.daily.staffUtilization}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-red-700 text-lg">
              <FaBed className="mr-2" />
              Sumber Daya
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-gray-600">Tempat Tidur:</span>
                  <span className="font-bold">{statistics.realTime.availableBeds}/{statistics.realTime.totalBeds}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-red-600 h-2 rounded-full" 
                    style={{ width: `${(statistics.realTime.totalBeds - statistics.realTime.availableBeds) / statistics.realTime.totalBeds * 100}%` }}
                  ></div>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Dokter:</span>
                <span className="font-bold">{statistics.realTime.onDutyStaff.doctors}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Perawat:</span>
                <span className="font-bold">{statistics.realTime.onDutyStaff.nurses}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Paramedis:</span>
                <span className="font-bold">{statistics.realTime.onDutyStaff.paramedics}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Triage Distribution */}
      <Card className="border-red-100 shadow-sm">
        <CardHeader>
          <CardTitle className="text-red-700">
            <FaChartPie className="mr-2" />
            Distribusi Level Triage
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {statistics.trends.triageLevelDistribution.map((item) => (
              <div key={item.level} className="text-center">
                <div className={`p-4 rounded-lg ${getTriageColor(item.level)}`}>
                  <div className="text-2xl font-bold">{item.count}</div>
                  <div className="text-sm font-medium">{item.label}</div>
                  <div className="text-xs">{item.percentage}%</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Common Diagnoses */}
      <Card className="border-red-100 shadow-sm">
        <CardHeader>
          <CardTitle className="text-red-700">
            <FaStethoscope className="mr-2" />
            Diagnosis Tersering
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {statistics.trends.commonDiagnoses.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-red-100 text-red-600 rounded-full flex items-center justify-center text-sm font-bold mr-3">
                    {index + 1}
                  </div>
                  <span className="font-medium">{item.diagnosis}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">{item.count} kasus</span>
                  <Badge variant="outline">{item.percentage}%</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Patient Flow Chart */}
      <Card className="border-red-100 shadow-sm">
        <CardHeader>
          <CardTitle className="text-red-700">
            <FaChartLine className="mr-2" />
            Alur Pasien per Jam
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-end justify-between space-x-2">
            {statistics.trends.patientFlowByHour.map((item, index) => (
              <div key={index} className="flex flex-col items-center flex-1">
                <div 
                  className="bg-red-500 w-full rounded-t"
                  style={{ height: `${(item.patients / Math.max(...statistics.trends.patientFlowByHour.map(h => h.patients))) * 200}px` }}
                ></div>
                <div className="text-xs text-gray-600 mt-2">{item.hour}</div>
                <div className="text-sm font-bold text-red-600">{item.patients}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UGDStatisticsDashboard;
