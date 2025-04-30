import React, { useState } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '../../../components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/table';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { FaFileExport, FaFileDownload, FaFilter, FaSearch, FaPlus, FaCheck, FaExclamationTriangle } from 'react-icons/fa';
import { TaxPPNSummary, TaxTransaction } from './TaxTypes';

// Mock data for PPN (VAT) transactions
const initialTransactions: TaxTransaction[] = [
  {
    id: '1',
    date: '2025-04-15',
    referenceNumber: 'INV-2025-0415-001',
    transactionType: 'sale',
    taxableAmount: 5000000,
    taxAmount: 550000,
    taxRate: 11,
    taxType: 'ppn',
    description: 'Sale of pharmaceutical products',
    isReported: true
  },
  {
    id: '2',
    date: '2025-04-18',
    referenceNumber: 'INV-2025-0418-003',
    transactionType: 'sale',
    taxableAmount: 3500000,
    taxAmount: 385000,
    taxRate: 11,
    taxType: 'ppn',
    description: 'Sale of medical supplies',
    isReported: true
  },
  {
    id: '3',
    date: '2025-04-20',
    referenceNumber: 'PO-2025-0420-002',
    transactionType: 'purchase',
    taxableAmount: 2800000,
    taxAmount: 308000,
    taxRate: 11,
    taxType: 'ppn',
    description: 'Purchase of inventory',
    isReported: false
  },
  {
    id: '4',
    date: '2025-04-22',
    referenceNumber: 'INV-2025-0422-005',
    transactionType: 'sale',
    taxableAmount: 7250000,
    taxAmount: 797500,
    taxRate: 11,
    taxType: 'ppn',
    description: 'Sale of prescription drugs',
    isReported: false
  },
  {
    id: '5',
    date: '2025-04-25',
    referenceNumber: 'PO-2025-0425-004',
    transactionType: 'purchase',
    taxableAmount: 4300000,
    taxAmount: 473000,
    taxRate: 11,
    taxType: 'ppn',
    description: 'Purchase of laboratory equipment',
    isReported: false
  }
];

const PPNComponent: React.FC = () => {
  // State for transactions and filters
  const [transactions, setTransactions] = useState<TaxTransaction[]>(initialTransactions);
  const [filteredTransactions, setFilteredTransactions] = useState<TaxTransaction[]>(initialTransactions);
  const [searchTerm, setSearchTerm] = useState('');
  const [transactionType, setTransactionType] = useState<string>('all');
  const [reportedStatus, setReportedStatus] = useState<string>('all');
  const [dateRange, setDateRange] = useState<string>('this-month');
  
  // Tax summary calculation
  const calculateSummary = (): TaxPPNSummary => {
    const outputVAT = transactions
      .filter(tx => tx.transactionType === 'sale')
      .reduce((sum, tx) => sum + tx.taxAmount, 0);
      
    const inputVAT = transactions
      .filter(tx => tx.transactionType === 'purchase')
      .reduce((sum, tx) => sum + tx.taxAmount, 0);
      
    return {
      periodId: '1',
      periodName: 'April 2025',
      outputVAT,
      inputVAT,
      netVAT: outputVAT - inputVAT,
      status: 'pending',
      transactionCount: transactions.length,
      nextDueDate: '2025-05-31'
    };
  };
  
  const summary = calculateSummary();
  
  // Handle filtering
  const handleFilter = () => {
    let filtered = [...transactions];
    
    // Apply transaction type filter
    if (transactionType !== 'all') {
      filtered = filtered.filter(tx => tx.transactionType === transactionType);
    }
    
    // Apply reported status filter
    if (reportedStatus !== 'all') {
      filtered = filtered.filter(tx => 
        reportedStatus === 'reported' ? tx.isReported : !tx.isReported
      );
    }
    
    // Apply search term
    if (searchTerm) {
      filtered = filtered.filter(tx => 
        tx.referenceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredTransactions(filtered);
  };
  
  // Handle marking transactions as reported
  const handleMarkAsReported = (id: string) => {
    const updatedTransactions = transactions.map(tx => 
      tx.id === id ? { ...tx, isReported: true } : tx
    );
    setTransactions(updatedTransactions);
    setFilteredTransactions(
      filteredTransactions.map(tx => 
        tx.id === id ? { ...tx, isReported: true } : tx
      )
    );
  };
  
  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <Card className="border-red-100 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-xl font-bold text-gray-800">PPN Summary - {summary.periodName}</CardTitle>
          <CardDescription className="flex items-center text-red-600">
            <FaExclamationTriangle className="h-3 w-3 mr-1" /> {summary.status === 'pending' ? 'Pending submission' : summary.status === 'overdue' ? 'Overdue' : 'Submitted'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-500 mb-1">Output VAT (Keluaran)</div>
              <p className="font-medium">Rp {summary.outputVAT.toLocaleString('id')}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-500 mb-1">Input VAT (Masukan)</div>
              <p className="font-medium">Rp {summary.inputVAT.toLocaleString('id')}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-500 mb-1">Net VAT</div>
              <p className="text-lg font-bold text-orange-600">Rp {summary.netVAT.toLocaleString('id')}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex flex-col">
                <div className="flex items-center mb-1">
                  <div className="text-sm text-gray-500">Next Due Date</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-sm font-medium text-gray-800">
                    {summary.nextDueDate}
                  </div>
                  <div className="text-sm text-gray-500">
                    {summary.transactionCount} Transaksi
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex space-x-2 mt-4">
            <Button 
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
            >
              Submit PPN Report
            </Button>
            <Button variant="outline" className="border-red-100 hover:bg-red-50 text-red-600">
              <FaFileExport className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
            <Button variant="outline" className="border-red-100 hover:bg-red-50 text-red-600">
              <FaFileDownload className="mr-2 h-4 w-4" />
              Download Form
            </Button>
          </div>
        </CardContent>
      </Card>
      
      {/* Transactions Card */}
      <Card className="border-red-100 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex justify-between">
            <div>
              <CardTitle className="text-xl font-bold text-gray-800">PPN Transactions</CardTitle>
              <CardDescription>View and manage your PPN transactions</CardDescription>
            </div>
            <Button 
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
            >
              <FaPlus className="mr-2 h-4 w-4" />
              Add Transaction
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filter Bar */}
          <div className="flex flex-wrap gap-2 mb-4 items-end">
            <div className="w-full md:w-auto">
              <div className="text-sm font-medium mb-1">Search</div>
              <div className="relative">
                <FaSearch className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                <Input 
                  placeholder="Search reference no. or description..." 
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            
            <div>
              <div className="text-sm font-medium mb-1">Transaction Type</div>
              <Select value={transactionType} onValueChange={setTransactionType}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="sale">Sales</SelectItem>
                  <SelectItem value="purchase">Purchases</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <div className="text-sm font-medium mb-1">Status</div>
              <Select value={reportedStatus} onValueChange={setReportedStatus}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="reported">Reported</SelectItem>
                  <SelectItem value="unreported">Unreported</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <div className="text-sm font-medium mb-1">Date Range</div>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Date Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="this-month">This Month</SelectItem>
                  <SelectItem value="last-month">Last Month</SelectItem>
                  <SelectItem value="this-quarter">This Quarter</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button onClick={handleFilter} className="bg-gray-100 text-gray-700 hover:bg-gray-200">
              <FaFilter className="mr-2 h-4 w-4" />
              Apply Filters
            </Button>
          </div>
          
          {/* Transactions Table */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Reference No.</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Taxable Amount</TableHead>
                <TableHead className="text-right">Tax Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.map(transaction => (
                <TableRow key={transaction.id}>
                  <TableCell>{transaction.date}</TableCell>
                  <TableCell className="font-medium">{transaction.referenceNumber}</TableCell>
                  <TableCell className="capitalize">{transaction.transactionType}</TableCell>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell className="text-right">Rp {transaction.taxableAmount.toLocaleString('id')}</TableCell>
                  <TableCell className="text-right">Rp {transaction.taxAmount.toLocaleString('id')}</TableCell>
                  <TableCell>
                    {transaction.isReported ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Reported
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        Unreported
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {!transaction.isReported && (
                      <Button 
                        onClick={() => handleMarkAsReported(transaction.id)}
                        size="sm"
                        className="h-8 bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
                      >
                        <FaCheck className="mr-1 h-3 w-3" />
                        Mark as Reported
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default PPNComponent;
