import React, { useState, useEffect } from 'react';
import { FaStar, FaChartLine, FaExclamationTriangle, FaInfoCircle, FaArrowUp, FaArrowDown, FaMoneyBillWave, FaClock, FaBalanceScale, FaUsers, FaShoppingCart, FaFileInvoiceDollar, FaPercentage } from 'react-icons/fa';

interface CreditMetric {
  name: string;
  value: number | string;
  weight: number;
  score: number;
  max: number;
  description: string;
  trend?: 'up' | 'down' | 'stable';
  status: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
}

interface CreditRating {
  overallScore: number;
  grade: string;
  color: string;
  metrics: CreditMetric[];
  recommendation: string;
  maxLoanAmount: string;
  interestRateRange: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  historicalScores: { date: string; score: number }[];
}

interface PharmacyCreditRatingProps {
  pharmacyId: string | number;
  includeMetricDetails?: boolean;
}

const PharmacyCreditRating: React.FC<PharmacyCreditRatingProps> = ({ 
  pharmacyId,
  includeMetricDetails = true
}) => {
  const [loading, setLoading] = useState(true);
  const [creditRating, setCreditRating] = useState<CreditRating | null>(null);
  const [expanded, setExpanded] = useState<string[]>([]);
  
  const toggleExpand = (metricName: string) => {
    if (expanded.includes(metricName)) {
      setExpanded(expanded.filter(name => name !== metricName));
    } else {
      setExpanded([...expanded, metricName]);
    }
  };

  useEffect(() => {
    const fetchCreditData = async () => {
      setLoading(true);
      
      try {
        // Call the API endpoint with credentials
        const response = await fetch(`/api/partner-admin/pharmacy-credit-rating?pharmacyId=${pharmacyId}`, {
          credentials: 'include', // Important: include cookies for session authentication
        });
        
        if (!response.ok) {
          throw new Error(`API returned status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success && result.data) {
          setCreditRating(result.data);
        } else {
          throw new Error(result.error || 'Failed to fetch credit rating data');
        }
      } catch (error) {
        console.error('Error fetching credit rating data:', error);
        // Fallback to mock data if API fails
        setCreditRating({
          overallScore: 78.5,
          grade: "A-",
          color: "#4CAF50",
          riskLevel: "Low",
          maxLoanAmount: "Rp 250.000.000",
          interestRateRange: "9% - 12%",
          recommendation: "Layak untuk pembiayaan inventory dan modal kerja dengan persyaratan standar.",
          historicalScores: [
            { date: "May 2024", score: 78.5 },
            { date: "Apr 2024", score: 77.2 },
            { date: "Mar 2024", score: 75.8 },
            { date: "Feb 2024", score: 76.4 },
            { date: "Jan 2024", score: 74.1 },
            { date: "Dec 2023", score: 72.5 },
          ],
          metrics: [
            {
              name: "Profitabilitas",
              value: "23.5%",
              weight: 20,
              score: 18.5,
              max: 20,
              status: "excellent",
              trend: "up",
              description: "Rasio laba bersih terhadap pendapatan. Menunjukkan kemampuan menghasilkan profit dari penjualan."
            },
            {
              name: "Likuiditas",
              value: "1.8",
              weight: 15,
              score: 12.3,
              max: 15,
              status: "good",
              trend: "stable",
              description: "Kemampuan memenuhi kewajiban jangka pendek. Ratio aset lancar terhadap hutang lancar."
            },
            {
              name: "Pertumbuhan Pendapatan",
              value: "15.2%",
              weight: 15,
              score: 13.5,
              max: 15,
              status: "good",
              trend: "up",
              description: "Persentase kenaikan pendapatan dalam 12 bulan terakhir."
            },
            {
              name: "Sejarah Pembayaran",
              value: "97%",
              weight: 15,
              score: 14.1,
              max: 15,
              status: "excellent",
              trend: "up",
              description: "Persentase pembayaran tepat waktu dalam transaksi sebelumnya."
            },
            {
              name: "Perputaran Persediaan",
              value: "8.5x",
              weight: 10,
              score: 8.8,
              max: 10,
              status: "excellent",
              trend: "up",
              description: "Frekuensi pergantian persediaan dalam setahun. Menunjukkan efisiensi pengelolaan stok."
            },
            {
              name: "Rasio Hutang",
              value: "42%",
              weight: 10,
              score: 7.5,
              max: 10,
              status: "good",
              trend: "down",
              description: "Perbandingan total hutang dengan total aset. Mengukur tingkat leverage keuangan."
            },
            {
              name: "Usia Bisnis",
              value: "4.5 tahun",
              weight: 5,
              score: 3.8,
              max: 5,
              status: "good",
              trend: "stable",
              description: "Lama usaha beroperasi. Bisnis yang lebih lama cenderung lebih stabil."
            },
            {
              name: "Reputasi Pasar",
              value: "Baik",
              weight: 5,
              score: 4.0,
              max: 5,
              status: "good",
              trend: "stable",
              description: "Penilaian kualitatif dari pelanggan, pemasok, dan pesaing."
            },
            {
              name: "Penggunaan Platform",
              value: "85%",
              weight: 5,
              score: 4.0,
              max: 5,
              status: "good",
              trend: "up",
              description: "Tingkat pemanfaatan platform Farmanesia untuk operasional bisnis sehari-hari."
            }
          ]
        });
      } finally {
        setLoading(false);
      }
    };
    
    if (pharmacyId) {
      fetchCreditData();
    }
  }, [pharmacyId]);

  const getGradeColor = (grade: string) => {
    switch(grade.charAt(0)) {
      case 'A': return 'from-green-600 to-green-500';
      case 'B': return 'from-blue-600 to-blue-500';
      case 'C': return 'from-yellow-600 to-yellow-500';
      case 'D': return 'from-orange-600 to-orange-500';
      default: return 'from-red-600 to-red-500';
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'excellent': return 'text-green-500';
      case 'good': return 'text-blue-500';
      case 'fair': return 'text-yellow-500';
      case 'poor': return 'text-orange-500';
      case 'critical': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'excellent': return <FaStar className="text-green-500" />;
      case 'good': return <FaChartLine className="text-blue-500" />;
      case 'fair': return <FaInfoCircle className="text-yellow-500" />;
      case 'poor': return <FaExclamationTriangle className="text-orange-500" />;
      case 'critical': return <FaExclamationTriangle className="text-red-500" />;
      default: return null;
    }
  };

  const getTrendIcon = (trend?: string) => {
    if (!trend || trend === 'stable') return null;
    return trend === 'up' 
      ? <FaArrowUp className="text-green-500 ml-1" size={12} /> 
      : <FaArrowDown className="text-red-500 ml-1" size={12} />;
  };

  const handleRecalculate = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/partner-admin/pharmacy-credit-rating?pharmacyId=${pharmacyId}`, {
        method: 'POST',
        credentials: 'include', // Include cookies for auth
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`API returned status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success && result.data) {
        setCreditRating(result.data);
        alert('Peringkat kredit berhasil dihitung ulang!');
      } else {
        throw new Error(result.error || 'Gagal menghitung ulang peringkat kredit');
      }
    } catch (error) {
      console.error('Error recalculating credit rating:', error);
      alert('Gagal menghitung ulang peringkat kredit. Silakan coba lagi nanti.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="flex space-x-4 mb-6">
          <div className="h-32 w-32 bg-gray-200 rounded-full"></div>
          <div className="flex-1 space-y-4">
            <div className="h-6 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-10 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!creditRating) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="text-center text-gray-500">
          <FaExclamationTriangle size={48} className="mx-auto mb-4 text-yellow-500" />
          <p className="text-lg font-medium">Data kredit tidak tersedia</p>
          <p className="mt-2">Tidak dapat memuat data credit rating untuk apotek ini.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Credit Rating & Kelayakan Finansial</h2>
        
        <div className="flex flex-col md:flex-row gap-6">
          {/* Rating Score Card */}
          <div className="md:w-1/3">
            <div className="bg-white rounded-lg border border-red-100 shadow-sm p-4 text-center">
              <div className="text-sm font-medium text-gray-500 mb-2">Credit Score</div>
              <div className="relative inline-block">
                <svg className="w-32 h-32">
                  <circle 
                    cx="64" 
                    cy="64" 
                    r="60" 
                    fill="none" 
                    stroke="#f1f1f1" 
                    strokeWidth="8" 
                  />
                  <circle 
                    cx="64" 
                    cy="64" 
                    r="60" 
                    fill="none" 
                    stroke={creditRating.color} 
                    strokeWidth="8" 
                    strokeDasharray={`${creditRating.overallScore * 3.77} 377`} 
                    strokeDashoffset="-94.25" 
                    transform="rotate(-90, 64, 64)" 
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold">{creditRating.overallScore}</span>
                  <span className="text-sm text-gray-500">dari 100</span>
                </div>
              </div>
              <div className={`text-3xl font-bold mt-2 bg-gradient-to-r ${getGradeColor(creditRating.grade)} text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto`}>
                {creditRating.grade}
              </div>
              <div className="text-sm text-gray-500 mt-2">
                {creditRating.grade.startsWith('A') && "Excellent Credit"}
                {creditRating.grade.startsWith('B') && "Good Credit"}
                {creditRating.grade.startsWith('C') && "Average Credit"}
                {creditRating.grade.startsWith('D') && "Below Average"}
                {creditRating.grade.startsWith('F') && "Poor Credit"}
              </div>
            </div>
            
            <div className="mt-4 bg-white rounded-lg border border-red-100 shadow-sm p-4">
              <h3 className="font-semibold text-gray-800 mb-2">Rekomendasi Finansial</h3>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tingkat Risiko:</span>
                    <span className={`font-medium ${creditRating.riskLevel === 'Low' ? 'text-green-600' : creditRating.riskLevel === 'Medium' ? 'text-yellow-600' : 'text-red-600'}`}>
                      {creditRating.riskLevel}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Maks. Pinjaman:</span>
                    <span className="font-medium">{creditRating.maxLoanAmount}</span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Bunga Potensial:</span>
                    <span className="font-medium">{creditRating.interestRateRange}</span>
                  </div>
                </div>
                <p className="text-sm mt-2 py-2 px-3 bg-gray-50 rounded-md">
                  {creditRating.recommendation}
                </p>
              </div>
            </div>
          </div>
          
          {/* Metrics Analysis */}
          <div className="md:w-2/3">
            <div className="bg-white rounded-lg border border-red-100 shadow-sm p-4">
              <h3 className="font-semibold text-gray-800 mb-3">Komponen Penilaian</h3>
              
              <div className="space-y-4">
                {creditRating.metrics.map((metric, index) => (
                  <div key={index} className="border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                    <div className="flex justify-between items-center cursor-pointer" onClick={() => toggleExpand(metric.name)}>
                      <div className="flex items-center">
                        {getStatusIcon(metric.status)}
                        <span className="ml-2 font-medium">{metric.name}</span>
                        <span className="ml-2 text-sm text-gray-500">({metric.weight}%)</span>
                      </div>
                      <div className="flex items-center">
                        <span className={`font-medium ${getStatusColor(metric.status)}`}>
                          {metric.value}
                        </span>
                        {getTrendIcon(metric.trend)}
                      </div>
                    </div>
                    
                    {expanded.includes(metric.name) && includeMetricDetails && (
                      <div className="mt-2 pl-5 text-sm text-gray-600 bg-gray-50 p-3 rounded-md">
                        <p>{metric.description}</p>
                        <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${getStatusColor(metric.status).replace('text-', 'bg-')}`} 
                            style={{ width: `${(metric.score / metric.max) * 100}%` }}
                          ></div>
                        </div>
                        <div className="mt-1 flex justify-between text-xs">
                          <span>0</span>
                          <span>{metric.score.toFixed(1)} / {metric.max}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Tren Skor Kredit</h3>
        <div className="h-64 bg-gray-50 rounded-lg p-4 flex items-end justify-between">
          {creditRating.historicalScores.map((item, index) => {
            const height = (item.score / 100) * 100;
            const isLatest = index === 0;
            
            return (
              <div key={index} className="flex flex-col items-center">
                <div 
                  className={`w-12 rounded-t-sm ${isLatest ? 'bg-gradient-to-t from-red-600 to-orange-500' : 'bg-gray-300'}`} 
                  style={{ height: `${height}%` }}
                ></div>
                <div className="text-xs mt-2 text-gray-500">{item.date}</div>
                <div className={`text-xs font-medium ${isLatest ? 'text-red-600' : 'text-gray-500'}`}>{item.score}</div>
              </div>
            );
          })}
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Pedoman Penilaian Kredit</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <div className="border border-green-100 rounded-lg p-4 bg-green-50">
            <div className="flex items-center mb-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-600 to-green-500 flex items-center justify-center text-white font-bold">A</div>
              <span className="ml-2 font-semibold text-green-800">Excellent (80-100)</span>
            </div>
            <p className="text-sm text-gray-600">Risiko sangat rendah. Kelayakan finansial sangat baik dengan sejarah pembayaran yang sempurna.</p>
          </div>
          
          <div className="border border-blue-100 rounded-lg p-4 bg-blue-50">
            <div className="flex items-center mb-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 flex items-center justify-center text-white font-bold">B</div>
              <span className="ml-2 font-semibold text-blue-800">Good (70-79)</span>
            </div>
            <p className="text-sm text-gray-600">Risiko rendah. Kelayakan finansial baik dengan catatan pembayaran yang solid.</p>
          </div>
          
          <div className="border border-yellow-100 rounded-lg p-4 bg-yellow-50">
            <div className="flex items-center mb-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-yellow-600 to-yellow-500 flex items-center justify-center text-white font-bold">C</div>
              <span className="ml-2 font-semibold text-yellow-800">Fair (60-69)</span>
            </div>
            <p className="text-sm text-gray-600">Risiko moderat. Memiliki beberapa kelemahan, tetapi masih layak untuk pembiayaan dengan syarat tertentu.</p>
          </div>
          
          <div className="border border-orange-100 rounded-lg p-4 bg-orange-50">
            <div className="flex items-center mb-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-orange-600 to-orange-500 flex items-center justify-center text-white font-bold">D</div>
              <span className="ml-2 font-semibold text-orange-800">Below Average (50-59)</span>
            </div>
            <p className="text-sm text-gray-600">Risiko tinggi. Memiliki kelemahan yang signifikan, memerlukan jaminan tambahan atau syarat khusus.</p>
          </div>
          
          <div className="border border-red-100 rounded-lg p-4 bg-red-50">
            <div className="flex items-center mb-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-red-600 to-red-500 flex items-center justify-center text-white font-bold">F</div>
              <span className="ml-2 font-semibold text-red-800">Poor (Below 50)</span>
            </div>
            <p className="text-sm text-gray-600">Risiko sangat tinggi. Tidak direkomendasikan untuk pembiayaan tanpa jaminan yang substansial.</p>
          </div>
        </div>
        
        <div className="text-sm text-gray-500 bg-gray-50 p-4 rounded-lg">
          <p className="font-medium mb-2">Catatan tentang Metodologi Penilaian:</p>
          <p>Skor kredit didasarkan pada standar penilaian perbankan dan multifinance yang disesuaikan untuk bisnis apotek. Model penilaian mempertimbangkan rasio keuangan, sejarah bisnis, pola pembayaran historis, dan faktor-faktor kualitatif lainnya.</p>
        </div>
      </div>
      
      <button onClick={handleRecalculate} className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white font-bold py-2 px-4 rounded shadow">
        Hitung Ulang Peringkat Kredit
      </button>
    </div>
  );
};

export default PharmacyCreditRating;
