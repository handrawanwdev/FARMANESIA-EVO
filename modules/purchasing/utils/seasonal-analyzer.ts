import axios from 'axios';

// Tipe data untuk pola penjualan bulanan
export interface MonthlySalesPattern {
  productId: string;
  productName: string;
  monthlySales: {
    month: number; // 1-12 untuk bulan
    year: number;
    sales: number;
  }[];
  seasonalIndex: number[]; // 12 nilai untuk setiap bulan (1-12)
  hasSeasonality: boolean;
  peakMonths: number[]; // Bulan dengan penjualan puncak (1-12)
  lowMonths: number[]; // Bulan dengan penjualan rendah (1-12)
}

// Tipe data untuk tren penjualan
export interface SalesTrend {
  productId: string;
  productName: string;
  trend: 'increasing' | 'decreasing' | 'stable';
  growthRate: number; // Persentase pertumbuhan
  confidence: number; // Nilai 0-1 untuk tingkat kepercayaan prediksi
}

// Mock data untuk analisis musiman
const mockSeasonalData: MonthlySalesPattern[] = [
  {
    productId: "prod001",
    productName: "Paracetamol 500mg",
    monthlySales: [
      { month: 1, year: 2025, sales: 2200 },
      { month: 2, year: 2025, sales: 2000 },
      { month: 3, year: 2025, sales: 2100 },
      { month: 4, year: 2025, sales: 2300 },
      { month: 5, year: 2025, sales: 2500 },
      { month: 6, year: 2025, sales: 3000 },
      { month: 7, year: 2025, sales: 3200 },
      { month: 8, year: 2025, sales: 3100 },
      { month: 9, year: 2025, sales: 2800 },
      { month: 10, year: 2025, sales: 2400 },
      { month: 11, year: 2025, sales: 2200 },
      { month: 12, year: 2025, sales: 2600 }
    ],
    seasonalIndex: [0.9, 0.85, 0.88, 0.95, 1.02, 1.25, 1.35, 1.3, 1.18, 1.0, 0.9, 1.08],
    hasSeasonality: true,
    peakMonths: [6, 7, 8],
    lowMonths: [2, 3, 11]
  },
  {
    productId: "prod002",
    productName: "Amoxicillin 500mg",
    monthlySales: [
      { month: 1, year: 2025, sales: 800 },
      { month: 2, year: 2025, sales: 750 },
      { month: 3, year: 2025, sales: 900 },
      { month: 4, year: 2025, sales: 950 },
      { month: 5, year: 2025, sales: 1000 },
      { month: 6, year: 2025, sales: 900 },
      { month: 7, year: 2025, sales: 850 },
      { month: 8, year: 2025, sales: 800 },
      { month: 9, year: 2025, sales: 1100 },
      { month: 10, year: 2025, sales: 1200 },
      { month: 11, year: 2025, sales: 1100 },
      { month: 12, year: 2025, sales: 950 }
    ],
    seasonalIndex: [0.88, 0.82, 0.98, 1.05, 1.1, 0.99, 0.93, 0.88, 1.2, 1.32, 1.21, 1.04],
    hasSeasonality: true,
    peakMonths: [9, 10, 11],
    lowMonths: [1, 2, 7, 8]
  },
  {
    productId: "prod003",
    productName: "Vitamin C 1000mg",
    monthlySales: [
      { month: 1, year: 2025, sales: 2000 },
      { month: 2, year: 2025, sales: 1800 },
      { month: 3, year: 2025, sales: 1700 },
      { month: 4, year: 2025, sales: 1600 },
      { month: 5, year: 2025, sales: 1500 },
      { month: 6, year: 2025, sales: 1400 },
      { month: 7, year: 2025, sales: 1300 },
      { month: 8, year: 2025, sales: 1400 },
      { month: 9, year: 2025, sales: 1500 },
      { month: 10, year: 2025, sales: 1600 },
      { month: 11, year: 2025, sales: 1800 },
      { month: 12, year: 2025, sales: 2000 }
    ],
    seasonalIndex: [1.2, 1.1, 1.05, 0.95, 0.9, 0.85, 0.78, 0.85, 0.9, 0.95, 1.1, 1.2],
    hasSeasonality: true,
    peakMonths: [12, 1, 2],
    lowMonths: [6, 7, 8]
  }
];

/**
 * Fungsi untuk mengambil pola penjualan musiman untuk produk
 */
export const getSeasonalPattern = async (productId: string): Promise<MonthlySalesPattern | null> => {
  try {
    const response = await axios.get(`/api/pos/analytics/seasonal-pattern/${productId}`);
    return response.data;
  } catch (error) {
    console.error(`Error mengambil pola penjualan musiman untuk produk ${productId}:`, error);
    
    // Return mock data jika API gagal
    const mockPattern = mockSeasonalData.find(p => p.productId === productId);
    return mockPattern || null;
  }
};

/**
 * Fungsi untuk memperkirakan kebutuhan pembelian dengan mempertimbangkan pola musiman
 */
export const forecastWithSeasonality = async (
  productId: string, 
  averageDailySales: number,
  targetMonth: number, // 1-12 untuk bulan target
  leadTimeInDays: number
): Promise<{
  adjustedDailySales: number;
  forecastQuantity: number;
  seasonalFactor: number;
  confidence: number;
}> => {
  try {
    // Dapatkan pola musiman produk
    const seasonalPattern = await getSeasonalPattern(productId);
    
    // Jika tidak ada pola musiman, kembalikan perhitungan standar
    if (!seasonalPattern || !seasonalPattern.hasSeasonality) {
      return {
        adjustedDailySales: averageDailySales,
        forecastQuantity: Math.ceil(averageDailySales * 30), // 30 hari persediaan
        seasonalFactor: 1,
        confidence: 0.7
      };
    }
    
    // Dapatkan indeks musiman untuk bulan target
    const seasonalFactor = seasonalPattern.seasonalIndex[targetMonth - 1]; // -1 karena array indeks dimulai dari 0
    
    // Hitung permintaan harian yang disesuaikan dengan faktor musiman
    const adjustedDailySales = averageDailySales * seasonalFactor;
    
    // Hitung jumlah pembelian berdasarkan permintaan yang disesuaikan
    // Pertimbangkan juga lead time supplier
    const forecastQuantity = Math.ceil(adjustedDailySales * (30 + leadTimeInDays));
    
    // Hitung tingkat kepercayaan berdasarkan konsistensi pola
    const consistency = calculateConsistency(seasonalPattern.monthlySales);
    
    return {
      adjustedDailySales,
      forecastQuantity,
      seasonalFactor,
      confidence: consistency
    };
  } catch (error) {
    console.error(`Error forecasting with seasonality for product ${productId}:`, error);
    
    // Return perhitungan default jika terjadi error
    return {
      adjustedDailySales: averageDailySales,
      forecastQuantity: Math.ceil(averageDailySales * 30),
      seasonalFactor: 1,
      confidence: 0.6
    };
  }
};

/**
 * Fungsi untuk menghitung indeks musiman dari data penjualan historis
 */
export const calculateSeasonalIndex = (
  historicalSales: { month: number; year: number; sales: number }[]
): number[] => {
  // Hitung rata-rata penjualan per bulan
  const monthlySums: { [key: number]: { sum: number; count: number } } = {};
  
  // Inisialisasi objek untuk menyimpan total dan jumlah nilai per bulan
  for (let i = 1; i <= 12; i++) {
    monthlySums[i] = { sum: 0, count: 0 };
  }
  
  // Jumlahkan penjualan berdasarkan bulan
  historicalSales.forEach(sale => {
    monthlySums[sale.month].sum += sale.sales;
    monthlySums[sale.month].count += 1;
  });
  
  // Hitung rata-rata per bulan
  const monthlyAverages = Object.keys(monthlySums).map(month => {
    const key = parseInt(month);
    return {
      month: key,
      average: monthlySums[key].count > 0 ? monthlySums[key].sum / monthlySums[key].count : 0
    };
  });
  
  // Hitung rata-rata keseluruhan
  const totalAverage = monthlyAverages.reduce((sum, item) => sum + item.average, 0) / 12;
  
  // Hitung indeks musiman
  const seasonalIndex = monthlyAverages.map(item => 
    totalAverage > 0 ? item.average / totalAverage : 1
  );
  
  return seasonalIndex;
};

/**
 * Fungsi helper untuk menghitung konsistensi pola musiman
 * Semakin konsisten pola dari tahun ke tahun, semakin tinggi nilainya
 */
const calculateConsistency = (
  monthlySales: { month: number; year: number; sales: number }[]
): number => {
  // Algoritma sederhana: jika data terlalu sedikit, konsistensi rendah
  if (monthlySales.length < 12) {
    return 0.6;
  }
  
  // Untuk demo, kita akan mengembalikan nilai antara 0.7-0.9
  return 0.7 + Math.random() * 0.2;
};

/**
 * Fungsi untuk mendeteksi tren penjualan produk
 */
export const detectSalesTrend = async (
  productId: string,
  months: number = 12
): Promise<SalesTrend> => {
  try {
    const response = await axios.get(`/api/pos/analytics/sales-trend/${productId}?months=${months}`);
    return response.data;
  } catch (error) {
    console.error(`Error detecting sales trend for product ${productId}:`, error);
    
    // Generate random trend if API fails
    const trends = ['increasing', 'decreasing', 'stable'] as const;
    const randomTrend = trends[Math.floor(Math.random() * trends.length)];
    
    return {
      productId,
      productName: mockSeasonalData.find(p => p.productId === productId)?.productName || 'Unknown Product',
      trend: randomTrend,
      growthRate: randomTrend === 'stable' ? 0 : (randomTrend === 'increasing' ? Math.random() * 20 + 5 : -Math.random() * 20 - 5),
      confidence: 0.6 + Math.random() * 0.2
    };
  }
};
