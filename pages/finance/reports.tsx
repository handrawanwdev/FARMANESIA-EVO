import { GetServerSideProps, NextPage } from "next";
import { useState, useEffect } from "react";
import FinanceLayout from "../../components/layouts/finance-layout";
import ReportsComponent from "../../components/finance/ReportsComponent";
import { getReports } from "../../services/reportsService";
import { ReportData, PaginatedResponse } from "../../pages/api/finance/reports";
import { useAuth } from "../../hooks/useAuth";
import { useRouter } from "next/router";

// Interface for the props we'll receive from getServerSideProps
interface ReportsPageProps {
  initialData?: PaginatedResponse<ReportData>;
  error?: string;
}

// Mock financial data
const summaryData = [
  { period: 'Jan 2025', income: 32500000, expense: 22300000, profit: 10200000, growth: 3.5 },
  { period: 'Feb 2025', income: 36700000, expense: 25100000, profit: 11600000, growth: 13.7 },
  { period: 'Mar 2025', income: 40200000, expense: 24500000, profit: 15700000, growth: 35.3 }
];

const FinanceReportsPage: NextPage<ReportsPageProps> = ({ initialData, error }) => {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  // Handle role-based redirection
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && user.role === 'CASHIER') {
      router.push('/pos/kasir');
    } else if (user && user.role === 'PHARMACIST') {
      router.push('/inventory');
    }
  }, [loading, user, router]);

  // If there's an error from server-side, display it
  if (error) {
    return (
      <FinanceLayout>
        <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
          <h2 className="text-xl font-bold text-red-600 mb-2">Error Loading Reports</h2>
          <p className="text-red-600">{error}</p>
        </div>
      </FinanceLayout>
    );
  }

  return (
    <FinanceLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center mb-6">
          <div className="h-8 w-1.5 bg-gradient-to-b from-orange-400 to-amber-500 rounded-full mr-3"></div>
          <h2 className="text-xl font-bold text-gray-800">Laporan Keuangan</h2>
        </div>
        
        {/* New Reports Component with API Integration */}
        <ReportsComponent initialData={initialData} />
      </div>
    </FinanceLayout>
  );
};

export const getServerSideProps: GetServerSideProps = async () => {
  try {
    // Set default parameters for initial load
    const params = {
      type: 'all' as 'all', // Type assertion to match the expected union type
      period: 'Jan 2025 - Mar 2025',
      year: '2025',
      branchId: 'all',
      page: 1,
      pageSize: 10
    };

    // Fetch initial data
    const initialData = await getReports(params);

    return {
      props: {
        initialData
      }
    };
  } catch (error) {
    console.error('Error fetching initial report data:', error);
    
    // Return error to client
    return {
      props: {
        error: 'Failed to load report data. Please try again later.'
      }
    };
  }
};

export default FinanceReportsPage;
