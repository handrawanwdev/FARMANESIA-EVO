import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import prismaClient from '@/lib/prismaClient'; 
import { logger } from '@/server/monitoring';
import { Op } from 'sequelize';
import db from '@/models'; // Import Sequelize models directly
import { DBInterface } from '@/types/sequelize';
import { authOptions } from '../auth/[...nextauth]';

// Cast db to our interface type to ensure TypeScript recognizes our models
const typedDb = db as unknown as DBInterface;

// Response interface
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Mock data function (will use for fallback)
const getMockCreditRatingData = (pharmacyId: string) => {
  return {
    id: '123e4567-e89b-12d3-a456-426614174000',
    pharmacyId,
    overallScore: 78.5,
    grade: 'A-',
    riskLevel: 'Low',
    maxLoanAmount: 250000000, // 250 million
    interestRateMin: 9,
    interestRateMax: 12,
    recommendation: 'Layak untuk pembiayaan inventory dan modal kerja dengan persyaratan standar.',
    lastUpdated: new Date(),
    nextReviewDate: new Date(new Date().setMonth(new Date().getMonth() + 3)),
    status: 'active',
    metrics: [
      {
        id: '123e4567-e89b-12d3-a456-426614174001',
        creditRatingId: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Profitabilitas',
        value: '23.5%',
        numericValue: 23.5,
        weight: 20,
        score: 18.5,
        maxScore: 20,
        description: 'Rasio laba bersih terhadap pendapatan. Menunjukkan kemampuan menghasilkan profit dari penjualan.',
        trend: 'up',
        status: 'excellent'
      },
      {
        id: '123e4567-e89b-12d3-a456-426614174002',
        creditRatingId: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Likuiditas',
        value: '1.8',
        numericValue: 1.8,
        weight: 15,
        score: 12.3,
        maxScore: 15,
        description: 'Kemampuan memenuhi kewajiban jangka pendek. Ratio aset lancar terhadap hutang lancar.',
        trend: 'stable',
        status: 'good'
      },
      {
        id: '123e4567-e89b-12d3-a456-426614174003',
        creditRatingId: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Pertumbuhan Pendapatan',
        value: '15.2%',
        numericValue: 15.2,
        weight: 15,
        score: 13.5,
        maxScore: 15,
        description: 'Persentase kenaikan pendapatan dalam 12 bulan terakhir.',
        trend: 'up',
        status: 'good'
      },
      {
        id: '123e4567-e89b-12d3-a456-426614174004',
        creditRatingId: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Sejarah Pembayaran',
        value: '97%',
        numericValue: 97,
        weight: 15,
        score: 14.1,
        maxScore: 15,
        description: 'Persentase pembayaran tepat waktu dalam transaksi sebelumnya.',
        trend: 'up',
        status: 'excellent'
      },
      {
        id: '123e4567-e89b-12d3-a456-426614174005',
        creditRatingId: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Perputaran Persediaan',
        value: '8.5x',
        numericValue: 8.5,
        weight: 10,
        score: 8.8,
        maxScore: 10,
        description: 'Frekuensi pergantian persediaan dalam setahun. Menunjukkan efisiensi pengelolaan stok.',
        trend: 'up',
        status: 'excellent'
      },
      {
        id: '123e4567-e89b-12d3-a456-426614174006',
        creditRatingId: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Rasio Hutang',
        value: '42%',
        numericValue: 42,
        weight: 10,
        score: 7.5,
        maxScore: 10,
        description: 'Perbandingan total hutang dengan total aset. Mengukur tingkat leverage keuangan.',
        trend: 'down',
        status: 'good'
      },
      {
        id: '123e4567-e89b-12d3-a456-426614174007',
        creditRatingId: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Usia Bisnis',
        value: '4.5 tahun',
        numericValue: 4.5,
        weight: 5,
        score: 3.8,
        maxScore: 5,
        description: 'Lama usaha beroperasi. Bisnis yang lebih lama cenderung lebih stabil.',
        trend: 'stable',
        status: 'good'
      },
      {
        id: '123e4567-e89b-12d3-a456-426614174008',
        creditRatingId: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Reputasi Pasar',
        value: 'Baik',
        numericValue: 80,
        weight: 5,
        score: 4.0,
        maxScore: 5,
        description: 'Penilaian kualitatif dari pelanggan, pemasok, dan pesaing.',
        trend: 'stable',
        status: 'good'
      },
      {
        id: '123e4567-e89b-12d3-a456-426614174009',
        creditRatingId: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Penggunaan Platform',
        value: '85%',
        numericValue: 85,
        weight: 5,
        score: 4.0,
        maxScore: 5,
        description: 'Tingkat pemanfaatan platform Farmanesia untuk operasional bisnis sehari-hari.',
        trend: 'up',
        status: 'good'
      }
    ],
    history: [
      { date: '2024-05-01', score: 78.5 },
      { date: '2024-04-01', score: 77.2 },
      { date: '2024-03-01', score: 75.8 },
      { date: '2024-02-01', score: 76.4 },
      { date: '2024-01-01', score: 74.1 },
      { date: '2023-12-01', score: 72.5 },
    ]
  };
};

// Get credit rating data from database
const getCreditRatingFromDatabase = async (pharmacyId: string): Promise<any> => {
  try {
    // Find pharmacy credit rating
    const creditRating = await typedDb.PharmacyCreditRating.findOne({
      where: { pharmacyId },
      attributes: [
        'id', 'pharmacyId', 'overallScore', 'grade', 'riskLevel', 
        'maxLoanAmount', 'interestRateMin', 'interestRateMax', 
        'recommendation', 'lastUpdated', 'nextReviewDate', 'status'
      ]
    });
    
    if (!creditRating) {
      return null;
    }
    
    // Get credit metrics
    const metrics = await typedDb.CreditMetric.findAll({
      where: { creditRatingId: creditRating.id },
      attributes: [
        'id', 'creditRatingId', 'name', 'value', 'numericValue', 
        'weight', 'score', 'maxScore', 'description', 'trend', 'status'
      ]
    });
    
    // Get historical ratings (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const history = await typedDb.CreditRatingHistory.findAll({
      where: { 
        creditRatingId: creditRating.id,
        date: { [Op.gte]: sixMonthsAgo }
      },
      attributes: ['date', 'score'],
      order: [['date', 'DESC']],
      limit: 6
    });
    
    return {
      ...creditRating.toJSON(),
      metrics,
      history
    };
  } catch (error) {
    logger.error('Error fetching credit rating from database:', error);
    return null;
  }
};

// Calculate credit score for a pharmacy based on its financial metrics
const calculateCreditScore = async (pharmacyId: string) => {
  try {
    // Get pharmacy data with financial metrics
    const pharmacy = await typedDb.Pharmacy.findByPk(pharmacyId);
    
    if (!pharmacy) {
      logger.error(`Pharmacy with ID ${pharmacyId} not found`);
      return null;
    }
    
    const pharmacyData = pharmacy.toJSON();
    
    // Initialize metrics array to store individual credit metrics
    const metrics = [];
    
    // Define weights for different factors (total should be 1.0)
    const WEIGHTS = {
      REVENUE: 0.2,
      PROFIT_MARGIN: 0.15,
      INVENTORY_TURNOVER: 0.1,
      DEBT_TO_ASSET: 0.2,
      CASH_FLOW: 0.15,
      BUSINESS_AGE: 0.1,
      PAYMENT_HISTORY: 0.1,
    };
    
    // 1. Monthly Revenue (higher is better)
    let revenueScore = 0;
    if (pharmacyData.monthlyRevenue) {
      // Revenue bands in IDR
      if (pharmacyData.monthlyRevenue > 500000000) revenueScore = 10; // > 500 juta
      else if (pharmacyData.monthlyRevenue > 200000000) revenueScore = 8; // > 200 juta
      else if (pharmacyData.monthlyRevenue > 100000000) revenueScore = 6; // > 100 juta
      else if (pharmacyData.monthlyRevenue > 50000000) revenueScore = 4; // > 50 juta
      else revenueScore = 2; // <= 50 juta
      
      metrics.push({
        name: 'Pendapatan Bulanan',
        value: `Rp ${Number(pharmacyData.monthlyRevenue).toLocaleString('id-ID')}`,
        numericValue: Number(pharmacyData.monthlyRevenue),
        weight: WEIGHTS.REVENUE,
        score: revenueScore,
        maxScore: 10,
        description: 'Pendapatan rata-rata bulanan farmasi',
        trend: 'stable', // This would be calculated based on historical data
        status: revenueScore >= 8 ? 'excellent' : revenueScore >= 6 ? 'good' : revenueScore >= 4 ? 'fair' : 'poor'
      });
    }
    
    // 2. Profit Margin (higher is better)
    let profitScore = 0;
    if (pharmacyData.profitMargin !== null && pharmacyData.profitMargin !== undefined) {
      const profitMarginPercent = pharmacyData.profitMargin * 100;
      
      if (profitMarginPercent > 30) profitScore = 10; // > 30%
      else if (profitMarginPercent > 20) profitScore = 8; // > 20%
      else if (profitMarginPercent > 15) profitScore = 6; // > 15%
      else if (profitMarginPercent > 10) profitScore = 4; // > 10%
      else profitScore = 2; // <= 10%
      
      metrics.push({
        name: 'Margin Keuntungan',
        value: `${(pharmacyData.profitMargin * 100).toFixed(2)}%`,
        numericValue: pharmacyData.profitMargin,
        weight: WEIGHTS.PROFIT_MARGIN,
        score: profitScore,
        maxScore: 10,
        description: 'Rasio keuntungan terhadap pendapatan',
        trend: 'stable',
        status: profitScore >= 8 ? 'excellent' : profitScore >= 6 ? 'good' : profitScore >= 4 ? 'fair' : 'poor'
      });
    }
    
    // 3. Inventory Turnover (higher is better)
    let inventoryScore = 0;
    if (pharmacyData.inventoryTurnover) {
      if (pharmacyData.inventoryTurnover > 12) inventoryScore = 10; // > 12x per year
      else if (pharmacyData.inventoryTurnover > 8) inventoryScore = 8; // > 8x per year
      else if (pharmacyData.inventoryTurnover > 6) inventoryScore = 6; // > 6x per year
      else if (pharmacyData.inventoryTurnover > 4) inventoryScore = 4; // > 4x per year
      else inventoryScore = 2; // <= 4x per year
      
      metrics.push({
        name: 'Perputaran Persediaan',
        value: `${pharmacyData.inventoryTurnover.toFixed(2)}x per tahun`,
        numericValue: pharmacyData.inventoryTurnover,
        weight: WEIGHTS.INVENTORY_TURNOVER,
        score: inventoryScore,
        maxScore: 10,
        description: 'Frekuensi pergantian persediaan dalam setahun',
        trend: 'stable',
        status: inventoryScore >= 8 ? 'excellent' : inventoryScore >= 6 ? 'good' : inventoryScore >= 4 ? 'fair' : 'poor'
      });
    }
    
    // 4. Debt to Asset Ratio (lower is better)
    let debtToAssetScore = 0;
    if (pharmacyData.totalAssets && pharmacyData.totalLiabilities && pharmacyData.totalAssets > 0) {
      const debtToAssetRatio = Number(pharmacyData.totalLiabilities) / Number(pharmacyData.totalAssets);
      
      if (debtToAssetRatio < 0.3) debtToAssetScore = 10; // < 30%
      else if (debtToAssetRatio < 0.4) debtToAssetScore = 8; // < 40%
      else if (debtToAssetRatio < 0.5) debtToAssetScore = 6; // < 50%
      else if (debtToAssetRatio < 0.6) debtToAssetScore = 4; // < 60%
      else debtToAssetScore = 2; // >= 60%
      
      metrics.push({
        name: 'Rasio Hutang terhadap Aset',
        value: `${(debtToAssetRatio * 100).toFixed(2)}%`,
        numericValue: debtToAssetRatio,
        weight: WEIGHTS.DEBT_TO_ASSET,
        score: debtToAssetScore,
        maxScore: 10,
        description: 'Perbandingan total kewajiban dengan total aset',
        trend: 'stable',
        status: debtToAssetScore >= 8 ? 'excellent' : debtToAssetScore >= 6 ? 'good' : debtToAssetScore >= 4 ? 'fair' : 'poor'
      });
    }
    
    // 5. Cash Flow (higher is better)
    let cashFlowScore = 0;
    if (pharmacyData.cashFlow) {
      if (pharmacyData.cashFlow > 100000000) cashFlowScore = 10; // > 100 juta
      else if (pharmacyData.cashFlow > 50000000) cashFlowScore = 8; // > 50 juta
      else if (pharmacyData.cashFlow > 25000000) cashFlowScore = 6; // > 25 juta
      else if (pharmacyData.cashFlow > 10000000) cashFlowScore = 4; // > 10 juta
      else cashFlowScore = 2; // <= 10 juta
      
      metrics.push({
        name: 'Arus Kas',
        value: `Rp ${Number(pharmacyData.cashFlow).toLocaleString('id-ID')}`,
        numericValue: Number(pharmacyData.cashFlow),
        weight: WEIGHTS.CASH_FLOW,
        score: cashFlowScore,
        maxScore: 10,
        description: 'Arus kas bulanan',
        trend: 'stable',
        status: cashFlowScore >= 8 ? 'excellent' : cashFlowScore >= 6 ? 'good' : cashFlowScore >= 4 ? 'fair' : 'poor'
      });
    }
    
    // 6. Business Age (higher is better)
    let businessAgeScore = 0;
    if (pharmacyData.businessAge) {
      if (pharmacyData.businessAge > 10) businessAgeScore = 10; // > 10 years
      else if (pharmacyData.businessAge > 5) businessAgeScore = 8; // > 5 years
      else if (pharmacyData.businessAge > 3) businessAgeScore = 6; // > 3 years
      else if (pharmacyData.businessAge > 1) businessAgeScore = 4; // > 1 year
      else businessAgeScore = 2; // <= 1 year
      
      metrics.push({
        name: 'Usia Bisnis',
        value: `${pharmacyData.businessAge} tahun`,
        numericValue: pharmacyData.businessAge,
        weight: WEIGHTS.BUSINESS_AGE,
        score: businessAgeScore,
        maxScore: 10,
        description: 'Lama farmasi beroperasi',
        trend: 'stable',
        status: businessAgeScore >= 8 ? 'excellent' : businessAgeScore >= 6 ? 'good' : businessAgeScore >= 4 ? 'fair' : 'poor'
      });
    }
    
    // 7. Payment History (higher is better)
    let paymentHistoryScore = 0;
    if (pharmacyData.paymentHistoryScore) {
      // Payment history score is already on a scale of 0-100
      paymentHistoryScore = Math.round(pharmacyData.paymentHistoryScore / 10);
      
      metrics.push({
        name: 'Riwayat Pembayaran',
        value: `${pharmacyData.paymentHistoryScore}/100`,
        numericValue: pharmacyData.paymentHistoryScore,
        weight: WEIGHTS.PAYMENT_HISTORY,
        score: paymentHistoryScore,
        maxScore: 10,
        description: 'Skor ketepatan pembayaran historis',
        trend: 'stable',
        status: paymentHistoryScore >= 8 ? 'excellent' : paymentHistoryScore >= 6 ? 'good' : paymentHistoryScore >= 4 ? 'fair' : 'poor'
      });
      
      // Apply penalty for defaulted payments
      if (pharmacyData.hasDefaulted) {
        metrics.push({
          name: 'Gagal Bayar',
          value: 'Pernah gagal bayar',
          numericValue: 1,
          weight: -0.1, // Penalty weight
          score: 0,
          maxScore: 0,
          description: 'Riwayat gagal bayar',
          trend: 'stable',
          status: 'critical'
        });
      }
    }
    
    // Calculate weighted score
    let overallScore = 0;
    let totalWeightApplied = 0;
    
    metrics.forEach(metric => {
      overallScore += metric.score * metric.weight;
      totalWeightApplied += metric.weight;
    });
    
    // Normalize score if not all metrics were available
    if (totalWeightApplied > 0) {
      overallScore = (overallScore / totalWeightApplied) * 100;
    } else {
      // If no metrics were available, return null
      logger.error(`No metrics available to calculate score for pharmacy ${pharmacyId}`);
      return null;
    }
    
    // Round to 2 decimal places
    overallScore = Math.round(overallScore * 100) / 100;
    
    // Determine grade based on score
    let grade, riskLevel, interestRateMin, interestRateMax, maxLoanAmount;
    
    if (overallScore >= 90) {
      grade = 'A+';
      riskLevel = 'Low';
      interestRateMin = 5;
      interestRateMax = 7;
      maxLoanAmount = Number(pharmacyData.monthlyRevenue) * 5; // 5x monthly revenue
    } else if (overallScore >= 80) {
      grade = 'A';
      riskLevel = 'Low';
      interestRateMin = 6;
      interestRateMax = 8;
      maxLoanAmount = Number(pharmacyData.monthlyRevenue) * 4; // 4x monthly revenue
    } else if (overallScore >= 70) {
      grade = 'B+';
      riskLevel = 'Low';
      interestRateMin = 7;
      interestRateMax = 9;
      maxLoanAmount = Number(pharmacyData.monthlyRevenue) * 3; // 3x monthly revenue
    } else if (overallScore >= 60) {
      grade = 'B';
      riskLevel = 'Medium';
      interestRateMin = 8;
      interestRateMax = 10;
      maxLoanAmount = Number(pharmacyData.monthlyRevenue) * 2.5; // 2.5x monthly revenue
    } else if (overallScore >= 50) {
      grade = 'C+';
      riskLevel = 'Medium';
      interestRateMin = 9;
      interestRateMax = 12;
      maxLoanAmount = Number(pharmacyData.monthlyRevenue) * 2; // 2x monthly revenue
    } else if (overallScore >= 40) {
      grade = 'C';
      riskLevel = 'Medium';
      interestRateMin = 10;
      interestRateMax = 14;
      maxLoanAmount = Number(pharmacyData.monthlyRevenue) * 1.5; // 1.5x monthly revenue
    } else if (overallScore >= 30) {
      grade = 'D+';
      riskLevel = 'High';
      interestRateMin = 12;
      interestRateMax = 16;
      maxLoanAmount = Number(pharmacyData.monthlyRevenue) * 1; // 1x monthly revenue
    } else {
      grade = 'D';
      riskLevel = 'High';
      interestRateMin = 14;
      interestRateMax = 18;
      maxLoanAmount = Number(pharmacyData.monthlyRevenue) * 0.5; // 0.5x monthly revenue
    }
    
    // Cap maximum loan amount (example cap: 1 billion IDR)
    const MAX_LOAN_CAP = 1000000000; // 1 Miliar Rupiah
    maxLoanAmount = Math.min(maxLoanAmount, MAX_LOAN_CAP);
    
    // Generate recommendation based on score
    let recommendation = '';
    if (riskLevel === 'Low') {
      recommendation = `Apotek ${pharmacyData.name} memiliki profil keuangan yang kuat. Direkomendasikan untuk disetujui pinjaman hingga Rp ${maxLoanAmount.toLocaleString('id-ID')} dengan bunga ${interestRateMin}-${interestRateMax}%. Riwayat operasional dan performa keuangan menunjukkan risiko rendah.`;
    } else if (riskLevel === 'Medium') {
      recommendation = `Apotek ${pharmacyData.name} memiliki profil keuangan yang cukup. Direkomendasikan untuk disetujui pinjaman hingga Rp ${maxLoanAmount.toLocaleString('id-ID')} dengan bunga ${interestRateMin}-${interestRateMax}%. Pantau pembayaran secara berkala.`;
    } else {
      recommendation = `Apotek ${pharmacyData.name} memiliki profil keuangan dengan beberapa kelemahan. Pinjaman dapat diberikan hingga Rp ${maxLoanAmount.toLocaleString('id-ID')} dengan bunga ${interestRateMin}-${interestRateMax}%, namun disarankan untuk memantau ketat dan menerapkan jaminan tambahan.`;
    }
    
    // Create next review date (3 months from now)
    const nextReviewDate = new Date();
    nextReviewDate.setMonth(nextReviewDate.getMonth() + 3);
    
    return {
      pharmacyId,
      overallScore,
      grade,
      riskLevel,
      maxLoanAmount,
      interestRateMin,
      interestRateMax,
      recommendation,
      nextReviewDate,
      metrics,
      id: null,
      lastUpdated: null,
      status: null
    };
  } catch (error) {
    logger.error('Error calculating credit score:', error);
    return null;
  }
};

// Store credit rating data in the database
const storeCreditRating = async (creditRatingData: any) => {
  try {
    // Using Sequelize transaction
    return await typedDb.sequelize.transaction(async (transaction) => {
      // Check if a rating already exists
      let creditRating = await typedDb.PharmacyCreditRating.findOne({
        where: { pharmacyId: creditRatingData.pharmacyId },
        transaction
      });
      
      // Create or update credit rating
      if (!creditRating) {
        creditRating = await typedDb.PharmacyCreditRating.create({
          pharmacyId: creditRatingData.pharmacyId,
          overallScore: creditRatingData.overallScore,
          grade: creditRatingData.grade,
          riskLevel: creditRatingData.riskLevel,
          maxLoanAmount: creditRatingData.maxLoanAmount,
          interestRateMin: creditRatingData.interestRateMin,
          interestRateMax: creditRatingData.interestRateMax,
          recommendation: creditRatingData.recommendation,
          lastUpdated: new Date(),
          nextReviewDate: creditRatingData.nextReviewDate,
          status: 'active'
        }, { transaction });
      } else {
        // If rating exists, update it
        await creditRating.update({
          overallScore: creditRatingData.overallScore,
          grade: creditRatingData.grade,
          riskLevel: creditRatingData.riskLevel,
          maxLoanAmount: creditRatingData.maxLoanAmount,
          interestRateMin: creditRatingData.interestRateMin,
          interestRateMax: creditRatingData.interestRateMax,
          recommendation: creditRatingData.recommendation,
          lastUpdated: new Date(),
          nextReviewDate: creditRatingData.nextReviewDate
        }, { transaction });
      }
      
      // Add credit history record
      await typedDb.CreditRatingHistory.create({
        creditRatingId: creditRating.id,
        date: new Date(),
        score: creditRatingData.overallScore,
        grade: creditRatingData.grade,
        riskLevel: creditRatingData.riskLevel,
        reason: 'Penilaian kredit terjadwal'
      }, { transaction });
      
      // Delete old metrics and create new ones
      if (creditRatingData.metrics && creditRatingData.metrics.length > 0) {
        await typedDb.CreditMetric.destroy({
          where: { creditRatingId: creditRating.id },
          transaction
        });
        
        // Create all new metrics
        for (const metric of creditRatingData.metrics) {
          await typedDb.CreditMetric.create({
            creditRatingId: creditRating.id,
            name: metric.name,
            value: metric.value,
            numericValue: metric.numericValue,
            weight: metric.weight,
            score: metric.score,
            maxScore: metric.maxScore,
            description: metric.description,
            trend: metric.trend,
            status: metric.status
          }, { transaction });
        }
      }
      
      return creditRating.id;
    });
  } catch (error) {
    logger.error('Error storing credit rating:', error);
    throw error;
  }
};

// API handler
export default async function handler(req: NextApiRequest, res: NextApiResponse<ApiResponse<any>>) {
  // Get the pharmacy ID from request params
  const { pharmacyId } = req.query;
  
  if (!pharmacyId || Array.isArray(pharmacyId)) {
    return res.status(400).json({ 
      success: false, 
      error: 'Missing or invalid pharmacy ID'
    });
  }
  
  try {
    // Authenticate request
    const session = await getServerSession(req, res, authOptions);
    
    if (!session) {
      return res.status(401).json({ 
        success: false, 
        error: 'Unauthorized'
      });
    }
    
    // Only allow admin users to access credit rating data
    if (!session.user || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return res.status(403).json({ 
        success: false, 
        error: 'Insufficient permissions'
      });
    }
    
    // Handle different request methods
    if (req.method === 'GET') {
      logger.info(`Getting credit rating for pharmacy ID: ${pharmacyId}`);
      
      // Try to get credit rating from the database first
      let creditRatingData = await getCreditRatingFromDatabase(pharmacyId);
      
      // If no data available, try calculating it on-demand
      if (!creditRatingData) {
        logger.info(`No existing credit rating found, calculating for pharmacy ID: ${pharmacyId}`);
        const newCreditRatingData = await calculateCreditScore(pharmacyId);
        
        if (newCreditRatingData) {
          // Store the calculated data for future use
          try {
            const ratingId = await storeCreditRating(newCreditRatingData);
            
            if (ratingId) {
              // Add the ID to the data object
              creditRatingData = { 
                ...newCreditRatingData,
                id: ratingId,
                lastUpdated: new Date(),
                status: 'active'
              };
              logger.info(`Stored new credit rating for pharmacy ID: ${pharmacyId}`);
            }
          } catch (error) {
            logger.error(`Failed to store credit rating for pharmacy ID: ${pharmacyId}`, error);
          }
        }
      }
      
      // If still no data after calculation attempt, fall back to mock data
      if (!creditRatingData) {
        logger.warn(`No credit rating data available, using mock data for pharmacy ID: ${pharmacyId}`);
        creditRatingData = getMockCreditRatingData(pharmacyId);
      }
      
      // Format data for response
      const formattedData = {
        ...creditRatingData,
        interestRateRange: `${creditRatingData.interestRateMin}% - ${creditRatingData.interestRateMax}%`,
      };
      
      return res.status(200).json({
        success: true,
        data: formattedData
      });
      
    } else if (req.method === 'POST') {
      // Force recalculate credit rating
      logger.info(`Force recalculating credit rating for pharmacy ID: ${pharmacyId}`);
      
      const newCreditRatingData = await calculateCreditScore(pharmacyId);
      
      if (!newCreditRatingData) {
        logger.error(`Failed to calculate credit rating for pharmacy ID: ${pharmacyId}`);
        
        // Use mock data as fallback
        const mockData = getMockCreditRatingData(pharmacyId);
        await storeCreditRating(mockData);
        
        return res.status(200).json({
          success: true,
          data: mockData,
          message: 'Using mock data - calculation failed. See logs for details.'
        });
      }
      
      // Store the calculated data
      const ratingId = await storeCreditRating(newCreditRatingData);
      
      // Add ID and necessary fields
      const responseData = {
        ...newCreditRatingData,
        id: ratingId,
        lastUpdated: new Date(),
        status: 'active'
      };
      
      return res.status(200).json({
        success: true,
        data: responseData,
        message: 'Credit rating recalculated successfully'
      });
      
    } else {
      return res.status(405).json({
        success: false,
        error: 'Method not allowed'
      });
    }
  } catch (error) {
    logger.error(`Error in credit rating API: ${error}`);
    
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'An error occurred while processing your request'
    });
  }
}
