import React from 'react';
import { 
  IncomeStatement,
  BalanceSheet,
  CashFlow,
  TaxSummary,
  ReportData
} from '../../pages/api/finance/reports';

// Utility function to format currency
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

// Income Statement Display Component
export const IncomeStatementDisplay: React.FC<{ data?: IncomeStatement }> = ({ data }) => {
  if (!data) return <div>No income statement data available</div>;
  
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold">Income Statement</h2>
        <p className="text-gray-600">Period: {data.period}</p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border-collapse">
          <tbody>
            {/* Revenue Section */}
            <tr className="bg-blue-50">
              <td colSpan={2} className="px-4 py-2 font-semibold">Revenue</td>
            </tr>
            <tr>
              <td className="border px-4 py-2">Total Revenue</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.totalRevenue)}</td>
            </tr>
            
            {/* Revenue Breakdown */}
            {Object.entries(data.revenueBreakdown).map(([key, value]) => (
              <tr key={key}>
                <td className="border px-4 py-2 pl-8 text-gray-600">{key}</td>
                <td className="border px-4 py-2 text-right text-gray-600">{formatCurrency(value)}</td>
              </tr>
            ))}
            
            {/* Cost & Gross Profit */}
            <tr>
              <td className="border px-4 py-2">Cost of Sales</td>
              <td className="border px-4 py-2 text-right text-red-600">({formatCurrency(data.costOfSales)})</td>
            </tr>
            <tr className="bg-gray-100">
              <td className="border px-4 py-2 font-semibold">Gross Profit</td>
              <td className="border px-4 py-2 text-right font-semibold">{formatCurrency(data.grossProfit)}</td>
            </tr>
            
            {/* Operating Expenses */}
            <tr>
              <td className="border px-4 py-2">Operating Expenses</td>
              <td className="border px-4 py-2 text-right text-red-600">({formatCurrency(data.operatingExpenses)})</td>
            </tr>
            
            {/* Expense Breakdown */}
            {Object.entries(data.expenseBreakdown).map(([key, value]) => (
              <tr key={key}>
                <td className="border px-4 py-2 pl-8 text-gray-600">{key}</td>
                <td className="border px-4 py-2 text-right text-gray-600 text-red-600">({formatCurrency(value)})</td>
              </tr>
            ))}
            
            {/* Operating Income */}
            <tr className="bg-gray-100">
              <td className="border px-4 py-2 font-semibold">Operating Income</td>
              <td className="border px-4 py-2 text-right font-semibold">{formatCurrency(data.operatingIncome)}</td>
            </tr>
            
            {/* Other Income & Expenses */}
            <tr>
              <td className="border px-4 py-2">Other Income</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.otherIncome)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2">Other Expenses</td>
              <td className="border px-4 py-2 text-right text-red-600">({formatCurrency(data.otherExpenses)})</td>
            </tr>
            
            {/* Income Before Tax */}
            <tr className="bg-gray-100">
              <td className="border px-4 py-2 font-semibold">Income Before Tax</td>
              <td className="border px-4 py-2 text-right font-semibold">{formatCurrency(data.incomeBeforeTax)}</td>
            </tr>
            
            {/* Tax & Net Income */}
            <tr>
              <td className="border px-4 py-2">Income Tax</td>
              <td className="border px-4 py-2 text-right text-red-600">({formatCurrency(data.incomeTax)})</td>
            </tr>
            <tr className="bg-blue-100">
              <td className="border px-4 py-2 font-bold">Net Income</td>
              <td className="border px-4 py-2 text-right font-bold">{formatCurrency(data.netIncome)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Balance Sheet Display Component
export const BalanceSheetDisplay: React.FC<{ data?: BalanceSheet }> = ({ data }) => {
  if (!data) return <div>No balance sheet data available</div>;
  
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold">Balance Sheet</h2>
        <p className="text-gray-600">As of: {data.date}</p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border-collapse">
          <tbody>
            {/* Assets Section */}
            <tr className="bg-blue-50">
              <td colSpan={2} className="px-4 py-2 font-semibold">Assets</td>
            </tr>
            
            {/* Current Assets */}
            <tr className="bg-gray-50">
              <td colSpan={2} className="border px-4 py-2 font-semibold">Current Assets</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Cash</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.assets.currentAssets.cash)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Accounts Receivable</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.assets.currentAssets.accountsReceivable)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Inventory</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.assets.currentAssets.inventory)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Other Current Assets</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.assets.currentAssets.otherCurrentAssets)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-4 font-semibold">Total Current Assets</td>
              <td className="border px-4 py-2 text-right font-semibold">{formatCurrency(data.assets.currentAssets.totalCurrentAssets)}</td>
            </tr>
            
            {/* Non-Current Assets */}
            <tr className="bg-gray-50">
              <td colSpan={2} className="border px-4 py-2 font-semibold">Non-Current Assets</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Property</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.assets.nonCurrentAssets.property)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Equipment</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.assets.nonCurrentAssets.equipment)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Investments</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.assets.nonCurrentAssets.investments)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Other Non-Current Assets</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.assets.nonCurrentAssets.otherNonCurrentAssets)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-4 font-semibold">Total Non-Current Assets</td>
              <td className="border px-4 py-2 text-right font-semibold">{formatCurrency(data.assets.nonCurrentAssets.totalNonCurrentAssets)}</td>
            </tr>
            
            {/* Total Assets */}
            <tr className="bg-blue-100">
              <td className="border px-4 py-2 font-bold">Total Assets</td>
              <td className="border px-4 py-2 text-right font-bold">{formatCurrency(data.assets.totalAssets)}</td>
            </tr>
            
            {/* Liabilities & Equity Section */}
            <tr className="bg-blue-50">
              <td colSpan={2} className="px-4 py-2 font-semibold mt-4">Liabilities & Equity</td>
            </tr>
            
            {/* Current Liabilities */}
            <tr className="bg-gray-50">
              <td colSpan={2} className="border px-4 py-2 font-semibold">Current Liabilities</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Accounts Payable</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.liabilities.currentLiabilities.accountsPayable)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Short-Term Debt</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.liabilities.currentLiabilities.shortTermDebt)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Other Current Liabilities</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.liabilities.currentLiabilities.otherCurrentLiabilities)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-4 font-semibold">Total Current Liabilities</td>
              <td className="border px-4 py-2 text-right font-semibold">{formatCurrency(data.liabilities.currentLiabilities.totalCurrentLiabilities)}</td>
            </tr>
            
            {/* Non-Current Liabilities */}
            <tr className="bg-gray-50">
              <td colSpan={2} className="border px-4 py-2 font-semibold">Non-Current Liabilities</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Long-Term Debt</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.liabilities.nonCurrentLiabilities.longTermDebt)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Other Non-Current Liabilities</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.liabilities.nonCurrentLiabilities.otherNonCurrentLiabilities)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-4 font-semibold">Total Non-Current Liabilities</td>
              <td className="border px-4 py-2 text-right font-semibold">{formatCurrency(data.liabilities.nonCurrentLiabilities.totalNonCurrentLiabilities)}</td>
            </tr>
            
            {/* Total Liabilities */}
            <tr>
              <td className="border px-4 py-2 font-semibold">Total Liabilities</td>
              <td className="border px-4 py-2 text-right font-semibold">{formatCurrency(data.liabilities.totalLiabilities)}</td>
            </tr>
            
            {/* Equity */}
            <tr className="bg-gray-50">
              <td colSpan={2} className="border px-4 py-2 font-semibold">Equity</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Capital</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.equity.capital)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Retained Earnings</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.equity.retainedEarnings)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Other Equity</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.equity.otherEquity)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-4 font-semibold">Total Equity</td>
              <td className="border px-4 py-2 text-right font-semibold">{formatCurrency(data.equity.totalEquity)}</td>
            </tr>
            
            {/* Total Liabilities & Equity */}
            <tr className="bg-blue-100">
              <td className="border px-4 py-2 font-bold">Total Liabilities & Equity</td>
              <td className="border px-4 py-2 text-right font-bold">{formatCurrency(data.liabilities.totalLiabilities + data.equity.totalEquity)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Cash Flow Display Component
export const CashFlowDisplay: React.FC<{ data?: CashFlow }> = ({ data }) => {
  if (!data) return <div>No cash flow data available</div>;
  
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold">Cash Flow Statement</h2>
        <p className="text-gray-600">Period: {data.period}</p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border-collapse">
          <tbody>
            {/* Operating Activities */}
            <tr className="bg-blue-50">
              <td colSpan={2} className="px-4 py-2 font-semibold">Operating Activities</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Net Income</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.operatingActivities.netIncome)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Depreciation</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.operatingActivities.depreciation)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Changes in Working Capital</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.operatingActivities.changesInWorkingCapital)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Other Operating Activities</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.operatingActivities.otherOperating)}</td>
            </tr>
            <tr className="bg-gray-100">
              <td className="border px-4 py-2 pl-4 font-semibold">Net Cash from Operating Activities</td>
              <td className="border px-4 py-2 text-right font-semibold">{formatCurrency(data.operatingActivities.netCashFromOperating)}</td>
            </tr>
            
            {/* Investing Activities */}
            <tr className="bg-blue-50">
              <td colSpan={2} className="px-4 py-2 font-semibold">Investing Activities</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Purchase of Equipment</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.investingActivities.purchaseOfEquipment)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Sale of Equipment</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.investingActivities.saleOfEquipment)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Investments</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.investingActivities.investments)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Other Investing Activities</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.investingActivities.otherInvesting)}</td>
            </tr>
            <tr className="bg-gray-100">
              <td className="border px-4 py-2 pl-4 font-semibold">Net Cash from Investing Activities</td>
              <td className="border px-4 py-2 text-right font-semibold">{formatCurrency(data.investingActivities.netCashFromInvesting)}</td>
            </tr>
            
            {/* Financing Activities */}
            <tr className="bg-blue-50">
              <td colSpan={2} className="px-4 py-2 font-semibold">Financing Activities</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Debt Repayment</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.financingActivities.debtRepayment)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">New Borrowing</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.financingActivities.newBorrowing)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Dividends Paid</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.financingActivities.dividendsPaid)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Other Financing Activities</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.financingActivities.otherFinancing)}</td>
            </tr>
            <tr className="bg-gray-100">
              <td className="border px-4 py-2 pl-4 font-semibold">Net Cash from Financing Activities</td>
              <td className="border px-4 py-2 text-right font-semibold">{formatCurrency(data.financingActivities.netCashFromFinancing)}</td>
            </tr>
            
            {/* Cash Summary */}
            <tr className="bg-blue-100">
              <td className="border px-4 py-2 font-semibold">Net Change in Cash</td>
              <td className="border px-4 py-2 text-right font-semibold">{formatCurrency(data.netChangeInCash)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2">Beginning Cash Balance</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.beginningCashBalance)}</td>
            </tr>
            <tr className="bg-blue-100">
              <td className="border px-4 py-2 font-bold">Ending Cash Balance</td>
              <td className="border px-4 py-2 text-right font-bold">{formatCurrency(data.endingCashBalance)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Tax Summary Display Component
export const TaxSummaryDisplay: React.FC<{ data?: TaxSummary }> = ({ data }) => {
  if (!data) return <div>No tax summary data available</div>;
  
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold">Tax Summary</h2>
        <p className="text-gray-600">Year: {data.year}</p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border-collapse">
          <tbody>
            {/* PPN Section */}
            <tr className="bg-blue-50">
              <td colSpan={3} className="px-4 py-2 font-semibold">PPN (Value Added Tax)</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Total Output VAT</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.ppn.totalOutput)}</td>
              <td className="border px-4 py-2"></td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Total Input VAT</td>
              <td className="border px-4 py-2 text-right text-red-600">({formatCurrency(data.ppn.totalInput)})</td>
              <td className="border px-4 py-2"></td>
            </tr>
            <tr className="bg-gray-100">
              <td className="border px-4 py-2 pl-4 font-semibold">Net VAT Payable</td>
              <td className="border px-4 py-2 text-right font-semibold">{formatCurrency(data.ppn.netPayable)}</td>
              <td className="border px-4 py-2 text-center">
                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                  data.ppn.filingStatus === 'Filed' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {data.ppn.filingStatus}
                </span>
              </td>
            </tr>
            
            {/* PPh 21 (Income Tax) Section */}
            <tr className="bg-blue-50">
              <td colSpan={3} className="px-4 py-2 font-semibold">PPh 21 (Income Tax)</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Total Gross Salary</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.pph21.totalGrossSalary)}</td>
              <td className="border px-4 py-2 text-center" rowSpan={6}>
                Employee Count: {data.pph21.employeeCount}
              </td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Total Deductions</td>
              <td className="border px-4 py-2 text-right text-red-600">({formatCurrency(data.pph21.totalDeductions)})</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">Taxable Income</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.pph21.taxableIncome)}</td>
            </tr>
            <tr className="bg-gray-100">
              <td className="border px-4 py-2 pl-4 font-semibold">Income Tax Payable</td>
              <td className="border px-4 py-2 text-right font-semibold">{formatCurrency(data.pph21.taxPayable)}</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-4">Filing Status</td>
              <td className="border px-4 py-2 text-center">
                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                  data.pph21.filingStatus === 'Filed' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {data.pph21.filingStatus}
                </span>
              </td>
            </tr>
            
            {/* Other Taxes */}
            <tr className="bg-blue-50">
              <td colSpan={3} className="px-4 py-2 font-semibold">Other Taxes</td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">PPh 23 (Withholding Tax)</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.otherTaxes.pph23)}</td>
              <td className="border px-4 py-2"></td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">PPh 25 (Corporate Tax Installment)</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.otherTaxes.pph25)}</td>
              <td className="border px-4 py-2"></td>
            </tr>
            <tr>
              <td className="border px-4 py-2 pl-8">PPh 4(2) (Final Tax)</td>
              <td className="border px-4 py-2 text-right">{formatCurrency(data.otherTaxes.pph4ayat2)}</td>
              <td className="border px-4 py-2"></td>
            </tr>
            
            {/* Total Tax Payable */}
            <tr className="bg-blue-100">
              <td className="border px-4 py-2 font-bold">Total Tax Payable</td>
              <td className="border px-4 py-2 text-right font-bold">{formatCurrency(data.totalTaxPayable)}</td>
              <td className="border px-4 py-2"></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

// All Reports Display Component
export const AllReportsDisplay: React.FC<{ reportData: ReportData }> = ({ reportData }) => {
  return (
    <div className="space-y-12">
      {reportData.incomeStatement && (
        <>
          <IncomeStatementDisplay data={reportData.incomeStatement} />
          <hr className="border-gray-300" />
        </>
      )}
      
      {reportData.balanceSheet && (
        <>
          <BalanceSheetDisplay data={reportData.balanceSheet} />
          <hr className="border-gray-300" />
        </>
      )}
      
      {reportData.cashFlow && (
        <>
          <CashFlowDisplay data={reportData.cashFlow} />
          <hr className="border-gray-300" />
        </>
      )}
      
      {reportData.taxSummary && (
        <TaxSummaryDisplay data={reportData.taxSummary} />
      )}
      
      {!reportData.incomeStatement && !reportData.balanceSheet && 
       !reportData.cashFlow && !reportData.taxSummary && (
        <div className="text-center py-8 text-gray-500">
          No report data available
        </div>
      )}
    </div>
  );
};
