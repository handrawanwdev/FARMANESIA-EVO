import React, { useState, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { AlertCircle, CreditCard, CheckCircle, Trash2, PlusCircle, RefreshCw } from 'lucide-react';
import { FaCcVisa, FaCcMastercard, FaCcAmex, FaUniversity, FaPlus, FaCreditCard } from 'react-icons/fa';
import axios from 'axios';
import LoadingSpinner from '@/components/LoadingSpinner';
import { toast } from 'react-hot-toast';

// Interface untuk metode pembayaran
interface PaymentMethod {
  id: string;
  tenantId?: string;
  type: 'card' | 'bank_transfer' | 'e-wallet';
  brand?: string;
  last4?: string;
  expMonth?: number;
  expYear?: number;
  bank?: string;
  accountLast4?: string;
  isDefault: boolean;
  createdAt?: string;
}

// Interface untuk form metode pembayaran baru
interface PaymentMethodForm {
  type: string;
  cardNumber?: string;
  cardExpiry?: string;
  cardCvc?: string;
  cardName?: string;
  bankName?: string;
  accountNumber?: string;
  accountName?: string;
}

export function PaymentMethods() {
  // State untuk data metode pembayaran
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // State untuk dialog dan form
  const [showAddPaymentMethod, setShowAddPaymentMethod] = useState(false);
  const [formData, setFormData] = useState<PaymentMethodForm>({
    type: 'card',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch data metode pembayaran dari API
  useEffect(() => {
    const fetchPaymentMethods = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const response = await axios.get('/api/billing/payment-methods', {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json',
          }
        });
        
        if (response.data.success) {
          setPaymentMethods(response.data.data);
        } else {
          throw new Error('Failed to fetch payment methods');
        }
      } catch (error) {
        console.error('Error fetching payment methods:', error);
        setError('Gagal memuat data metode pembayaran. Silakan coba lagi nanti.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchPaymentMethods();
  }, []);

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (formErrors[name]) {
      setFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // Handle select change
  const handleSelectChange = (value: string) => {
    setFormData(prev => ({ ...prev, type: value }));
  };

  // Form validation
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    
    if (formData.type === 'card') {
      if (!formData.cardNumber || formData.cardNumber.replace(/\s/g, '').length < 16) {
        errors.cardNumber = 'Nomor kartu tidak valid';
      }
      if (!formData.cardExpiry || !formData.cardExpiry.match(/^\d{2}\/\d{2}$/)) {
        errors.cardExpiry = 'Format tanggal tidak valid (MM/YY)';
      }
      if (!formData.cardCvc || formData.cardCvc.length < 3) {
        errors.cardCvc = 'CVC tidak valid';
      }
      if (!formData.cardName) {
        errors.cardName = 'Nama pemegang kartu diperlukan';
      }
    } else if (formData.type === 'bank_transfer') {
      if (!formData.bankName) {
        errors.bankName = 'Nama bank diperlukan';
      }
      if (!formData.accountNumber || formData.accountNumber.length < 8) {
        errors.accountNumber = 'Nomor rekening tidak valid';
      }
      if (!formData.accountName) {
        errors.accountName = 'Nama pemilik rekening diperlukan';
      }
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit new payment method
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Prepare data for API
      let paymentMethodData: any = {};
      
      if (formData.type === 'card') {
        // In a real implementation, you would use a secure payment processor
        // like Stripe or Midtrans to handle card details
        paymentMethodData = {
          type: 'card',
          cardDetails: {
            // NOTE: In production, never send full card details directly
            // This is just for demonstration purposes
            last4: formData.cardNumber?.slice(-4),
            expMonth: formData.cardExpiry?.split('/')[0],
            expYear: `20${formData.cardExpiry?.split('/')[1]}`,
            name: formData.cardName,
          }
        };
      } else if (formData.type === 'bank_transfer') {
        paymentMethodData = {
          type: 'bank_transfer',
          bankDetails: {
            bank: formData.bankName,
            accountLast4: formData.accountNumber?.slice(-4),
            accountName: formData.accountName,
          }
        };
      }
      
      const response = await axios.post('/api/billing/payment-methods', paymentMethodData, {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      if (response.data.success) {
        // Add the new payment method to state
        setPaymentMethods(prev => [...prev, response.data.data]);
        toast.success('Metode pembayaran berhasil ditambahkan');
        setShowAddPaymentMethod(false);
        // Reset form
        setFormData({ type: 'card' });
      } else {
        throw new Error(response.data.error || 'Failed to add payment method');
      }
    } catch (error: any) {
      console.error('Error adding payment method:', error);
      toast.error(error.message || 'Gagal menambahkan metode pembayaran');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Set payment method as default
  const setDefaultPaymentMethod = async (id: string) => {
    try {
      const response = await axios.post(`/api/billing/payment-methods/${id}/set-default`, {}, {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      if (response.data.success) {
        // Update payment methods state
        setPaymentMethods(prev => 
          prev.map(method => ({
            ...method,
            isDefault: method.id === id,
          }))
        );
        toast.success('Metode pembayaran utama telah diperbarui');
      } else {
        throw new Error(response.data.error || 'Failed to set default payment method');
      }
    } catch (error: any) {
      console.error('Error setting default payment method:', error);
      toast.error(error.message || 'Gagal mengubah metode pembayaran utama');
    }
  };

  // Delete payment method
  const deletePaymentMethod = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus metode pembayaran ini?')) {
      return;
    }
    
    try {
      const response = await axios.delete(`/api/billing/payment-methods/${id}`, {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      if (response.data.success) {
        // Remove the deleted payment method from state
        setPaymentMethods(prev => prev.filter(method => method.id !== id));
        toast.success('Metode pembayaran berhasil dihapus');
      } else {
        throw new Error(response.data.error || 'Failed to delete payment method');
      }
    } catch (error: any) {
      console.error('Error deleting payment method:', error);
      toast.error(error.message || 'Gagal menghapus metode pembayaran');
    }
  };

  // Get card or bank icon based on brand/type
  const getPaymentIcon = (method: PaymentMethod) => {
    if (method.type === 'card') {
      switch (method.brand?.toLowerCase()) {
        case 'visa':
          return <FaCcVisa className="h-7 w-7 text-blue-700" />;
        case 'mastercard':
          return <FaCcMastercard className="h-7 w-7 text-orange-600" />;
        case 'amex':
          return <FaCcAmex className="h-7 w-7 text-blue-500" />;
        default:
          return <FaCreditCard className="h-7 w-7 text-gray-600" />;
      }
    } else if (method.type === 'bank_transfer') {
      return <FaUniversity className="h-7 w-7 text-indigo-600" />;
    } else {
      return <CreditCard className="h-7 w-7 text-gray-600" />;
    }
  };

  // Format payment method display text
  const formatPaymentMethodText = (method: PaymentMethod) => {
    if (method.type === 'card') {
      return `${method.brand} **** ${method.last4}`;
    } else if (method.type === 'bank_transfer') {
      return `${method.bank} **** ${method.accountLast4}`;
    } else {
      return 'Metode pembayaran lainnya';
    }
  };

  // Format expiration date
  const formatExpiry = (month?: number, year?: number) => {
    if (!month || !year) return 'N/A';
    return `${month.toString().padStart(2, '0')}/${year.toString().slice(-2)}`;
  };

  // If loading, show loading spinner
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="large" text="Memuat metode pembayaran..." />
      </div>
    );
  }

  // If there's an error, show error message
  if (error) {
    return (
      <Card className="border-red-100 shadow-md">
        <CardHeader className="bg-red-50">
          <CardTitle className="text-red-600">
            <AlertCircle className="inline-block mr-2 h-5 w-5" />
            Terjadi Kesalahan
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <p className="text-gray-700">{error}</p>
          <Button 
            onClick={() => window.location.reload()} 
            variant="outline" 
            className="mt-4"
          >
            <RefreshCw className="h-4 w-4 mr-2" /> Coba Lagi
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="border-red-100 shadow-md">
        <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
          <CardTitle className="text-gray-800 flex items-center">
            <CreditCard className="h-5 w-5 mr-2 text-red-600" />
            Metode Pembayaran
          </CardTitle>
          <CardDescription>
            Kelola metode pembayaran untuk tagihan langganan Anda
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-6">
            {paymentMethods.length === 0 ? (
              <div className="text-center py-8">
                <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                  <CreditCard className="h-6 w-6 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">Belum Ada Metode Pembayaran</h3>
                <p className="text-gray-500 mb-4">Tambahkan metode pembayaran untuk memudahkan pembayaran tagihan Anda</p>
                <Button
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                  onClick={() => setShowAddPaymentMethod(true)}
                >
                  <FaPlus className="h-4 w-4 mr-2" /> Tambah Metode Pembayaran
                </Button>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium text-gray-900">Metode Pembayaran Tersimpan</h3>
                  <Button
                    variant="outline"
                    className="text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => setShowAddPaymentMethod(true)}
                  >
                    <PlusCircle className="h-4 w-4 mr-2" /> Tambah Baru
                  </Button>
                </div>
                
                <div className="space-y-4">
                  {paymentMethods.map((method) => (
                    <div 
                      key={method.id}
                      className={`p-4 border rounded-lg ${method.isDefault ? 'border-green-300 bg-green-50' : 'border-gray-200'} transition-all hover:shadow-md`}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-4">
                          {getPaymentIcon(method)}
                          <div>
                            <p className="font-medium text-gray-900">
                              {formatPaymentMethodText(method)}
                              {method.isDefault && (
                                <Badge className="ml-2 bg-green-100 text-green-800 hover:bg-green-200">
                                  Utama
                                </Badge>
                              )}
                            </p>
                            {method.type === 'card' && (
                              <p className="text-sm text-gray-500">
                                Exp: {formatExpiry(method.expMonth, method.expYear)}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          {!method.isDefault && (
                            <>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                onClick={() => setDefaultPaymentMethod(method.id)}
                              >
                                <CheckCircle className="h-4 w-4 mr-1" /> Jadikan Utama
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => deletePaymentMethod(method.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Dialog for Adding New Payment Method */}
      <Dialog open={showAddPaymentMethod} onOpenChange={setShowAddPaymentMethod}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <PlusCircle className="h-5 w-5 text-red-600" />
              Tambah Metode Pembayaran
            </DialogTitle>
            <DialogDescription>
              Tambahkan informasi metode pembayaran baru
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit}>
            <div className="py-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="paymentType">Jenis Pembayaran</Label>
                <Select
                  value={formData.type}
                  onValueChange={handleSelectChange}
                >
                  <SelectTrigger id="paymentType">
                    <SelectValue placeholder="Pilih jenis pembayaran" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="card">Kartu Kredit / Debit</SelectItem>
                    <SelectItem value="bank_transfer">Transfer Bank</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {formData.type === 'card' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="cardNumber">Nomor Kartu</Label>
                    <Input
                      id="cardNumber"
                      name="cardNumber"
                      placeholder="1234 5678 9012 3456"
                      value={formData.cardNumber || ''}
                      onChange={handleInputChange}
                      className={formErrors.cardNumber ? 'border-red-500' : ''}
                    />
                    {formErrors.cardNumber && (
                      <p className="text-xs text-red-600">{formErrors.cardNumber}</p>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="cardExpiry">Tanggal Kadaluarsa</Label>
                      <Input
                        id="cardExpiry"
                        name="cardExpiry"
                        placeholder="MM/YY"
                        value={formData.cardExpiry || ''}
                        onChange={handleInputChange}
                        className={formErrors.cardExpiry ? 'border-red-500' : ''}
                      />
                      {formErrors.cardExpiry && (
                        <p className="text-xs text-red-600">{formErrors.cardExpiry}</p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="cardCvc">CVC</Label>
                      <Input
                        id="cardCvc"
                        name="cardCvc"
                        placeholder="123"
                        value={formData.cardCvc || ''}
                        onChange={handleInputChange}
                        className={formErrors.cardCvc ? 'border-red-500' : ''}
                      />
                      {formErrors.cardCvc && (
                        <p className="text-xs text-red-600">{formErrors.cardCvc}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="cardName">Nama Pemegang Kartu</Label>
                    <Input
                      id="cardName"
                      name="cardName"
                      placeholder="Nama sesuai kartu"
                      value={formData.cardName || ''}
                      onChange={handleInputChange}
                      className={formErrors.cardName ? 'border-red-500' : ''}
                    />
                    {formErrors.cardName && (
                      <p className="text-xs text-red-600">{formErrors.cardName}</p>
                    )}
                  </div>
                </div>
              )}
              
              {formData.type === 'bank_transfer' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="bankName">Nama Bank</Label>
                    <Select
                      value={formData.bankName}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, bankName: value }))}
                    >
                      <SelectTrigger id="bankName" className={formErrors.bankName ? 'border-red-500' : ''}>
                        <SelectValue placeholder="Pilih bank" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bca">Bank Central Asia (BCA)</SelectItem>
                        <SelectItem value="bni">Bank Negara Indonesia (BNI)</SelectItem>
                        <SelectItem value="bri">Bank Rakyat Indonesia (BRI)</SelectItem>
                        <SelectItem value="mandiri">Bank Mandiri</SelectItem>
                        <SelectItem value="other">Bank Lainnya</SelectItem>
                      </SelectContent>
                    </Select>
                    {formErrors.bankName && (
                      <p className="text-xs text-red-600">{formErrors.bankName}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="accountNumber">Nomor Rekening</Label>
                    <Input
                      id="accountNumber"
                      name="accountNumber"
                      placeholder="1234567890"
                      value={formData.accountNumber || ''}
                      onChange={handleInputChange}
                      className={formErrors.accountNumber ? 'border-red-500' : ''}
                    />
                    {formErrors.accountNumber && (
                      <p className="text-xs text-red-600">{formErrors.accountNumber}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="accountName">Nama Pemilik Rekening</Label>
                    <Input
                      id="accountName"
                      name="accountName"
                      placeholder="Nama sesuai rekening bank"
                      value={formData.accountName || ''}
                      onChange={handleInputChange}
                      className={formErrors.accountName ? 'border-red-500' : ''}
                    />
                    {formErrors.accountName && (
                      <p className="text-xs text-red-600">{formErrors.accountName}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setShowAddPaymentMethod(false)}
              >
                Batal
              </Button>
              <Button 
                type="submit"
                className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <LoadingSpinner size="small" className="mr-2" /> Menyimpan...
                  </>
                ) : (
                  'Simpan Metode Pembayaran'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
