import { useTransactions } from '../hooks/useTransactions';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useState, useEffect } from 'react';
import { TransactionWithTotal } from '../types';

export const SalesDashboard = () => {
  const { transactions, fetchTransactionsByDate } = useTransactions();
  const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month'>('day');
  const [chartData, setChartData] = useState<{name: string, sales: number}[]>([]);

  useEffect(() => {
    // Default to today's date
    const today = new Date().toISOString().split('T')[0];
    fetchTransactionsByDate(today);
  }, []);

  useEffect(() => {
    if (transactions.length > 0) {
      const data = processTransactionData(transactions, timeRange);
      setChartData(data);
    }
  }, [transactions, timeRange]);

  const processTransactionData = (transactions: TransactionWithTotal[], range: string) => {
    // Group transactions by time period
    const groups = transactions.reduce((acc, transaction) => {
      const date = new Date(transaction.createdAt);
      let key;
      
      if (range === 'day') {
        key = date.getHours();
      } else if (range === 'week') {
        key = date.getDay();
      } else {
        key = date.getDate();
      }

      acc[key] = (acc[key] || 0) + transaction.total;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(groups).map(([key, value]) => ({
      name: range === 'day' ? `${key}:00` : `Period ${key}`,
      sales: value as number
    }));
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-amber-800">Sales Analytics</h2>
        <div className="flex space-x-2">
          <button 
            onClick={() => setTimeRange('day')}
            className={`px-3 py-1 rounded ${timeRange === 'day' ? 'bg-amber-500 text-white' : 'bg-amber-100'}`}
          >
            Day
          </button>
          <button 
            onClick={() => setTimeRange('week')}
            className={`px-3 py-1 rounded ${timeRange === 'week' ? 'bg-amber-500 text-white' : 'bg-amber-100'}`}
          >
            Week
          </button>
          <button 
            onClick={() => setTimeRange('month')}
            className={`px-3 py-1 rounded ${timeRange === 'month' ? 'bg-amber-500 text-white' : 'bg-amber-100'}`}
          >
            Month
          </button>
        </div>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="sales" fill="#F59E0B" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="bg-amber-50 p-4 rounded-lg">
          <h3 className="text-amber-800 font-medium">Total Sales</h3>
          <p className="text-2xl font-bold">
            ${transactions.reduce((sum, t) => sum + t.total, 0).toFixed(2)}
          </p>
        </div>
        <div className="bg-amber-50 p-4 rounded-lg">
          <h3 className="text-amber-800 font-medium">Transactions</h3>
          <p className="text-2xl font-bold">{transactions.length}</p>
        </div>
        <div className="bg-amber-50 p-4 rounded-lg">
          <h3 className="text-amber-800 font-medium">Avg. Sale</h3>
          <p className="text-2xl font-bold">
            ${transactions.length > 0 
              ? (transactions.reduce((sum, t) => sum + t.total, 0) / transactions.length).toFixed(2)
              : '0.00'}
          </p>
        </div>
      </div>
    </div>
  );
};
