import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

interface FinanceSummaryProps {
  summary: {
    totalIncome: number;
    totalExpense: number;
    balance: string;
    pendingTransactions: number;
  };
}

export function FinanceSummary({ summary }: FinanceSummaryProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const stats = [
    {
      title: 'Total Pemasukan',
      value: formatCurrency(summary.totalIncome),
      icon: Icons.arrowUpCircle,
      className: 'text-green-600',
      trend: 'naik',
    },
    {
      title: 'Total Pengeluaran',
      value: formatCurrency(summary.totalExpense),
      icon: Icons.arrowDownCircle,
      className: 'text-red-600',
      trend: 'turun',
    },
    {
      title: 'Saldo',
      value: formatCurrency(parseFloat(summary.balance)),
      icon: Icons.wallet,
      className: 'text-blue-600',
      trend: 'netral',
    },
    {
      title: 'Menunggu Konfirmasi',
      value: summary.pendingTransactions,
      icon: Icons.clock,
      className: 'text-amber-600',
      trend: 'netral',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon className={cn('h-4 w-4', stat.className)} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">
              {stat.trend === 'naik' && 'Naik 12% dari bulan lalu'}
              {stat.trend === 'turun' && 'Turun 5% dari bulan lalu'}
              {stat.trend === 'netral' && 'Bulan ini'}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
