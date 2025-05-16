import { Op, WhereOptions, ModelStatic } from 'sequelize';
import Transaction from '../models/transaction';
import { ITransactionAttributes, ITransactionModel } from '../types/models';
import logger from '@/server/monitoring/logger';

// Type definitions for the billing data

// Define interfaces for the data we expect to return
export interface IBillingData {
  totalTransactions: number;
  pendingPayments: number;
  completedPayments: number;
  totalRevenue: number;
  averageTransactionValue: number;
  recentTransactions: Array<{
    id: string;
    patientName: string;
    amount: number;
    status: string;
    serviceName: string;
    date: string;
  }>;
  paymentMethodDistribution: Array<{
    method: string;
    count: number;
    percentage: number;
  }>;
  serviceTypeDistribution: Array<{
    serviceType: string;
    count: number;
    percentage: number;
  }>;
  monthlyRevenue: Array<{
    month: string;
    revenue: number;
  }>;
  isFromMock: boolean;
}

// Mock data to use as fallback
export const mockBillingData: IBillingData = {
  totalTransactions: 42,
  pendingPayments: 5,
  completedPayments: 37,
  totalRevenue: 12500000,
  averageTransactionValue: 300000,
  recentTransactions: [
    {
      id: '1',
      patientName: 'John Doe',
      amount: 250000,
      status: 'completed',
      serviceName: 'General Checkup',
      date: new Date().toISOString(),
    },
    { 
      id: '2', 
      patientName: 'Siti Aminah', 
      amount: 750000, 
      status: 'PENDING', 
      serviceName: 'Perawatan Gigi', 
      date: new Date().toISOString()
    },
    { 
      id: '3', 
      patientName: 'Budi Santoso', 
      amount: 420000, 
      status: 'COMPLETED', 
      serviceName: 'Pemeriksaan Laboratorium', 
      date: new Date().toISOString()
    },
    { 
      id: '4', 
      patientName: 'Dewi Lestari', 
      amount: 520000, 
      status: 'COMPLETED', 
      serviceName: 'Konsultasi Spesialis', 
      date: new Date().toISOString()
    },
    { 
      id: '5', 
      patientName: 'Joko Widodo', 
      amount: 275000, 
      status: 'COMPLETED', 
      serviceName: 'Konsultasi Dokter Umum', 
      date: new Date().toISOString()
    },
  ],
  paymentMethodDistribution: [
    { method: 'CASH', count: 25, percentage: 60 },
    { method: 'CREDIT_CARD', count: 12, percentage: 30 },
    { method: 'DEBIT_CARD', count: 5, percentage: 10 },
  ],
  serviceTypeDistribution: [
    { serviceType: 'GENERAL', count: 20, percentage: 50 },
    { serviceType: 'SPECIALIST', count: 15, percentage: 35 },
    { serviceType: 'EMERGENCY', count: 5, percentage: 15 },
  ],
  monthlyRevenue: [
    { month: 'Jan', revenue: 12000000 },
    { month: 'Feb', revenue: 15000000 },
    { month: 'Mar', revenue: 18000000 },
    { month: 'Apr', revenue: 12500000 },
    { month: 'May', revenue: 11000000 },
  ],
  isFromMock: true
};

/**
 * Fetches billing data for the clinic
 * @param tenantId - The tenant ID for multi-tenant support
 * @returns Billing data or mock data if there's an error
 */
export async function getClinicBillingData(tenantId: string): Promise<IBillingData> {
  try {
    // Define common where clause
    const clinicWhereClause: WhereOptions = {
      departmentType: 'CLINIC',
      tenantId
    };

    // Type assertion for Transaction model
    const TransactionModel = Transaction as unknown as ITransactionModel;

    // Get total transactions
    const totalTransactions = await TransactionModel.count({
      where: clinicWhereClause
    });

    // Get pending payments
    const pendingPayments = await TransactionModel.count({
      where: {
        ...clinicWhereClause,
        status: 'PENDING'
      }
    });

    // Get completed payments
    const completedPayments = await TransactionModel.count({
      where: {
        ...clinicWhereClause,
        status: 'COMPLETED'
      }
    });

    // Get total revenue
    const totalRevenueResult = await TransactionModel.sum('amount', {
      where: {
        ...clinicWhereClause,
        status: 'COMPLETED'
      }
    });
    
    const totalRevenue = totalRevenueResult || 0;
    const averageTransactionValue = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

    // Get recent transactions (using mock data for now)
    const recentTransactions = mockBillingData.recentTransactions;

    // Get payment method distribution (using mock data for now)
    const paymentMethodDistribution = mockBillingData.paymentMethodDistribution;

    // Get service type distribution (using mock data for now)
    const serviceTypeDistribution = mockBillingData.serviceTypeDistribution;

    // Get monthly revenue (using mock data for now)
    const monthlyRevenue = mockBillingData.monthlyRevenue;

    // Format service type distribution
    const formattedServiceTypeDistribution = serviceTypeDistribution.map(item => ({
      serviceType: item.serviceType,
      count: item.count,
      percentage: item.percentage
    }));

    // Format recent transactions (using mock data structure)
    const formattedRecentTransactions = recentTransactions;
    
    // Format payment method distribution (using mock data structure)
    const formattedPaymentMethodDistribution = paymentMethodDistribution;

    return {
      totalTransactions,
      pendingPayments,
      completedPayments,
      totalRevenue,
      averageTransactionValue,
      recentTransactions: formattedRecentTransactions,
      paymentMethodDistribution: formattedPaymentMethodDistribution,
      serviceTypeDistribution: formattedServiceTypeDistribution,
      monthlyRevenue,
      isFromMock: false
    };
  } catch (error) {
    logger.error('Error in getClinicBillingData, falling back to mock data', { error });
    return {
      ...mockBillingData,
      isFromMock: true
    };
  }
};
