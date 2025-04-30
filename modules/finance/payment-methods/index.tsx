import React, { useState, useEffect } from 'react';
import { 
  Card, CardContent, CardDescription, CardHeader, CardTitle,
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
  Input, Button, Label, Switch, Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '../../../components/ui';
import { FaEdit, FaTrash, FaPlus, FaCreditCard, FaMobile, FaMoneyBill, FaCreditCard as FaCreditCardAlt, FaUniversity } from 'react-icons/fa';
import { toast } from 'react-hot-toast';

// Types
interface PaymentMethod {
  id: string;
  name: string;
  type: 'cash' | 'credit_card' | 'debit_card' | 'bank_transfer' | 'e_wallet' | 'other';
  description: string;
  fee: number;
  isActive: boolean;
  requiresVerification: boolean;
  integrationKey?: string;
}

// Initial mock data
const initialPaymentMethods: PaymentMethod[] = [
  {
    id: '1',
    name: 'Cash',
    type: 'cash',
    description: 'Standard cash payment',
    fee: 0,
    isActive: true,
    requiresVerification: false
  },
  {
    id: '2',
    name: 'Credit Card',
    type: 'credit_card',
    description: 'Visa, Mastercard, American Express',
    fee: 1.5,
    isActive: true,
    requiresVerification: true,
    integrationKey: 'MIDTRANS_CC'
  },
  {
    id: '3',
    name: 'Bank Transfer',
    type: 'bank_transfer',
    description: 'BCA, Mandiri, BNI, BRI',
    fee: 0.5,
    isActive: true,
    requiresVerification: true,
    integrationKey: 'MIDTRANS_BT'
  },
  {
    id: '4',
    name: 'DANA',
    type: 'e_wallet',
    description: 'DANA e-wallet payment',
    fee: 1.0,
    isActive: true,
    requiresVerification: true,
    integrationKey: 'DANA'
  },
  {
    id: '5',
    name: 'GoPay',
    type: 'e_wallet',
    description: 'GoPay e-wallet payment',
    fee: 1.0,
    isActive: true,
    requiresVerification: true,
    integrationKey: 'GOPAY'
  }
];

const PaymentMethodsModule: React.FC = () => {
  // States
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(initialPaymentMethods);
  const [formState, setFormState] = useState<Partial<PaymentMethod>>({
    name: '',
    type: 'cash',
    description: '',
    fee: 0,
    isActive: true,
    requiresVerification: false
  });
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  
  // Get Icon based on type
  const getPaymentIcon = (type: string) => {
    switch (type) {
      case 'cash':
        return <FaMoneyBill className="h-5 w-5 text-green-600" />;
      case 'credit_card':
        return <FaCreditCard className="h-5 w-5 text-blue-600" />;
      case 'debit_card':
        return <FaCreditCardAlt className="h-5 w-5 text-indigo-600" />;
      case 'bank_transfer':
        return <FaUniversity className="h-5 w-5 text-gray-600" />;
      case 'e_wallet':
        return <FaMobile className="h-5 w-5 text-purple-600" />;
      default:
        return <FaCreditCard className="h-5 w-5 text-gray-400" />;
    }
  };

  // Handlers
  const handleAddPaymentMethod = () => {
    setIsEditing(false);
    setFormState({
      name: '',
      type: 'cash',
      description: '',
      fee: 0,
      isActive: true,
      requiresVerification: false
    });
    setOpenDialog(true);
  };

  const handleEditPaymentMethod = (method: PaymentMethod) => {
    setIsEditing(true);
    setFormState(method);
    setOpenDialog(true);
  };

  const handleDeletePaymentMethod = (id: string) => {
    setPaymentMethods(paymentMethods.filter(m => m.id !== id));
    toast.success('Payment method deleted successfully');
  };

  const handleToggleActive = (id: string) => {
    setPaymentMethods(paymentMethods.map(m => 
      m.id === id ? { ...m, isActive: !m.isActive } : m
    ));
    
    const method = paymentMethods.find(m => m.id === id);
    if (method) {
      toast.success(`${method.name} ${method.isActive ? 'deactivated' : 'activated'} successfully`);
    }
  };

  const handleSavePaymentMethod = () => {
    if (!formState.name || !formState.type) {
      toast.error('Name and type are required');
      return;
    }

    if (isEditing) {
      setPaymentMethods(paymentMethods.map(m => 
        m.id === formState.id ? { ...m, ...formState as PaymentMethod } : m
      ));
      toast.success('Payment method updated successfully');
    } else {
      const newId = (Math.max(...paymentMethods.map(m => parseInt(m.id))) + 1).toString();
      setPaymentMethods([...paymentMethods, {
        id: newId,
        name: formState.name!,
        type: formState.type as PaymentMethod['type'],
        description: formState.description || '',
        fee: formState.fee || 0,
        isActive: formState.isActive || false,
        requiresVerification: formState.requiresVerification || false,
        integrationKey: formState.integrationKey
      }]);
      toast.success('Payment method added successfully');
    }
    setOpenDialog(false);
  };

  return (
    <div className="container px-4 py-6 mx-auto max-w-7xl">
      <Card className="border-red-100 shadow-sm bg-white mb-6">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-bold text-gray-800">Payment Methods</CardTitle>
            <Button 
              onClick={handleAddPaymentMethod}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
            >
              <FaPlus className="mr-2" />
              Add Payment Method
            </Button>
          </div>
          <CardDescription className="text-gray-500">
            Manage payment methods available in your pharmacy
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Method</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Fee (%)</TableHead>
                <TableHead>Verification</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paymentMethods.map(method => (
                <TableRow key={method.id}>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getPaymentIcon(method.type)}
                      <span className="font-medium">{method.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="capitalize">{method.type.replace('_', ' ')}</TableCell>
                  <TableCell>{method.description}</TableCell>
                  <TableCell>{method.fee}%</TableCell>
                  <TableCell>
                    {method.requiresVerification ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        Required
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        Not Required
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Switch 
                      checked={method.isActive}
                      onCheckedChange={() => handleToggleActive(method.id)}
                      className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-red-600 data-[state=checked]:to-orange-500"
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button 
                        onClick={() => handleEditPaymentMethod(method)}
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0 text-yellow-600"
                      >
                        <FaEdit className="h-4 w-4" />
                      </Button>
                      <Button 
                        onClick={() => handleDeletePaymentMethod(method.id)}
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
      
      {/* Add/Edit Payment Method Dialog */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Edit Payment Method' : 'Add New Payment Method'}</DialogTitle>
            <DialogDescription>
              {isEditing ? 'Update payment method details' : 'Enter details for the new payment method'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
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
              <Label htmlFor="type" className="text-right">
                Type
              </Label>
              <Select
                value={formState.type}
                onValueChange={(value) => setFormState({
                  ...formState, 
                  type: value as PaymentMethod['type']
                })}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="credit_card">Credit Card</SelectItem>
                  <SelectItem value="debit_card">Debit Card</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="e_wallet">E-Wallet</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">
                Description
              </Label>
              <Input
                id="description"
                value={formState.description}
                onChange={(e) => setFormState({...formState, description: e.target.value})}
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="fee" className="text-right">
                Fee (%)
              </Label>
              <Input
                id="fee"
                type="number"
                step="0.1"
                value={formState.fee}
                onChange={(e) => setFormState({...formState, fee: parseFloat(e.target.value) || 0})}
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="integrationKey" className="text-right">
                Integration Key
              </Label>
              <Input
                id="integrationKey"
                value={formState.integrationKey || ''}
                onChange={(e) => setFormState({...formState, integrationKey: e.target.value})}
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="isActive" className="text-right">
                Active
              </Label>
              <div className="col-span-3 flex items-center">
                <Switch 
                  id="isActive"
                  checked={formState.isActive}
                  onCheckedChange={(checked) => setFormState({...formState, isActive: checked})}
                  className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-red-600 data-[state=checked]:to-orange-500"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="requiresVerification" className="text-right">
                Requires Verification
              </Label>
              <div className="col-span-3 flex items-center">
                <Switch 
                  id="requiresVerification"
                  checked={formState.requiresVerification}
                  onCheckedChange={(checked) => setFormState({...formState, requiresVerification: checked})}
                  className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-red-600 data-[state=checked]:to-orange-500"
                />
              </div>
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
              onClick={handleSavePaymentMethod}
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

export default PaymentMethodsModule;
