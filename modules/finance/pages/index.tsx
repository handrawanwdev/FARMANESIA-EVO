import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { financeService } from '@/services/finance.service';
import { TransactionList } from '../components/tables/TransactionsTable';
import { FinanceSummary } from '../components/widgets/FinanceSummary';

export default function FinanceDashboard() {
  const { data: session } = useSession();
  const [summary, setSummary] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Fetch summary
      const summaryData = await financeService.getFinanceSummary(session?.user.tenantId);
      setSummary(summaryData);
      
      // Fetch recent transactions
      const transactionsData = await financeService.getTransactions({
        limit: 10,
        page: 1,
        orderBy: 'date',
        orderDir: 'DESC',
      });
      setTransactions(transactionsData.data || []);
      
    } catch (err) {
      console.error('Error fetching finance data:', err);
      setError('Gagal memuat data keuangan. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user?.tenantId) {
      fetchData();
    }
  }, [session]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Icons.spinner className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-4">{error}</p>
        <Button onClick={fetchData}>
          <Icons.refresh className="mr-2 h-4 w-4" />
          Muat Ulang
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard Keuangan</h1>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm">
            <Icons.download className="mr-2 h-4 w-4" />
            Ekspor
          </Button>
          <Button size="sm">
            <Icons.plus className="mr-2 h-4 w-4" />
            Transaksi Baru
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && <FinanceSummary summary={summary} />}

      {/* Recent Transactions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Transaksi Terbaru</CardTitle>
          <Button variant="ghost" size="sm" className="text-sm text-muted-foreground">
            Lihat Semua
          </Button>
        </CardHeader>
        <CardContent>
          <TransactionList transactions={transactions} />
        </CardContent>
      </Card>
    </div>
  );
}
