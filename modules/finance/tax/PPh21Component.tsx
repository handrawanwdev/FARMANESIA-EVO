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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../../../components/ui/dialog';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { FaFileExport, FaFileDownload, FaPlus, FaEdit, FaTrash, FaExclamationTriangle } from 'react-icons/fa';
import { Employee, TaxPayment, TaxPPh21Summary } from './TaxTypes';

// Mock data for tax summary
const taxSummary: TaxPPh21Summary = {
  periodId: '1',
  periodName: 'April 2025',
  employeeCount: 15,
  monthlyTax: 3600000,
  quarterlyTax: 10800000,
  annualTax: 43200000,
  status: 'pending',
  nextDueDate: '2025-05-10'
};

// Mock data for employees
const initialEmployees: Employee[] = [
  { id: 1, name: "Budi Santoso", position: "Manager", status: "TK/0", grossSalary: 15000000, annualTax: 24000000 },
  { id: 2, name: "Dewi Lestari", position: "Supervisor", status: "K/1", grossSalary: 10000000, annualTax: 12000000 },
  { id: 3, name: "Ahmad Fauzi", position: "Staff", status: "K/2", grossSalary: 7000000, annualTax: 5400000 },
  { id: 4, name: "Siti Rahayu", position: "Staff", status: "K/0", grossSalary: 7000000, annualTax: 6000000 },
  { id: 5, name: "Joko Widodo", position: "Pharmacist", status: "K/3", grossSalary: 12000000, annualTax: 9600000 }
];

// Mock data for tax payments
const initialTaxPayments: TaxPayment[] = [
  {
    id: '1',
    taxPeriodId: '1',
    taxType: 'pph21',
    amount: 3600000,
    paymentDate: '2025-03-10',
    paymentMethod: 'Bank Transfer',
    referenceNumber: 'BT-20250310-001',
    status: 'completed'
  },
  {
    id: '2',
    taxPeriodId: '1',
    taxType: 'pph21',
    amount: 3600000,
    paymentDate: '2025-02-10',
    paymentMethod: 'Bank Transfer',
    referenceNumber: 'BT-20250210-003',
    status: 'completed'
  },
  {
    id: '3',
    taxPeriodId: '1',
    taxType: 'pph21',
    amount: 3600000,
    paymentDate: '2025-01-10',
    paymentMethod: 'Bank Transfer',
    referenceNumber: 'BT-20250110-002',
    status: 'completed'
  }
];

const PPh21Component: React.FC = () => {
  // States
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [taxPayments, setTaxPayments] = useState<TaxPayment[]>(initialTaxPayments);
  const [activeTab, setActiveTab] = useState('summary');
  const [employeeDialogOpen, setEmployeeDialogOpen] = useState(false);
  const [employeeForm, setEmployeeForm] = useState<Partial<Employee>>({
    name: '',
    position: '',
    status: '',
    grossSalary: 0,
    annualTax: 0
  });
  const [isEditing, setIsEditing] = useState(false);
  
  // Handlers
  const handleAddEmployee = () => {
    setIsEditing(false);
    setEmployeeForm({
      name: '',
      position: '',
      status: '',
      grossSalary: 0,
      annualTax: 0
    });
    setEmployeeDialogOpen(true);
  };
  
  const handleEditEmployee = (employee: Employee) => {
    setIsEditing(true);
    setEmployeeForm(employee);
    setEmployeeDialogOpen(true);
  };
  
  const handleDeleteEmployee = (id: number) => {
    setEmployees(employees.filter(e => e.id !== id));
  };
  
  const handleSaveEmployee = () => {
    if (!employeeForm.name || !employeeForm.position || !employeeForm.status) {
      alert('Please fill in all required fields');
      return;
    }
    
    if (isEditing && employeeForm.id) {
      setEmployees(employees.map(e => e.id === employeeForm.id ? {...employeeForm as Employee} : e));
    } else {
      const newId = Math.max(...employees.map(e => e.id)) + 1;
      setEmployees([...employees, {
        id: newId,
        name: employeeForm.name || '',
        position: employeeForm.position || '',
        status: employeeForm.status || '',
        grossSalary: employeeForm.grossSalary || 0,
        annualTax: employeeForm.annualTax || 0
      }]);
    }
    
    setEmployeeDialogOpen(false);
  };
  
  // Calculate monthly tax
  const calculateMonthlyTax = (annualTax: number) => {
    return Math.round(annualTax / 12);
  };
  
  // Format currency
  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('id');
  };
  
  return (
    <div className="space-y-6">
      {/* Tabs */}
      <Tabs defaultValue="summary" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-gray-100 p-0.5">
          <TabsTrigger 
            value="summary"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
          >
            Summary
          </TabsTrigger>
          <TabsTrigger 
            value="employees"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
          >
            Employees
          </TabsTrigger>
          <TabsTrigger 
            value="payments"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
          >
            Payments History
          </TabsTrigger>
        </TabsList>
        
        {/* Summary Tab */}
        <TabsContent value="summary">
          <Card className="border-red-100 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-xl font-bold text-gray-800">PPh21 Summary - {taxSummary.periodName}</CardTitle>
              <CardDescription className="flex items-center text-red-600">
                <FaExclamationTriangle className="h-3 w-3 mr-1" /> {taxSummary.status === 'pending' ? 'Pending submission' : taxSummary.status === 'overdue' ? 'Overdue' : 'Submitted'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Employee Count</div>
                  <p className="font-medium">{taxSummary.employeeCount} Orang</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Monthly Tax</div>
                  <p className="font-medium">Rp {formatCurrency(taxSummary.monthlyTax)}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Quarterly Tax</div>
                  <p className="font-medium">Rp {formatCurrency(taxSummary.quarterlyTax)}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-500 mb-1">Annual Tax</div>
                  <p className="font-medium">Rp {formatCurrency(taxSummary.annualTax)}</p>
                </div>
              </div>
              
              <div className="flex justify-between items-center mt-6">
                <div className="text-sm">
                  <p className="text-gray-500">Next Due Date: <span className="font-medium text-gray-700">{taxSummary.nextDueDate}</span></p>
                </div>
                <div className="flex space-x-2">
                  <Button 
                    className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
                  >
                    Submit PPh21 Report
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
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-red-100 shadow-sm mt-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-bold text-gray-800">Monthly Tax Summary</CardTitle>
              <CardDescription>Monthly tax payments for current year</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-3 bg-gray-50 rounded border border-gray-200">
                  <div className="text-sm font-medium">January</div>
                  <div className="text-lg font-bold text-orange-600">Rp {formatCurrency(taxSummary.monthlyTax)}</div>
                  <div className="text-xs text-green-600">Paid</div>
                </div>
                <div className="p-3 bg-gray-50 rounded border border-gray-200">
                  <div className="text-sm font-medium">February</div>
                  <div className="text-lg font-bold text-orange-600">Rp {formatCurrency(taxSummary.monthlyTax)}</div>
                  <div className="text-xs text-green-600">Paid</div>
                </div>
                <div className="p-3 bg-gray-50 rounded border border-gray-200">
                  <div className="text-sm font-medium">March</div>
                  <div className="text-lg font-bold text-orange-600">Rp {formatCurrency(taxSummary.monthlyTax)}</div>
                  <div className="text-xs text-green-600">Paid</div>
                </div>
                <div className="p-3 bg-gray-50 rounded border border-gray-200">
                  <div className="text-sm font-medium">April</div>
                  <div className="text-lg font-bold text-orange-600">Rp {formatCurrency(taxSummary.monthlyTax)}</div>
                  <div className="text-xs text-red-600">Due {taxSummary.nextDueDate}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Employees Tab */}
        <TabsContent value="employees">
          <Card className="border-red-100 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-xl font-bold text-gray-800">Employees</CardTitle>
                  <CardDescription>Manage employee tax information</CardDescription>
                </div>
                <Button 
                  onClick={handleAddEmployee}
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
                >
                  <FaPlus className="mr-2 h-4 w-4" />
                  Add Employee
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Position</TableHead>
                    <TableHead>Tax Status</TableHead>
                    <TableHead className="text-right">Gross Salary</TableHead>
                    <TableHead className="text-right">Monthly Tax</TableHead>
                    <TableHead className="text-right">Annual Tax</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employees.map((employee) => (
                    <TableRow key={employee.id}>
                      <TableCell className="font-medium">{employee.name}</TableCell>
                      <TableCell>{employee.position}</TableCell>
                      <TableCell>{employee.status}</TableCell>
                      <TableCell className="text-right">Rp {formatCurrency(employee.grossSalary)}</TableCell>
                      <TableCell className="text-right">Rp {formatCurrency(calculateMonthlyTax(employee.annualTax))}</TableCell>
                      <TableCell className="text-right">Rp {formatCurrency(employee.annualTax)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <Button 
                            onClick={() => handleEditEmployee(employee)}
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 text-yellow-600"
                          >
                            <FaEdit className="h-4 w-4" />
                          </Button>
                          <Button 
                            onClick={() => handleDeleteEmployee(employee.id)}
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 text-red-600"
                          >
                            <FaTrash className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Payments History Tab */}
        <TabsContent value="payments">
          <Card className="border-red-100 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-xl font-bold text-gray-800">Payment History</CardTitle>
              <CardDescription>Recent PPh21 tax payments</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Payment Date</TableHead>
                    <TableHead>Reference No.</TableHead>
                    <TableHead>Payment Method</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {taxPayments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell>{payment.paymentDate}</TableCell>
                      <TableCell className="font-medium">{payment.referenceNumber}</TableCell>
                      <TableCell>{payment.paymentMethod}</TableCell>
                      <TableCell className="text-right">Rp {formatCurrency(payment.amount)}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              
              <div className="flex justify-end mt-4">
                <Button 
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
                >
                  <FaPlus className="mr-2 h-4 w-4" />
                  Record New Payment
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
      {/* Employee Form Dialog */}
      <Dialog open={employeeDialogOpen} onOpenChange={setEmployeeDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Edit Employee' : 'Add New Employee'}</DialogTitle>
            <DialogDescription>
              {isEditing ? 'Update employee tax information' : 'Enter employee tax information'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                value={employeeForm.name}
                onChange={(e) => setEmployeeForm({...employeeForm, name: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="position" className="text-right">
                Position
              </Label>
              <Input
                id="position"
                value={employeeForm.position}
                onChange={(e) => setEmployeeForm({...employeeForm, position: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status" className="text-right">
                Tax Status
              </Label>
              <Input
                id="status"
                value={employeeForm.status}
                onChange={(e) => setEmployeeForm({...employeeForm, status: e.target.value})}
                className="col-span-3"
                placeholder="e.g. TK/0, K/1, K/2"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="grossSalary" className="text-right">
                Gross Salary
              </Label>
              <Input
                id="grossSalary"
                type="number"
                value={employeeForm.grossSalary}
                onChange={(e) => setEmployeeForm({...employeeForm, grossSalary: Number(e.target.value)})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="annualTax" className="text-right">
                Annual Tax
              </Label>
              <Input
                id="annualTax"
                type="number"
                value={employeeForm.annualTax}
                onChange={(e) => setEmployeeForm({...employeeForm, annualTax: Number(e.target.value)})}
                className="col-span-3"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setEmployeeDialogOpen(false)}
              className="border-red-100 hover:bg-red-50 text-red-600"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSaveEmployee}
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

export default PPh21Component;
