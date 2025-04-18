import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser, isAuthorized } from '../../../middleware/auth';
import { handleApiError } from '../../../utils/errorHandler';

// Types for finance reports
export interface IncomeStatement {
  period: string;
  totalRevenue: number;
  costOfSales: number;
  grossProfit: number;
  operatingExpenses: number;
  operatingIncome: number;
  otherIncome: number;
  otherExpenses: number;
  incomeBeforeTax: number;
  incomeTax: number;
  netIncome: number;
  revenueBreakdown: { [key: string]: number };
  expenseBreakdown: { [key: string]: number };
}

export interface BalanceSheet {
  date: string;
  assets: {
    currentAssets: {
      cash: number;
      accountsReceivable: number;
      inventory: number;
      otherCurrentAssets: number;
      totalCurrentAssets: number;
    };
    nonCurrentAssets: {
      property: number;
      equipment: number;
      investments: number;
      otherNonCurrentAssets: number;
      totalNonCurrentAssets: number;
    };
    totalAssets: number;
  };
  liabilities: {
    currentLiabilities: {
      accountsPayable: number;
      shortTermDebt: number;
      otherCurrentLiabilities: number;
      totalCurrentLiabilities: number;
    };
    nonCurrentLiabilities: {
      longTermDebt: number;
      otherNonCurrentLiabilities: number;
      totalNonCurrentLiabilities: number;
    };
    totalLiabilities: number;
  };
  equity: {
    capital: number;
    retainedEarnings: number;
    otherEquity: number;
    totalEquity: number;
  };
}

export interface CashFlow {
  period: string;
  operatingActivities: {
    netIncome: number;
    depreciation: number;
    changesInWorkingCapital: number;
    otherOperating: number;
    netCashFromOperating: number;
  };
  investingActivities: {
    purchaseOfEquipment: number;
    saleOfEquipment: number;
    investments: number;
    otherInvesting: number;
    netCashFromInvesting: number;
  };
  financingActivities: {
    debtRepayment: number;
    newBorrowing: number;
    dividendsPaid: number;
    otherFinancing: number;
    netCashFromFinancing: number;
  };
  netChangeInCash: number;
  beginningCashBalance: number;
  endingCashBalance: number;
}

export interface TaxSummary {
  year: string;
  ppn: {
    totalOutput: number;
    totalInput: number;
    netPayable: number;
    filingStatus: string;
  };
  pph21: {
    totalGrossSalary: number;
    totalDeductions: number;
    taxableIncome: number;
    taxPayable: number;
    filingStatus: string;
    employeeCount: number;
  };
  otherTaxes: {
    pph23: number;
    pph25: number;
    pph4ayat2: number;
  };
  totalTaxPayable: number;
}

export interface ReportData {
  incomeStatement?: IncomeStatement;
  balanceSheet?: BalanceSheet;
  cashFlow?: CashFlow;
  taxSummary?: TaxSummary;
}

// Response type with pagination
export interface PaginatedResponse<T> {
  data: T;
  pagination?: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
  metadata?: {
    filters: any;
    sortInfo: any;
    timestamp: string;
  };
}

// Mock data for financial reports
const mockIncomeStatement: IncomeStatement = {
  period: "Jan 2025 - Mar 2025",
  totalRevenue: 168750000,
  costOfSales: 85000000,
  grossProfit: 83750000,
  operatingExpenses: 48750000,
  operatingIncome: 35000000,
  otherIncome: 2500000,
  otherExpenses: 1250000,
  incomeBeforeTax: 36250000,
  incomeTax: 7250000,
  netIncome: 29000000,
  revenueBreakdown: {
    'Prescription Sales': 87500000,
    'OTC Products': 45000000,
    'Medical Supplies': 26250000,
    'Health Services': 10000000,
  },
  expenseBreakdown: {
    'Salaries': 28500000,
    'Rent': 7500000,
    'Utilities': 3750000,
    'Marketing': 2750000,
    'Admin': 6250000,
  }
};

const mockBalanceSheet: BalanceSheet = {
  date: "Mar 31, 2025",
  assets: {
    currentAssets: {
      cash: 83450000,
      accountsReceivable: 32500000,
      inventory: 117500000,
      otherCurrentAssets: 8750000,
      totalCurrentAssets: 242200000,
    },
    nonCurrentAssets: {
      property: 175000000,
      equipment: 78750000,
      investments: 37500000,
      otherNonCurrentAssets: 5000000,
      totalNonCurrentAssets: 296250000,
    },
    totalAssets: 538450000,
  },
  liabilities: {
    currentLiabilities: {
      accountsPayable: 48750000,
      shortTermDebt: 25000000,
      otherCurrentLiabilities: 11250000,
      totalCurrentLiabilities: 85000000,
    },
    nonCurrentLiabilities: {
      longTermDebt: 87500000,
      otherNonCurrentLiabilities: 4750000,
      totalNonCurrentLiabilities: 92250000,
    },
    totalLiabilities: 177250000,
  },
  equity: {
    capital: 250000000,
    retainedEarnings: 106200000,
    otherEquity: 5000000,
    totalEquity: 361200000,
  }
};

const mockCashFlow: CashFlow = {
  period: "Jan 2025 - Mar 2025",
  operatingActivities: {
    netIncome: 29000000,
    depreciation: 6250000,
    changesInWorkingCapital: 5750000,
    otherOperating: 0,
    netCashFromOperating: 41000000
  },
  investingActivities: {
    purchaseOfEquipment: -18750000,
    saleOfEquipment: 0,
    investments: -6250000,
    otherInvesting: 0,
    netCashFromInvesting: -25000000
  },
  financingActivities: {
    debtRepayment: -7500000,
    newBorrowing: 0,
    dividendsPaid: -12500000,
    otherFinancing: 0,
    netCashFromFinancing: -20000000
  },
  netChangeInCash: -4000000,
  beginningCashBalance: 87450000,
  endingCashBalance: 83450000
};

const mockTaxSummary: TaxSummary = {
  year: "2025",
  ppn: {
    totalOutput: 16875000,
    totalInput: 7250000,
    netPayable: 9625000,
    filingStatus: "Filed"
  },
  pph21: {
    totalGrossSalary: 28500000,
    totalDeductions: 6250000,
    taxableIncome: 22250000,
    taxPayable: 2225000,
    filingStatus: "Filed",
    employeeCount: 24
  },
  otherTaxes: {
    pph23: 1250000,
    pph25: 4250000,
    pph4ayat2: 2500000
  },
  totalTaxPayable: 19850000
};

// Generate mock data for different periods and branches
const generateMockReport = (
  type: string,
  period?: string,
  year?: string,
  month?: string,
  quarter?: string,
  branchId?: string
): ReportData => {
  const reportData: ReportData = {};

  // Generate multiplier based on branch to create different data for each branch
  const branchMultipliers: { [key: string]: number } = {
    'branch1': 1.2,
    'branch2': 0.85,
    'branch3': 1.5,
    'branch4': 0.7,
    'all': 1.0
  };

  const multiplier = branchId && branchMultipliers[branchId]
    ? branchMultipliers[branchId]
    : 1.0;

  // Helper function to multiply all numeric values in an object
  const multiplyValues = (obj: any, factor: number): any => {
    if (obj === null || typeof obj !== 'object') {
      return obj;
    }

    const result: any = Array.isArray(obj) ? [] : {};

    for (const key in obj) {
      const value = obj[key];
      if (typeof value === 'number') {
        result[key] = Math.round(value * factor);
      } else if (typeof value === 'object') {
        result[key] = multiplyValues(value, factor);
      } else {
        result[key] = value;
      }
    }

    return result;
  };

  // Based on the type, create the appropriate report data
  switch (type) {
    case 'income-statement':
      reportData.incomeStatement = multiplyValues(mockIncomeStatement, multiplier);
      if (period && reportData.incomeStatement) {
        reportData.incomeStatement.period = period;
      }
      break;

    case 'balance-sheet':
      reportData.balanceSheet = multiplyValues(mockBalanceSheet, multiplier);
      if (period && reportData.balanceSheet) {
        reportData.balanceSheet.date = `${period.split(' ')[period.split(' ').length - 1]}, ${year || '2025'}`;
      }
      break;

    case 'cash-flow':
      reportData.cashFlow = multiplyValues(mockCashFlow, multiplier);
      if (period && reportData.cashFlow) {
        reportData.cashFlow.period = period;
      }
      break;

    case 'tax':
      reportData.taxSummary = multiplyValues(mockTaxSummary, multiplier);
      if (year && reportData.taxSummary) {
        reportData.taxSummary.year = year;
      }
      break;

    case 'all':
      const allReports = {
        incomeStatement: multiplyValues(mockIncomeStatement, multiplier),
        balanceSheet: multiplyValues(mockBalanceSheet, multiplier),
        cashFlow: multiplyValues(mockCashFlow, multiplier),
        taxSummary: multiplyValues(mockTaxSummary, multiplier)
      };
      reportData.incomeStatement = allReports.incomeStatement;
      reportData.balanceSheet = allReports.balanceSheet;
      reportData.cashFlow = allReports.cashFlow;
      reportData.taxSummary = allReports.taxSummary;

      if (period) {
        if (reportData.incomeStatement) reportData.incomeStatement.period = period;
        if (reportData.cashFlow) reportData.cashFlow.period = period;
      }

      if (period && reportData.balanceSheet) {
        reportData.balanceSheet.date = `${period.split(' ')[period.split(' ').length - 1]}, ${year || '2025'}`;
      }

      if (year && reportData.taxSummary) {
        reportData.taxSummary.year = year;
      }
      break;

    default:
      // Default to income statement
      reportData.incomeStatement = multiplyValues(mockIncomeStatement, multiplier);
      if (period && reportData.incomeStatement) {
        reportData.incomeStatement.period = period;
      }
  }

  return reportData;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<PaginatedResponse<ReportData> | { error: string }>
) {
  try {
    // Authenticate user
    const user = await authenticateUser(req);

    // Check if user is authorized to access finance reports
    if (!isAuthorized(user, ['ADMIN', 'MANAGER', 'FINANCE_STAFF'])) {
      return res.status(403).json({ error: 'You do not have permission to access financial reports' });
    }

    const { method } = req;

    switch (method) {
      case 'GET':
        try {
          // Get query parameters
          const {
            type = 'all',
            period = 'Jan 2025 - Mar 2025',
            year = '2025',
            month = '3',
            quarter = '1',
            branchId = 'all',
            tenantId = user.tenantId,
            page = '1',
            pageSize = '10',
            sortField = 'date',
            sortOrder = 'desc',
            format
          } = req.query;

          // Parse pagination parameters
          const currentPage = typeof page === 'string' ? parseInt(page, 10) : 1;
          const itemsPerPage = typeof pageSize === 'string' ? parseInt(pageSize, 10) : 10;

          // Get report data based on parameters
          const reportData = generateMockReport(
            typeof type === 'string' ? type : 'all', 
            typeof period === 'string' ? period : undefined, 
            typeof year === 'string' ? year : undefined, 
            typeof month === 'string' ? month : undefined, 
            typeof quarter === 'string' ? quarter : undefined, 
            typeof branchId === 'string' ? branchId : undefined
          );

          // Create pagination metadata
          const paginationData = {
            total: 1, // Only 1 report per query
            page: currentPage,
            pageSize: itemsPerPage,
            totalPages: 1
          };

          // Create response with pagination and metadata
          const response: PaginatedResponse<ReportData> = {
            data: reportData,
            pagination: paginationData,
            metadata: {
              filters: {
                type,
                period,
                year,
                month,
                quarter,
                branchId,
                tenantId
              },
              sortInfo: {
                field: sortField,
                order: sortOrder
              },
              timestamp: new Date().toISOString()
            }
          };

          // Return the response
          res.status(200).json(response);
        } catch (error) {
          console.error('Error fetching financial reports:', error);
          throw error;
        }
        break;

      default:
        res.setHeader('Allow', ['GET']);
        res.status(405).end(`Method ${method} Not Allowed`);
    }
  } catch (error) {
    const { status, message } = handleApiError(error);
    res.status(status).json({ error: message });
  }
}
