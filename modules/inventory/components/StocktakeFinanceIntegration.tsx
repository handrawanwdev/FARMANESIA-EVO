import React, { useState, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Table, 
  TableBody, 
  TableCaption, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { useToast } from '@/components/ui/use-toast';
import { 
  FaMoneyBillWave, 
  FaChartLine, 
  FaCalendarCheck, 
  FaRegCheckCircle, 
  FaExclamationTriangle,
  FaFileInvoiceDollar
} from 'react-icons/fa';
import { 
  registerFinanceJournalEntry,
  StocktakeFinanceData
} from '../services/stocktake-integration-service';
import { StocktakeItem, StocktakeSession } from '../services/stocktake-service';
import { formatRupiah } from '@/lib/utils';
import Link from 'next/link';

interface StocktakeFinanceIntegrationProps {
  stocktakeSession: StocktakeSession;
  isCompleted: boolean;
  onFinanceUpdateComplete?: () => void;
}

const StocktakeFinanceIntegration: React.FC<StocktakeFinanceIntegrationProps> = ({
  stocktakeSession,
  isCompleted,
  onFinanceUpdateComplete
}) => {
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [processStatus, setProcessStatus] = useState<'idle' | 'processing' | 'completed' | 'error'>('idle');
  const [financeData, setFinanceData] = useState<StocktakeFinanceData | null>(null);

  // Hitung estimasi nilai finansial dari selisih
  const calculateEstimatedValue = () => {
    const variantItems = stocktakeSession.items.filter(item => item.hasVariance);
    
    if (variantItems.length === 0) {
      return { 
        totalVariance: 0, 
        positiveVariance: 0, 
        negativeVariance: 0,
        totalItems: 0
      };
    }
    
    // Data dummy untuk nilai barang (harga rata-rata per item)
    const averageItemValue = 45000;
    
    let positiveVariance = 0;
    let negativeVariance = 0;
    
    variantItems.forEach(item => {
      const itemValue = averageItemValue * Math.abs(item.variance);
      
      if (item.variance > 0) {
        positiveVariance += itemValue;
      } else {
        negativeVariance += itemValue;
      }
    });
    
    return {
      totalVariance: positiveVariance - negativeVariance,
      positiveVariance,
      negativeVariance,
      totalItems: variantItems.length
    };
  };

  // Proses jurnal keuangan untuk stock opname
  const processFinanceJournal = async () => {
    if (!isCompleted) {
      toast({
        title: "Stock Opname Belum Selesai",
        description: "Selesaikan proses stock opname terlebih dahulu",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);
    setProcessStatus('processing');

    try {
      const financeEntryData = await registerFinanceJournalEntry(stocktakeSession);
      setFinanceData(financeEntryData);
      setProcessStatus('completed');
      
      toast({
        title: "Jurnal Keuangan Berhasil Dibuat",
        description: "Data keuangan telah berhasil diperbarui berdasarkan hasil stock opname",
      });
      
      if (onFinanceUpdateComplete) onFinanceUpdateComplete();
    } catch (error) {
      console.error('Error processing finance journal:', error);
      setProcessStatus('error');
      
      toast({
        title: "Pembuatan Jurnal Gagal",
        description: "Terjadi kesalahan saat membuat jurnal keuangan",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const estimatedValue = calculateEstimatedValue();

  return (
    <Card className="w-full">
      <CardHeader className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center">
              <FaMoneyBillWave className="mr-2" /> Integrasi Keuangan Stock Opname
            </CardTitle>
            <CardDescription className="text-white text-opacity-90 mt-1">
              Dampak finansial dan pencatatan jurnal dari hasil stock opname
            </CardDescription>
          </div>
          <Badge variant="outline" className="bg-white text-blue-600 border-none px-3 py-1">
            {processStatus === 'completed' ? 'Tercatat' : 'Belum Tercatat'}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="pt-4">
        {processStatus === 'processing' && (
          <Alert className="mb-4 bg-blue-50 border-blue-200">
            <FaFileInvoiceDollar className="h-4 w-4 text-blue-600" />
            <AlertTitle className="text-blue-600">Memproses Jurnal Keuangan</AlertTitle>
            <AlertDescription>
              Sedang memproses jurnal keuangan berdasarkan data stock opname...
            </AlertDescription>
          </Alert>
        )}
        
        {processStatus === 'error' && (
          <Alert variant="destructive" className="mb-4">
            <FaExclamationTriangle className="h-4 w-4" />
            <AlertTitle>Pembuatan Jurnal Gagal</AlertTitle>
            <AlertDescription>
              Terjadi kesalahan saat membuat jurnal keuangan. Silakan coba lagi.
            </AlertDescription>
          </Alert>
        )}
        
        {processStatus === 'completed' && financeData && (
          <Alert className="mb-4 bg-green-50 border-green-200">
            <FaRegCheckCircle className="h-4 w-4 text-green-600" />
            <AlertTitle className="text-green-600">Jurnal Keuangan Berhasil Dibuat</AlertTitle>
            <AlertDescription>
              Data keuangan telah berhasil diperbarui dengan ID jurnal {financeData.stocktakeId}.
              <span className="block text-sm text-gray-500 mt-1">
                Dibuat pada: {financeData.createdAt.toLocaleString('id-ID')}
              </span>
            </AlertDescription>
          </Alert>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-md font-medium text-gray-700">Total Selisih Nilai</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-2xl font-bold ${estimatedValue.totalVariance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatRupiah(estimatedValue.totalVariance)}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Berdasarkan {estimatedValue.totalItems} item dengan selisih
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-md font-medium text-gray-700">Selisih Positif</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-600">
                {formatRupiah(estimatedValue.positiveVariance)}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Kelebihan stok fisik
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-md font-medium text-gray-700">Selisih Negatif</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-red-600">
                {formatRupiah(estimatedValue.negativeVariance)}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Kekurangan stok fisik
              </p>
            </CardContent>
          </Card>
        </div>
        
        {processStatus === 'completed' && financeData && (
          <div className="space-y-4 mt-4">
            <div>
              <h3 className="text-lg font-medium">Detail Jurnal Keuangan</h3>
              <p className="text-sm text-gray-500 mt-1">
                Berikut adalah pencatatan jurnal yang dibuat berdasarkan hasil stock opname
              </p>
            </div>
            
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Akun</TableHead>
                  <TableHead>Deskripsi</TableHead>
                  <TableHead className="text-right">Debit</TableHead>
                  <TableHead className="text-right">Kredit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {financeData.affectedAccounts.map((account, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{account.accountId}</TableCell>
                    <TableCell>{account.accountName}</TableCell>
                    <TableCell className="text-right">
                      {account.isDebit ? formatRupiah(account.amount) : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      {!account.isDebit ? formatRupiah(account.amount) : '-'}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-slate-50 font-medium">
                  <TableCell colSpan={2} className="text-right">Total</TableCell>
                  <TableCell className="text-right">
                    {formatRupiah(
                      financeData.affectedAccounts
                        .filter(a => a.isDebit)
                        .reduce((sum, a) => sum + a.amount, 0)
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatRupiah(
                      financeData.affectedAccounts
                        .filter(a => !a.isDebit)
                        .reduce((sum, a) => sum + a.amount, 0)
                    )}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
      
      <CardFooter className="flex justify-between border-t bg-slate-50 px-6 py-3">
        <Link href="/finance" passHref>
          <Button variant="outline">
            <FaChartLine className="mr-2 h-4 w-4" />
            Lihat Laporan Keuangan
          </Button>
        </Link>
        
        <Button
          onClick={processFinanceJournal}
          disabled={isProcessing || processStatus === 'completed' || !isCompleted}
          className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white"
        >
          <FaFileInvoiceDollar className="mr-2 h-4 w-4" />
          {isProcessing ? 'Memproses...' : 'Buat Jurnal Keuangan'}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default StocktakeFinanceIntegration;
