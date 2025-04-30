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

// Mock data - would be replaced with API calls
const initialCurrencies: Currency[] = [
  { 
    id: '1', 
    code: 'IDR', 
    name: 'Indonesian Rupiah', 
    symbol: 'Rp', 
    rate: 1, 
    isDefault: true,
    lastUpdated: '2025-04-30'
  },
  { 
    id: '2', 
    code: 'USD', 
    name: 'US Dollar', 
    symbol: '$', 
    rate: 0.000064, 
    isDefault: false,
    lastUpdated: '2025-04-30' 
  },
  { 
    id: '3', 
    code: 'EUR', 
    name: 'Euro', 
    symbol: '€', 
    rate: 0.000060, 
    isDefault: false,
    lastUpdated: '2025-04-30'
  },
  { 
    id: '4', 
    code: 'SGD', 
    name: 'Singapore Dollar', 
    symbol: 'S$', 
    rate: 0.000086, 
    isDefault: false,
    lastUpdated: '2025-04-30'
  },
];

// Main component
const CurrencyModule: React.FC = () => {
  const router = useRouter();
  
  // States
  const [currencies, setCurrencies] = useState<Currency[]>(initialCurrencies);
  const [formState, setFormState] = useState<Partial<Currency>>({
    code: '',
    name: '',
    symbol: '',
    rate: 1,
  });
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [conversionFrom, setConversionFrom] = useState<string>('IDR');
  const [conversionTo, setConversionTo] = useState<string>('USD');
  const [conversionAmount, setConversionAmount] = useState<number>(100000);
  const [conversionResult, setConversionResult] = useState<number | null>(null);

  // Handlers
  const handleAddCurrency = () => {
    setIsEditing(false);
    setFormState({
      code: '',
      name: '',
      symbol: '',
      rate: 1,
    });
    setOpenDialog(true);
  };

  const handleEditCurrency = (currency: Currency) => {
    setIsEditing(true);
    setFormState(currency);
    setOpenDialog(true);
  };

  const handleDeleteCurrency = (id: string) => {
    if (!currencies.find(c => c.id === id)?.isDefault) {
      setCurrencies(currencies.filter(c => c.id !== id));
      toast.success('Currency deleted successfully');
    } else {
      toast.error('Cannot delete default currency');
    }
  };

  const handleSetDefault = (id: string) => {
    setCurrencies(currencies.map(c => ({
      ...c,
      isDefault: c.id === id
    })));
    toast.success('Default currency updated');
  };

  const handleSaveCurrency = () => {
    if (!formState.code || !formState.name || !formState.symbol) {
      toast.error('Please fill in all fields');
      return;
    }

    if (isEditing) {
      setCurrencies(currencies.map(c => (
        c.id === formState.id ? { ...c, ...formState } : c
      )));
      toast.success('Currency updated successfully');
    } else {
      const newId = (Math.max(...currencies.map(c => parseInt(c.id))) + 1).toString();
      setCurrencies([...currencies, {
        id: newId,
        code: formState.code!,
        name: formState.name!,
        symbol: formState.symbol!,
        rate: formState.rate || 1,
        isDefault: false,
        lastUpdated: new Date().toISOString().split('T')[0]
      }]);
      toast.success('Currency added successfully');
    }
    setOpenDialog(false);
  };

  const handleSyncRates = () => {
    // Simulate API call to update currency rates
    toast.success('Currency rates updated successfully');
    setCurrencies(currencies.map(c => ({
      ...c,
      lastUpdated: new Date().toISOString().split('T')[0]
    })));
  };

  const handleConvert = () => {
    const fromCurrency = currencies.find(c => c.code === conversionFrom);
    const toCurrency = currencies.find(c => c.code === conversionTo);
    
    if (fromCurrency && toCurrency) {
      // Convert to base rate (IDR) then to target currency
      const valueInIDR = fromCurrency.isDefault 
        ? conversionAmount 
        : conversionAmount / fromCurrency.rate;
      
      const result = toCurrency.isDefault 
        ? valueInIDR 
        : valueInIDR * toCurrency.rate;
      
      setConversionResult(result);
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
                onClick={handleSyncRates} 
                variant="outline" 
                className="border-red-100 hover:bg-red-50 text-red-600 hover:text-red-700"
              >
                <FaSync className="mr-2" />
                Sync Rates
              </Button>
              <Button 
                onClick={handleAddCurrency}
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
                          value={conversionAmount}
                          onChange={(e) => setConversionAmount(parseFloat(e.target.value) || 0)}
                          className="mt-1"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="from">From Currency</Label>
                        <Select
                          value={conversionFrom}
                          onValueChange={setConversionFrom}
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
                          value={conversionTo}
                          onValueChange={setConversionTo}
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
                      {conversionResult !== null && (
                        <div className="text-center">
                          <div className="text-gray-500 mb-2">Result</div>
                          <div className="text-3xl font-bold text-orange-600">
                            {currencies.find(c => c.code === conversionTo)?.symbol}{' '}
                            {conversionResult.toLocaleString('id-ID', { 
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2
                            })}
                          </div>
                          <div className="text-sm text-gray-500 mt-2">
                            1 {conversionFrom} = {currencies.find(c => c.code === conversionFrom)?.rate} {currencies.find(c => c.code === 'IDR')?.code}
                          </div>
                        </div>
                      )}
                      {conversionResult === null && (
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
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Edit Currency' : 'Add New Currency'}</DialogTitle>
            <DialogDescription>
              {isEditing ? 'Update currency details' : 'Enter details for the new currency'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="code" className="text-right">
                Code
              </Label>
              <Input
                id="code"
                value={formState.code}
                onChange={(e) => setFormState({...formState, code: e.target.value})}
                className="col-span-3"
                maxLength={3}
                disabled={isEditing}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                value={formState.name}
                onChange={(e) => setFormState({...formState, name: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="symbol" className="text-right">
                Symbol
              </Label>
              <Input
                id="symbol"
                value={formState.symbol}
                onChange={(e) => setFormState({...formState, symbol: e.target.value})}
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
                value={formState.rate}
                onChange={(e) => setFormState({...formState, rate: parseFloat(e.target.value) || 0})}
                className="col-span-3"
                disabled={formState.isDefault}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setOpenDialog(false)}
              className="border-red-100 hover:bg-red-50 text-red-600"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSaveCurrency}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
            >
              {isEditing ? 'Update' : 'Add'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CurrencyModule;
