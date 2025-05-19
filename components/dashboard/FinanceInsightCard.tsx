import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { FaArrowUp, FaArrowDown, FaMoneyBillWave } from 'react-icons/fa';

interface FinanceInsightCardProps {
  financeData: {
    totalRevenue: number;
    totalExpenses: number;
    profit: number;
    cashflow: number;
    accounts: {
      receivable: number;
      payable: number;
    };
    monthlyData: {
      month: string;
      revenue: number;
      expenses: number;
    }[];
    topExpenseCategories: {
      category: string;
      amount: number;
      percentage: number;
    }[];
  };
  isLoading: boolean;
}

export const FinanceInsightCard: React.FC<FinanceInsightCardProps> = ({ financeData, isLoading }) => {
  // Format currency to IDR
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Calculate metrics
  const profitMargin = financeData.totalRevenue > 0 
    ? ((financeData.profit / financeData.totalRevenue) * 100).toFixed(1) 
    : '0';
    
  const expenseRatio = financeData.totalRevenue > 0 
    ? ((financeData.totalExpenses / financeData.totalRevenue) * 100).toFixed(1) 
    : '0';

  const revenueGrowth = financeData.monthlyData.length >= 2 
    ? ((financeData.monthlyData[financeData.monthlyData.length - 1].revenue - 
        financeData.monthlyData[financeData.monthlyData.length - 2].revenue) / 
        financeData.monthlyData[financeData.monthlyData.length - 2].revenue * 100).toFixed(1)
    : '0';

  return (
    <Card className="border-red-100 shadow-sm">
      <CardHeader className="pb-2 border-b border-red-100/30">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-xl font-bold flex items-center">
              <FaMoneyBillWave className="mr-2 text-red-600" />
              Insight Keuangan
            </CardTitle>
            <CardDescription>Analisis keuangan terintegrasi</CardDescription>
          </div>
          <div className="flex items-center space-x-2 text-sm">
            <span className={Number(revenueGrowth) >= 0 ? "text-green-600 flex items-center" : "text-red-600 flex items-center"}>
              {Number(revenueGrowth) >= 0 ? <FaArrowUp className="mr-1" /> : <FaArrowDown className="mr-1" />}
              {Math.abs(Number(revenueGrowth))}%
            </span>
            <span className="text-gray-500">dari bulan lalu</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        {isLoading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-20 bg-gray-200 rounded mb-4"></div>
            <div className="h-64 bg-gray-100 rounded"></div>
          </div>
        ) : !financeData ? (
          <div className="text-center py-8 px-4">
            <div className="text-xl font-medium text-gray-700 mb-2">Data keuangan belum tersedia</div>
            <p className="text-gray-600 mb-4">Belum ada data keuangan yang tersedia untuk ditampilkan.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gradient-to-br from-red-50 to-orange-50 p-4 rounded-lg">
                <div className="text-gray-600 text-sm mb-1">Total Pendapatan</div>
                <div className="text-red-700 font-bold text-xl">{formatCurrency(financeData.totalRevenue)}</div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-orange-50 p-4 rounded-lg">
                <div className="text-gray-600 text-sm mb-1">Total Pengeluaran</div>
                <div className="text-red-700 font-bold text-xl">{formatCurrency(financeData.totalExpenses)}</div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-orange-50 p-4 rounded-lg">
                <div className="text-gray-600 text-sm mb-1">Profit</div>
                <div className="text-red-700 font-bold text-xl">{formatCurrency(financeData.profit)}</div>
                <div className="text-sm text-gray-500">Margin: {profitMargin}%</div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-orange-50 p-4 rounded-lg">
                <div className="text-gray-600 text-sm mb-1">Cashflow</div>
                <div className="text-red-700 font-bold text-xl">{formatCurrency(financeData.cashflow)}</div>
              </div>
            </div>

            <div className="mb-6">
              <div className="text-gray-700 mb-2 font-medium">Tren Pendapatan & Pengeluaran</div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={financeData.monthlyData}
                    margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                  >
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                      </linearGradient>
                      <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f97316" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#f97316" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis 
                      tickFormatter={(value) => new Intl.NumberFormat('id-ID', {
                        style: 'currency',
                        currency: 'IDR',
                        notation: 'compact',
                        maximumFractionDigits: 1
                      }).format(value)}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value)}
                      labelFormatter={(label) => `Bulan: ${label}`}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="revenue" 
                      name="Pendapatan"
                      stroke="#ef4444" 
                      fillOpacity={1} 
                      fill="url(#colorRevenue)" 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="expenses" 
                      name="Pengeluaran"
                      stroke="#f97316" 
                      fillOpacity={1} 
                      fill="url(#colorExpenses)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="text-gray-700 mb-2 font-medium">Kategori Pengeluaran</div>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={financeData.topExpenseCategories}
                      layout="vertical"
                      margin={{ top: 5, right: 20, left: 60, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                      <XAxis 
                        type="number" 
                        tick={{ fontSize: 12 }}
                        tickFormatter={(value) => new Intl.NumberFormat('id-ID', {
                          style: 'currency',
                          currency: 'IDR',
                          notation: 'compact',
                          maximumFractionDigits: 1
                        }).format(value)}
                      />
                      <YAxis dataKey="category" type="category" tick={{ fontSize: 12 }} />
                      <Tooltip
                        formatter={(value: number) => formatCurrency(value)}
                        labelFormatter={(label) => `Kategori: ${label}`}
                      />
                      <Bar 
                        dataKey="amount" 
                        name="Jumlah"
                        fill="#ef4444" 
                        radius={[0, 4, 4, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              
              <div>
                <div className="text-gray-700 mb-2 font-medium">Akun Keuangan</div>
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-gradient-to-br from-red-50 to-orange-50">
                    <div className="text-gray-600 mb-1">Piutang (Accounts Receivable)</div>
                    <div className="text-xl font-bold text-red-600">{formatCurrency(financeData.accounts.receivable)}</div>
                    <div className="mt-1 text-sm text-gray-500">
                      Jumlah yang harus diterima dari pelanggan
                    </div>
                  </div>
                  
                  <div className="p-4 rounded-lg bg-gradient-to-br from-red-50 to-orange-50">
                    <div className="text-gray-600 mb-1">Hutang (Accounts Payable)</div>
                    <div className="text-xl font-bold text-red-600">{formatCurrency(financeData.accounts.payable)}</div>
                    <div className="mt-1 text-sm text-gray-500">
                      Jumlah yang harus dibayarkan kepada supplier
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default FinanceInsightCard;
