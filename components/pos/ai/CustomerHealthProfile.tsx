import React, { useState, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription,
  CardFooter 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from '@/components/ui/use-toast';
import axios from 'axios';
import {
  CalendarDays,
  Clock,
  FileText,
  Heart,
  AlertCircle,
  Pill,
  Search,
  Share2,
  ShoppingBag,
  UserCheck
} from 'lucide-react';
import { 
  FaClipboardList, 
  FaHistory, 
  FaHeartbeat, 
  FaFileMedical,
  FaUserMd
} from 'react-icons/fa';

interface CustomerHealthProfileProps {
  customerId?: string;
  customerName?: string;
  isOpen: boolean;
  onClose: () => void;
}

interface HealthRecord {
  id: string;
  date: string;
  type: 'purchase' | 'consultation' | 'prescription';
  description: string;
  items?: Array<{
    name: string;
    quantity: number;
    category: string;
  }>;
  notes?: string;
  consultationWith?: string;
}

interface HealthInsight {
  type: string;
  description: string;
  relevance: 'high' | 'medium' | 'low';
  recommendedAction?: string;
}

const CustomerHealthProfile: React.FC<CustomerHealthProfileProps> = ({
  customerId = '12345',
  customerName = 'Tanpa Nama',
  isOpen,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState('history');
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>([]);
  const [insights, setInsights] = useState<HealthInsight[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Load customer health records
  useEffect(() => {
    if (isOpen && customerId) {
      fetchCustomerHealthData();
    }
  }, [isOpen, customerId]);

  const fetchCustomerHealthData = async () => {
    setIsLoading(true);
    
    try {
      // Try to fetch from real API
      const response = await axios.get(`/api/customers/${customerId}/health-profile`, {
        timeout: 3000
      });
      
      if (response.data) {
        setHealthRecords(response.data.healthRecords || []);
        setInsights(response.data.insights || []);
      }
    } catch (error) {
      console.error('Error fetching customer health data:', error);
      
      // Fallback to mock data
      setHealthRecords(getMockHealthRecords());
      setInsights(getMockInsights());
    } finally {
      setIsLoading(false);
    }
  };

  // Mock data for testing
  const getMockHealthRecords = (): HealthRecord[] => {
    return [
      {
        id: 'hr001',
        date: '2025-05-05',
        type: 'purchase',
        description: 'Pembelian obat rutin',
        items: [
          { name: 'Amlodipin 10mg', quantity: 30, category: 'Obat Hipertensi' },
          { name: 'Vitamin C 1000mg', quantity: 10, category: 'Suplemen' }
        ]
      },
      {
        id: 'hr002',
        date: '2025-04-22',
        type: 'consultation',
        description: 'Konsultasi keluhan nyeri dada',
        consultationWith: 'Dr. Ahmad Wijaya',
        notes: 'Pasien mengeluhkan nyeri dada setelah aktivitas berat. Disarankan untuk melakukan pemeriksaan jantung.'
      },
      {
        id: 'hr003',
        date: '2025-04-15',
        type: 'purchase',
        description: 'Pembelian obat flu',
        items: [
          { name: 'Paracetamol 500mg', quantity: 10, category: 'Analgesik' },
          { name: 'Pseudoephedrine', quantity: 6, category: 'Dekongestan' },
          { name: 'Cetirizine 10mg', quantity: 10, category: 'Antihistamin' }
        ]
      },
      {
        id: 'hr004',
        date: '2025-03-30',
        type: 'prescription',
        description: 'Resep dokter untuk hipertensi',
        items: [
          { name: 'Amlodipin 10mg', quantity: 30, category: 'Obat Hipertensi' },
          { name: 'Candesartan 8mg', quantity: 30, category: 'Obat Hipertensi' }
        ],
        notes: 'Pasien diminta untuk kontrol tekanan darah setiap minggu'
      }
    ];
  };

  const getMockInsights = (): HealthInsight[] => {
    return [
      {
        type: 'Pola Pembelian',
        description: 'Pelanggan rutin membeli obat hipertensi (Amlodipin) setiap bulan',
        relevance: 'high',
        recommendedAction: 'Tawarkan paket langganan obat hipertensi dengan diskon'
      },
      {
        type: 'Kepatuhan Medikasi',
        description: 'Terdeteksi jeda dalam pembelian obat hipertensi selama 10 hari pada bulan Maret',
        relevance: 'medium',
        recommendedAction: 'Ingatkan pentingnya konsumsi obat rutin'
      },
      {
        type: 'Kemungkinan Kondisi',
        description: 'Riwayat pembelian menunjukkan potensi masalah jantung (berdasarkan konsultasi dan jenis obat)',
        relevance: 'high',
        recommendedAction: 'Sarankan pemeriksaan jantung rutin'
      },
      {
        type: 'Interaksi Obat',
        description: 'Beberapa obat yang dibeli memiliki potensi interaksi (Amlodipin dengan suplemen tertentu)',
        relevance: 'medium',
        recommendedAction: 'Berikan edukasi tentang interaksi obat'
      }
    ];
  };

  // Render batch of health records by month
  const renderHealthRecordsByMonth = () => {
    // Group records by month
    const recordsByMonth: Record<string, HealthRecord[]> = {};
    
    healthRecords.forEach(record => {
      const date = new Date(record.date);
      const monthYear = `${date.toLocaleString('id-ID', { month: 'long' })} ${date.getFullYear()}`;
      
      if (!recordsByMonth[monthYear]) {
        recordsByMonth[monthYear] = [];
      }
      
      recordsByMonth[monthYear].push(record);
    });
    
    // Render each month group
    return Object.entries(recordsByMonth).map(([monthYear, records]) => (
      <div key={monthYear} className="space-y-3">
        <h3 className="text-sm font-medium text-gray-700 flex items-center sticky top-0 bg-white py-2">
          <CalendarDays className="h-4 w-4 mr-2 text-red-500" />
          {monthYear}
        </h3>
        
        <div className="space-y-3 pl-6 border-l border-red-100">
          {records.map(record => (
            <div 
              key={record.id}
              className="relative pl-5 pb-3"
            >
              {/* Timeline dot */}
              <div className="absolute left-0 top-0 w-3 h-3 rounded-full bg-gradient-to-r from-red-500 to-orange-400 -ml-[0.5825rem]" />
              
              {/* Record card */}
              <div className="border border-red-100 rounded-md shadow-sm hover:shadow-md transition-shadow">
                <div className="p-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      {record.type === 'purchase' ? (
                        <ShoppingBag className="h-4 w-4 text-orange-500" />
                      ) : record.type === 'consultation' ? (
                        <UserCheck className="h-4 w-4 text-blue-500" />
                      ) : (
                        <FileText className="h-4 w-4 text-green-500" />
                      )}
                      <h4 className="font-medium text-gray-800">{record.description}</h4>
                    </div>
                    <Badge 
                      variant={
                        record.type === 'purchase' 
                          ? 'outline' 
                          : record.type === 'consultation' 
                          ? 'secondary' 
                          : 'default'
                      }
                      className={
                        record.type === 'purchase' 
                          ? 'border-orange-200 text-orange-700 bg-orange-50' 
                          : record.type === 'consultation' 
                          ? 'border-blue-200 text-blue-700 bg-blue-50' 
                          : 'bg-green-100 text-green-800 hover:bg-green-200'
                      }
                    >
                      {record.type === 'purchase' ? 'Pembelian' : record.type === 'consultation' ? 'Konsultasi' : 'Resep'}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center text-xs text-gray-500 mt-1">
                    <Clock className="h-3 w-3 mr-1" />
                    {new Date(record.date).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </div>
                  
                  {record.consultationWith && (
                    <div className="flex items-center text-xs text-gray-500 mt-1">
                      <FaUserMd className="h-3 w-3 mr-1" />
                      {record.consultationWith}
                    </div>
                  )}
                  
                  {record.items && record.items.length > 0 && (
                    <div className="mt-3 space-y-1">
                      <h5 className="text-xs font-medium text-gray-700">Item:</h5>
                      <div className="space-y-1">
                        {record.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center text-xs">
                            <span className="text-gray-700">{item.name}</span>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="border-gray-200 text-gray-700 text-xs">
                                {item.category}
                              </Badge>
                              <span className="text-gray-600">x{item.quantity}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {record.notes && (
                    <div className="mt-2 text-xs text-gray-600 bg-gray-50 p-2 rounded-sm border border-gray-100">
                      {record.notes}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    ));
  };

  // Render health insights
  const renderHealthInsights = () => {
    return (
      <div className="space-y-4">
        {insights.map((insight, idx) => (
          <Card key={idx} className="border-red-100 shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <CardTitle className="text-sm font-medium text-gray-700 flex items-center">
                  {insight.type === 'Pola Pembelian' ? (
                    <ShoppingBag className="h-4 w-4 mr-2 text-red-500" />
                  ) : insight.type === 'Kepatuhan Medikasi' ? (
                    <Clock className="h-4 w-4 mr-2 text-orange-500" />
                  ) : insight.type === 'Kemungkinan Kondisi' ? (
                    <Heart className="h-4 w-4 mr-2 text-red-500" />
                  ) : (
                    <AlertCircle className="h-4 w-4 mr-2 text-orange-500" />
                  )}
                  {insight.type}
                </CardTitle>
                <Badge 
                  className={
                    insight.relevance === 'high' 
                      ? 'bg-red-100 text-red-800 hover:bg-red-200' 
                      : insight.relevance === 'medium' 
                      ? 'bg-orange-100 text-orange-800 hover:bg-orange-200' 
                      : 'bg-green-100 text-green-800 hover:bg-green-200'
                  }
                >
                  {insight.relevance === 'high' ? 'Tinggi' : insight.relevance === 'medium' ? 'Sedang' : 'Rendah'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pb-3 pt-0">
              <p className="text-sm text-gray-700">{insight.description}</p>
              
              {insight.recommendedAction && (
                <div className="mt-2 p-2 bg-red-50 rounded-sm border border-red-100">
                  <p className="text-xs text-gray-700 flex items-start">
                    <Pill className="h-3 w-3 mr-1 text-red-500 mt-0.5 flex-shrink-0" />
                    <span>{insight.recommendedAction}</span>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <Card className="border-red-100 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12 border-2 border-red-100">
                <AvatarFallback className="bg-gradient-to-r from-red-500 to-orange-400 text-white">
                  {customerName.split(' ').map(name => name[0]).join('').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-xl font-bold text-gray-800">{customerName}</CardTitle>
                <CardDescription className="text-sm text-gray-500">ID: {customerId}</CardDescription>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50">
                <Share2 className="h-4 w-4 mr-1" />
                Bagikan
              </Button>
              <Button variant="outline" size="sm" className="text-gray-600 border-gray-200" onClick={onClose}>
                Tutup
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <Tabs defaultValue={activeTab} value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="px-6">
            <TabsList className="grid grid-cols-2 h-9 mb-4 bg-red-50 rounded-lg">
              <TabsTrigger 
                value="history" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-md transition-all text-sm"
              >
                <FaHistory className="h-4 w-4 mr-1.5" />
                Riwayat Kesehatan
              </TabsTrigger>
              <TabsTrigger 
                value="insights" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-md transition-all text-sm"
              >
                <FaHeartbeat className="h-4 w-4 mr-1.5" />
                Wawasan Kesehatan
              </TabsTrigger>
            </TabsList>
          </div>

          <CardContent className="pt-0">
            <TabsContent value="history" className="space-y-6 mt-0">
              {isLoading ? (
                <div className="py-8 flex flex-col items-center justify-center">
                  <div className="h-8 w-8 border-4 border-t-red-500 border-r-red-300 border-b-red-200 border-l-red-400 rounded-full animate-spin" />
                  <p className="mt-4 text-gray-600">Memuat riwayat kesehatan...</p>
                </div>
              ) : healthRecords.length > 0 ? (
                renderHealthRecordsByMonth()
              ) : (
                <div className="py-8 flex flex-col items-center justify-center text-center">
                  <FaFileMedical className="h-12 w-12 text-gray-300" />
                  <h3 className="mt-4 text-gray-700 font-medium">Belum Ada Riwayat Kesehatan</h3>
                  <p className="mt-1 text-gray-500 text-sm max-w-md">
                    Pelanggan ini belum memiliki riwayat pembelian obat, konsultasi, atau resep yang tercatat.
                  </p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="insights" className="mt-0">
              {isLoading ? (
                <div className="py-8 flex flex-col items-center justify-center">
                  <div className="h-8 w-8 border-4 border-t-red-500 border-r-red-300 border-b-red-200 border-l-red-400 rounded-full animate-spin" />
                  <p className="mt-4 text-gray-600">Menganalisis data kesehatan...</p>
                </div>
              ) : insights.length > 0 ? (
                renderHealthInsights()
              ) : (
                <div className="py-8 flex flex-col items-center justify-center text-center">
                  <Heart className="h-12 w-12 text-gray-300" />
                  <h3 className="mt-4 text-gray-700 font-medium">Belum Ada Wawasan Kesehatan</h3>
                  <p className="mt-1 text-gray-500 text-sm max-w-md">
                    Belum cukup data untuk menghasilkan wawasan kesehatan yang berarti. Riwayat kesehatan yang lebih lengkap diperlukan.
                  </p>
                </div>
              )}
            </TabsContent>
          </CardContent>
        </Tabs>

        <CardFooter className="flex justify-between border-t border-gray-100 pt-4">
          <Button 
            variant="outline" 
            size="sm" 
            className="text-red-600 border-red-200 hover:bg-red-50"
            onClick={() => fetchCustomerHealthData()}
          >
            <Search className="h-4 w-4 mr-1" />
            Perbarui Data
          </Button>
          <Button 
            size="sm" 
            className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
          >
            <ShoppingBag className="h-4 w-4 mr-1" />
            Rekomendasi Produk
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default CustomerHealthProfile;
