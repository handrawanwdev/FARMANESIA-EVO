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
  FaSyncAlt, 
  FaExclamationTriangle, 
  FaCheck, 
  FaShoppingCart, 
  FaRegChartBar 
} from 'react-icons/fa';
import { 
  getPOSStockData, 
  updatePOSStock, 
  POSStockData 
} from '../services/stocktake-integration-service';
import { StocktakeItem } from '../services/stocktake-service';
import { Progress } from '@/components/ui/progress';

interface StocktakePosIntegrationProps {
  stocktakeItems: StocktakeItem[];
  isCompleted: boolean;
  onStockUpdateComplete?: () => void;
}

const StocktakePosIntegration: React.FC<StocktakePosIntegrationProps> = ({
  stocktakeItems,
  isCompleted,
  onStockUpdateComplete
}) => {
  const { toast } = useToast();
  const [posStockData, setPosStockData] = useState<POSStockData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'completed' | 'error'>('idle');
  const [syncProgress, setSyncProgress] = useState(0);
  const [lastSyncDate, setLastSyncDate] = useState<Date | null>(null);

  // Mendapatkan data stok dari modul POS
  const fetchPOSStockData = async () => {
    setIsLoading(true);
    try {
      // Dapatkan product IDs dari stocktake items
      const productIds = stocktakeItems.map(item => item.productId);
      const stockData = await getPOSStockData(productIds);
      setPosStockData(stockData);
    } catch (error) {
      console.error('Error fetching POS stock data:', error);
      toast({
        title: "Gagal Mengambil Data POS",
        description: "Terjadi kesalahan saat mengambil data stok dari POS",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Sinkronisasi data stocktake ke POS
  const syncStocktakeToPOS = async () => {
    if (!isCompleted) {
      toast({
        title: "Stock Opname Belum Selesai",
        description: "Selesaikan proses stock opname terlebih dahulu",
        variant: "destructive"
      });
      return;
    }

    setSyncStatus('syncing');
    setSyncProgress(0);

    try {
      // Filter hanya item dengan selisih
      const itemsWithVariance = stocktakeItems.filter(item => item.hasVariance);
      
      if (itemsWithVariance.length === 0) {
        toast({
          title: "Tidak Ada Perubahan",
          description: "Tidak ada item dengan selisih stok yang perlu disinkronkan",
        });
        setSyncStatus('completed');
        setSyncProgress(100);
        setLastSyncDate(new Date());
        if (onStockUpdateComplete) onStockUpdateComplete();
        return;
      }

      // Simulasi progress
      const progressInterval = setInterval(() => {
        setSyncProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 300);

      // Update stok di POS
      const success = await updatePOSStock(itemsWithVariance);
      
      clearInterval(progressInterval);
      
      if (success) {
        setSyncStatus('completed');
        setSyncProgress(100);
        setLastSyncDate(new Date());
        
        toast({
          title: "Sinkronisasi Berhasil",
          description: `${itemsWithVariance.length} item telah berhasil disinkronkan ke POS`,
          variant: "default"
        });
        
        if (onStockUpdateComplete) onStockUpdateComplete();
      } else {
        setSyncStatus('error');
        setSyncProgress(0);
        
        toast({
          title: "Sinkronisasi Gagal",
          description: "Gagal menyinkronkan data ke POS",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error syncing stocktake to POS:', error);
      setSyncStatus('error');
      setSyncProgress(0);
      
      toast({
        title: "Sinkronisasi Gagal",
        description: "Terjadi kesalahan saat menyinkronkan data ke POS",
        variant: "destructive"
      });
    }
  };

  // Load POS stock data when component mounts or stocktakeItems change
  useEffect(() => {
    if (stocktakeItems.length > 0) {
      fetchPOSStockData();
    }
  }, [stocktakeItems]);

  // Calculate items that need attention (variance between POS and stocktake)
  const getItemsNeedingAttention = () => {
    if (!posStockData.length || !stocktakeItems.length) return [];

    // Map stocktake items to their corresponding POS items and find mismatches
    return stocktakeItems
      .filter(stocktakeItem => stocktakeItem.hasVariance)
      .map(stocktakeItem => {
        const posItem = posStockData.find(item => item.productId === stocktakeItem.productId);
        
        if (!posItem) return null;
        
        return {
          productId: stocktakeItem.productId,
          productName: stocktakeItem.productName,
          stocktakeQuantity: stocktakeItem.physicalStock,
          posQuantity: posItem.quantity,
          difference: stocktakeItem.physicalStock - posItem.quantity,
          needsSync: stocktakeItem.physicalStock !== posItem.quantity
        };
      })
      .filter(Boolean);
  };

  const itemsNeedingAttention = getItemsNeedingAttention();
  
  return (
    <Card className="w-full">
      <CardHeader className="bg-gradient-to-r from-orange-500 to-amber-500 text-white pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center">
              <FaShoppingCart className="mr-2" /> Integrasi Stock Opname dengan POS
            </CardTitle>
            <CardDescription className="text-white text-opacity-90 mt-1">
              Sinkronisasi data stock opname dengan sistem point of sale
            </CardDescription>
          </div>
          <Badge variant="outline" className="bg-white text-orange-600 border-none px-3 py-1">
            {syncStatus === 'completed' ? 'Tersinkronisasi' : 'Belum Sinkron'}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="pt-4">
        {syncStatus === 'syncing' && (
          <div className="mb-4">
            <p className="text-sm text-gray-500 mb-2">Sinkronisasi data ke POS...</p>
            <Progress value={syncProgress} className="h-2 mb-2" />
          </div>
        )}
        
        {syncStatus === 'error' && (
          <Alert variant="destructive" className="mb-4">
            <FaExclamationTriangle className="h-4 w-4" />
            <AlertTitle>Sinkronisasi Gagal</AlertTitle>
            <AlertDescription>
              Terjadi kesalahan saat menyinkronkan data. Silakan coba lagi.
            </AlertDescription>
          </Alert>
        )}
        
        {syncStatus === 'completed' && (
          <Alert className="mb-4 bg-green-50 border-green-200">
            <FaCheck className="h-4 w-4 text-green-600" />
            <AlertTitle className="text-green-600">Sinkronisasi Berhasil</AlertTitle>
            <AlertDescription>
              Data stock opname telah berhasil disinkronkan dengan sistem POS.
              {lastSyncDate && (
                <span className="block text-sm text-gray-500 mt-1">
                  Terakhir disinkronkan: {lastSyncDate.toLocaleString('id-ID')}
                </span>
              )}
            </AlertDescription>
          </Alert>
        )}
        
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-medium">Status Sinkronisasi Stok</h3>
            <p className="text-sm text-gray-500 mt-1">
              Berikut adalah perbandingan stok pada stock opname dengan sistem POS
            </p>
          </div>
          
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produk</TableHead>
                <TableHead className="text-right">Stok Fisik</TableHead>
                <TableHead className="text-right">Stok POS</TableHead>
                <TableHead className="text-right">Selisih</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-4">
                    Memuat data stok dari POS...
                  </TableCell>
                </TableRow>
              ) : itemsNeedingAttention.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-4">
                    Tidak ada perbedaan data yang perlu disinkronkan.
                  </TableCell>
                </TableRow>
              ) : (
                itemsNeedingAttention.map((item: any) => (
                  <TableRow key={item.productId}>
                    <TableCell>{item.productName}</TableCell>
                    <TableCell className="text-right">{item.stocktakeQuantity}</TableCell>
                    <TableCell className="text-right">{item.posQuantity}</TableCell>
                    <TableCell className={`text-right font-medium ${item.difference < 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {item.difference > 0 ? `+${item.difference}` : item.difference}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={item.needsSync ? "outline" : "default"}
                        className={item.needsSync ? "border-amber-500 text-amber-600" : "bg-green-100 text-green-600"}
                      >
                        {item.needsSync ? 'Perlu Sinkronisasi' : 'Sesuai'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      
      <CardFooter className="flex justify-between border-t bg-slate-50 px-6 py-3">
        <Button
          variant="outline"
          onClick={fetchPOSStockData}
          disabled={isLoading || syncStatus === 'syncing'}
        >
          <FaSyncAlt className="mr-2 h-4 w-4" />
          Refresh Data POS
        </Button>
        
        <Button
          onClick={syncStocktakeToPOS}
          disabled={isLoading || syncStatus === 'syncing' || !isCompleted}
          className="bg-gradient-to-r from-orange-500 to-amber-500 text-white"
        >
          <FaSyncAlt className="mr-2 h-4 w-4" />
          {syncStatus === 'syncing' ? 'Sedang Sinkronisasi...' : 'Sinkronkan ke POS'}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default StocktakePosIntegration;
