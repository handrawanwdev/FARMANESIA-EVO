import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'react-hot-toast';
import { Building, CreditCard, Mail, MapPin } from 'lucide-react';
import billingService from '@/services/billingService';

const BillingInfoTab = ({ billingInfo, tenantId, onUpdate, loading }) => {
  const [formData, setFormData] = useState({
    companyName: billingInfo?.companyName || '',
    taxId: billingInfo?.taxId || '',
    billingEmail: billingInfo?.billingEmail || '',
    billingAddress: billingInfo?.billingAddress || '',
    paymentMethod: billingInfo?.paymentMethod || 'credit_card',
    cardLastFour: billingInfo?.cardLastFour || '',
    cardExpiry: billingInfo?.cardExpiry || ''
  });
  
  const [submitting, setSubmitting] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiryInput, setCardExpiryInput] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handlePaymentMethodChange = (value) => {
    setFormData({
      ...formData,
      paymentMethod: value
    });
  };

  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) {
      value = value.slice(0, 16);
    }
    
    // Format with spaces every 4 digits
    let formatted = '';
    for (let i = 0; i < value.length; i += 4) {
      formatted += value.slice(i, i + 4) + ' ';
    }
    
    setCardNumber(formatted.trim());
    
    // Save last 4 digits
    if (value.length >= 4) {
      setFormData({
        ...formData,
        cardLastFour: value.slice(-4)
      });
    }
  };

  const handleCardExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    
    if (value.length > 4) {
      value = value.slice(0, 4);
    }
    
    // Format as MM/YY
    if (value.length > 2) {
      value = value.slice(0, 2) + '/' + value.slice(2);
    }
    
    setCardExpiryInput(value);
    
    // Save in formData
    if (value.length >= 4) {
      setFormData({
        ...formData,
        cardExpiry: value
      });
    }
  };

  const handleCardCvcChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) {
      value = value.slice(0, 4);
    }
    setCardCvc(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.billingEmail || !formData.billingAddress || !formData.paymentMethod) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    // Validate card details if payment method is credit card
    if (formData.paymentMethod === 'credit_card') {
      if (!formData.cardLastFour || !formData.cardExpiry) {
        toast.error('Please enter valid card information');
        return;
      }
    }
    
    setSubmitting(true);
    try {
      await billingService.updateBillingInfo(tenantId, formData);
      toast.success('Billing information updated successfully');
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error updating billing info:', error);
      toast.error('Failed to update billing information');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <Card className="border-2 border-orange-200">
      <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
        <CardTitle className="text-2xl font-bold text-gray-900">Billing Information</CardTitle>
        <CardDescription>Update your billing details and payment methods</CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="companyName" className="flex items-center text-gray-700">
                    <Building className="h-4 w-4 mr-2 text-red-500" />
                    Company Name <span className="text-gray-400 text-sm ml-1">(Optional)</span>
                  </Label>
                  <Input
                    id="companyName"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleInputChange}
                    className="mt-1 border-gray-300 focus:border-red-500 focus:ring-red-500"
                  />
                </div>
                
                <div>
                  <Label htmlFor="taxId" className="flex items-center text-gray-700">
                    <span className="mr-2 text-red-500">#</span>
                    Tax ID <span className="text-gray-400 text-sm ml-1">(Optional)</span>
                  </Label>
                  <Input
                    id="taxId"
                    name="taxId"
                    value={formData.taxId}
                    onChange={handleInputChange}
                    className="mt-1 border-gray-300 focus:border-red-500 focus:ring-red-500"
                  />
                </div>
                
                <div>
                  <Label htmlFor="billingEmail" className="flex items-center text-gray-700">
                    <Mail className="h-4 w-4 mr-2 text-red-500" />
                    Billing Email <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="billingEmail"
                    name="billingEmail"
                    type="email"
                    value={formData.billingEmail}
                    onChange={handleInputChange}
                    required
                    className="mt-1 border-gray-300 focus:border-red-500 focus:ring-red-500"
                  />
                </div>
                
                <div>
                  <Label htmlFor="billingAddress" className="flex items-center text-gray-700">
                    <MapPin className="h-4 w-4 mr-2 text-red-500" />
                    Billing Address <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="billingAddress"
                    name="billingAddress"
                    value={formData.billingAddress}
                    onChange={handleInputChange}
                    required
                    className="mt-1 border-gray-300 focus:border-red-500 focus:ring-red-500"
                  />
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="paymentMethod" className="flex items-center text-gray-700">
                    <CreditCard className="h-4 w-4 mr-2 text-red-500" />
                    Payment Method <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.paymentMethod}
                    onValueChange={handlePaymentMethodChange}
                  >
                    <SelectTrigger className="mt-1 w-full border-gray-300">
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="credit_card">Credit Card</SelectItem>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                      <SelectItem value="paypal">PayPal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                {formData.paymentMethod === 'credit_card' && (
                  <div className="space-y-4 p-4 bg-orange-50 rounded-lg">
                    <div>
                      <Label htmlFor="cardNumber" className="text-gray-700">
                        Card Number <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="cardNumber"
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        placeholder="1234 5678 9012 3456"
                        className="mt-1 border-gray-300 focus:border-red-500 focus:ring-red-500"
                        required={formData.paymentMethod === 'credit_card'}
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="cardExpiry" className="text-gray-700">
                          Expiry Date <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="cardExpiry"
                          value={cardExpiryInput}
                          onChange={handleCardExpiryChange}
                          placeholder="MM/YY"
                          className="mt-1 border-gray-300 focus:border-red-500 focus:ring-red-500"
                          required={formData.paymentMethod === 'credit_card'}
                        />
                      </div>
                      <div>
                        <Label htmlFor="cardCvc" className="text-gray-700">
                          CVC <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="cardCvc"
                          value={cardCvc}
                          onChange={handleCardCvcChange}
                          placeholder="123"
                          className="mt-1 border-gray-300 focus:border-red-500 focus:ring-red-500"
                          required={formData.paymentMethod === 'credit_card'}
                        />
                      </div>
                    </div>
                    
                    <p className="text-xs text-gray-500">
                      Your card information is encrypted and securely stored. We only save the last 4 digits of your card for identification.
                    </p>
                  </div>
                )}
                
                {formData.paymentMethod === 'bank_transfer' && (
                  <div className="p-4 bg-orange-50 rounded-lg">
                    <h4 className="font-medium text-gray-700">Bank Transfer Information</h4>
                    <p className="text-sm text-gray-600 mt-2">
                      Please use the following details for bank transfers:
                    </p>
                    <div className="mt-3 space-y-2 text-sm">
                      <p><span className="font-medium">Bank Name:</span> Bank Central Asia (BCA)</p>
                      <p><span className="font-medium">Account Number:</span> 1234567890</p>
                      <p><span className="font-medium">Account Name:</span> PT. FARMANESIA</p>
                      <p><span className="font-medium">Reference:</span> Your tenant ID</p>
                    </div>
                    <p className="text-xs text-gray-500 mt-4">
                      After making the transfer, please contact support with your payment confirmation.
                    </p>
                  </div>
                )}
                
                {formData.paymentMethod === 'paypal' && (
                  <div className="p-4 bg-orange-50 rounded-lg">
                    <h4 className="font-medium text-gray-700">PayPal Information</h4>
                    <p className="text-sm text-gray-600 mt-2">
                      You will be redirected to PayPal to complete your payment when subscribing or renewing.
                    </p>
                    <Button 
                      type="button"
                      className="mt-3 bg-blue-500 hover:bg-blue-600 text-white"
                      onClick={() => window.open('https://paypal.com', '_blank')}
                    >
                      Connect PayPal Account
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <CardFooter className="flex justify-end px-0 pt-6 mt-6 border-t">
            <Button
              type="submit"
              className="bg-gradient-to-r from-red-500 to-orange-500 text-white hover:from-red-600 hover:to-orange-600"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-b-transparent"></div>
                  Saving...
                </>
              ) : 'Save Billing Information'}
            </Button>
          </CardFooter>
        </form>
      </CardContent>
    </Card>
  );
};

export default BillingInfoTab;
