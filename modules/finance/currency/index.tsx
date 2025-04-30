import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '../../../components/ui/card';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '../../../components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Label } from '../../../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { 
  FaEdit, 
  FaTrash, 
  FaPlus, 
  FaSync, 
  FaExchangeAlt,
  FaGlobe
} from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import { 
  getCurrencies, 
  createCurrency, 
  updateCurrency, 
  deleteCurrency, 
  convertCurrency,
  CurrencyInput,
  CurrencyConversionInput 
} from '../../../services/currencyService';

// Types
interface Currency {
  id: string;
  code: string;
  name: string;
  symbol: string;
  rate: number;
  isDefault: boolean;
  lastUpdated: string;
}

interface ExchangeRate {
  from: string;
  to: string;
  rate: number;
  date: string;
}

const CurrencyModule: React.FC = () => {
  const router = useRouter();
  
  // States
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Form states
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [currentCurrency, setCurrentCurrency] = useState<Currency | null>(null);
  
  // Converter states
  const [fromCurrency, setFromCurrency] = useState<string>('');
  const [toCurrency, setToCurrency] = useState<string>('');
  const [amount, setAmount] = useState<number>(1);
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null);
  const [conversionRate, setConversionRate] = useState<number | null>(null);
  const [conversionLoading, setConversionLoading] = useState<boolean>(false);
  const [conversionError, setConversionError] = useState<string | null>(null);
  
  // Fetch currencies on mount
  useEffect(() => {
    fetchCurrencies();
  }, []);
  
  const fetchCurrencies = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getCurrencies();
      setCurrencies(data);
      
      // Set default values for converter if currencies are loaded
      if (data.length >= 2) {
        setFromCurrency(data[0].code);
        setToCurrency(data[1].code);
      }
    } catch (err) {
      console.error('Error fetching currencies:', err);
      setError('Failed to load currencies');
    } finally {
      setLoading(false);
    }
  };
  
  const handleAddCurrency = async (formData: CurrencyInput) => {
    try {
      setLoading(true);
      setError(null);
      await createCurrency(formData);
      setIsFormOpen(false);
      fetchCurrencies(); // Refresh the list
    } catch (err) {
      console.error('Error adding currency:', err);
      setError('Failed to add currency');
    } finally {
      setLoading(false);
    }
  };
  
  const handleUpdateCurrency = async (formData: CurrencyInput) => {
    if (!currentCurrency) return;
    
    try {
      setLoading(true);
      setError(null);
      await updateCurrency(currentCurrency.id, formData);
      setIsFormOpen(false);
      setIsEditMode(false);
      setCurrentCurrency(null);
      fetchCurrencies(); // Refresh the list
    } catch (err) {
      console.error('Error updating currency:', err);
      setError('Failed to update currency');
    } finally {
      setLoading(false);
    }
  };
  
  const handleDeleteCurrency = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await deleteCurrency(id);
      fetchCurrencies(); // Refresh the list
    } catch (err) {
      console.error('Error deleting currency:', err);
      setError('Failed to delete currency');
    } finally {
      setLoading(false);
    }
  };
  
  const handleConvert = async () => {
    if (!fromCurrency || !toCurrency || !amount) {
      setConversionError('Please fill all fields');
      return;
    }
    
    try {
      setConversionLoading(true);
      setConversionError(null);
      
      const conversionData: CurrencyConversionInput = {
        fromCurrency,
        toCurrency,
        amount
      };
      
      const result = await convertCurrency(conversionData);
      if (result) {
        setConvertedAmount(result.convertedAmount);
        setConversionRate(result.rate);
      }
    } catch (err) {
      console.error('Error converting currency:', err);
      setConversionError('Failed to convert currency');
    } finally {
      setConversionLoading(false);
    }
  };

  return (
    <div className="container px-4 py-6 mx-auto max-w-7xl">
      <Card className="border-red-100 shadow-sm bg-white mb-6">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-bold text-gray-800">Currency Management</CardTitle>
            <div className="space-x-2">
              <Button 
                onClick={fetchCurrencies} 
                variant="outline" 
                className="border-red-100 hover:bg-red-50 text-red-600 hover:text-red-700"
              >
                <FaSync className="mr-2" />
                Sync Rates
              </Button>
              <Button 
                onClick={() => setIsFormOpen(true)}
                className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
              >
                <FaPlus className="mr-2" />
                Add Currency
              </Button>
            </div>
          </div>
          <CardDescription className="text-gray-500">
            Manage currencies and exchange rates for your pharmacy
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <Tabs defaultValue="currencies">
            <TabsList className="mb-4 bg-gray-100">
              <TabsTrigger 
                value="currencies"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
              >
                Currencies
              </TabsTrigger>
              <TabsTrigger 
                value="converter"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
              >
                Currency Converter
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="currencies" className="mt-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Symbol</TableHead>
                    <TableHead>Exchange Rate</TableHead>
                    <TableHead>Last Updated</TableHead>
                    <TableHead>Default</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currencies.map(currency => (
                    <TableRow key={currency.id}>
                      <TableCell className="font-medium">{currency.code}</TableCell>
                      <TableCell>{currency.name}</TableCell>
                      <TableCell>{currency.symbol}</TableCell>
                      <TableCell>
                        {currency.isDefault ? 'Base Rate' : currency.rate.toFixed(6)}
                      </TableCell>
                      <TableCell>{currency.lastUpdated}</TableCell>
                      <TableCell>
                        {currency.isDefault ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Default
                          </span>
                        ) : (
                          <Button 
                            onClick={() => handleSetDefault(currency.id)}
                            variant="outline" 
                            className="text-xs h-7 border-gray-200"
                          >
                            Set Default
                          </Button>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button 
                            onClick={() => handleEditCurrency(currency)}
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 text-yellow-600"
                          >
                            <FaEdit className="h-4 w-4" />
                          </Button>
                          <Button 
                            onClick={() => handleDeleteCurrency(currency.id)}
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 text-red-600"
                            disabled={currency.isDefault}
                          >
                            <FaTrash className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
            
            <TabsContent value="converter" className="mt-0">
              <Card className="border border-red-100">
                <CardHeader>
                  <CardTitle className="text-xl text-gray-800">Currency Converter</CardTitle>
                  <CardDescription>Convert amounts between different currencies</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="amount">Amount</Label>
                        <Input 
                          id="amount"
                          type="number"
                          value={amount}
                          onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                          className="mt-1"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="from">From Currency</Label>
                        <Select
                          value={fromCurrency}
                          onValueChange={setFromCurrency}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue placeholder="Select currency" />
                          </SelectTrigger>
                          <SelectContent>
                            {currencies.map(currency => (
                              <SelectItem key={currency.code} value={currency.code}>
                                {currency.code} - {currency.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label htmlFor="to">To Currency</Label>
                        <Select
                          value={toCurrency}
                          onValueChange={setToCurrency}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue placeholder="Select currency" />
                          </SelectTrigger>
                          <SelectContent>
                            {currencies.map(currency => (
                              <SelectItem key={currency.code} value={currency.code}>
                                {currency.code} - {currency.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <Button 
                        onClick={handleConvert}
                        className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
                      >
                        <FaExchangeAlt className="mr-2" />
                        Convert
                      </Button>
                    </div>
                    
                    <div className="flex items-center justify-center h-full bg-gray-50 rounded-lg p-6">
                      {convertedAmount !== null && (
                        <div className="text-center">
                          <div className="text-gray-500 mb-2">Result</div>
                          <div className="text-3xl font-bold text-orange-600">
                            {currencies.find(c => c.code === toCurrency)?.symbol}{' '}
                            {convertedAmount.toLocaleString('id-ID', { 
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2
                            })}
                          </div>
                          <div className="text-sm text-gray-500 mt-2">
                            1 {fromCurrency} = {currencies.find(c => c.code === fromCurrency)?.rate} {currencies.find(c => c.code === 'IDR')?.code}
                          </div>
                        </div>
                      )}
                      {convertedAmount === null && (
                        <div className="text-center text-gray-400">
                          <FaGlobe className="mx-auto h-10 w-10 mb-2" />
                          <p>Enter values and click Convert to see results</p>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      
      {/* Add/Edit Currency Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{isEditMode ? 'Edit Currency' : 'Add New Currency'}</DialogTitle>
            <DialogDescription>
              {isEditMode ? 'Update currency details' : 'Enter details for the new currency'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="code" className="text-right">
                Code
              </Label>
              <Input
                id="code"
                value={currentCurrency?.code || ''}
                onChange={(e) => setCurrentCurrency({...currentCurrency, code: e.target.value})}
                className="col-span-3"
                maxLength={3}
                disabled={isEditMode}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                value={currentCurrency?.name || ''}
                onChange={(e) => setCurrentCurrency({...currentCurrency, name: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="symbol" className="text-right">
                Symbol
              </Label>
              <Input
                id="symbol"
                value={currentCurrency?.symbol || ''}
                onChange={(e) => setCurrentCurrency({...currentCurrency, symbol: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="rate" className="text-right">
                Exchange Rate
              </Label>
              <Input
                id="rate"
                type="number"
                step="0.000001"
                value={currentCurrency?.rate || 1}
                onChange={(e) => setCurrentCurrency({...currentCurrency, rate: parseFloat(e.target.value) || 0})}
                className="col-span-3"
                disabled={currentCurrency?.isDefault}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsFormOpen(false)}
              className="border-red-100 hover:bg-red-50 text-red-600"
            >
              Cancel
            </Button>
            <Button 
              onClick={isEditMode ? () => handleUpdateCurrency(currentCurrency as CurrencyInput) : () => handleAddCurrency(currentCurrency as CurrencyInput)}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
            >
              {isEditMode ? 'Update' : 'Add'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CurrencyModule;
