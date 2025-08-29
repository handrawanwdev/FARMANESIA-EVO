import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FaSave, 
  FaTimes, 
  FaPlus, 
  FaTrash, 
  FaUser, 
  FaBuilding, 
  FaPhone, 
  FaEnvelope,
  FaMapMarkerAlt,
  FaCreditCard,
  FaStar
} from 'react-icons/fa';

interface SupplierContact {
  id?: string;
  name: string;
  position: string;
  phone: string;
  email: string;
  is_primary: boolean;
}

interface Supplier {
  id?: string;
  supplier_code: string;
  name: string;
  company_name: string;
  tax_id?: string;
  phone: string;
  email: string;
  website?: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  payment_terms: number;
  credit_limit?: number;
  currency: string;
  status: 'active' | 'inactive' | 'suspended';
  rating: number;
  notes?: string;
  contacts?: SupplierContact[];
}

interface SupplierFormProps {
  supplier?: Supplier;
  onSubmit: (supplier: Supplier) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const SupplierForm: React.FC<SupplierFormProps> = ({
  supplier,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const [formData, setFormData] = useState<Supplier>({
    supplier_code: '',
    name: '',
    company_name: '',
    tax_id: '',
    phone: '',
    email: '',
    website: '',
    address: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'Indonesia',
    payment_terms: 30,
    credit_limit: 0,
    currency: 'IDR',
    status: 'active',
    rating: 5,
    notes: '',
    contacts: []
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState('basic');

  useEffect(() => {
    if (supplier) {
      setFormData(supplier);
    } else {
      // Generate supplier code for new supplier
      const code = `SUP${Date.now().toString().slice(-6)}`;
      setFormData(prev => ({ ...prev, supplier_code: code }));
    }
  }, [supplier]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Supplier name is required';
    }

    if (!formData.company_name.trim()) {
      newErrors.company_name = 'Company name is required';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }

    if (formData.payment_terms < 0) {
      newErrors.payment_terms = 'Payment terms must be positive';
    }

    if (formData.credit_limit && formData.credit_limit < 0) {
      newErrors.credit_limit = 'Credit limit must be positive';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleInputChange = (field: keyof Supplier, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const addContact = () => {
    const newContact: SupplierContact = {
      name: '',
      position: '',
      phone: '',
      email: '',
      is_primary: formData.contacts?.length === 0
    };
    setFormData(prev => ({
      ...prev,
      contacts: [...(prev.contacts || []), newContact]
    }));
  };

  const updateContact = (index: number, field: keyof SupplierContact, value: any) => {
    const updatedContacts = [...(formData.contacts || [])];
    updatedContacts[index] = { ...updatedContacts[index], [field]: value };
    
    // If setting as primary, unset others
    if (field === 'is_primary' && value) {
      updatedContacts.forEach((contact, i) => {
        if (i !== index) contact.is_primary = false;
      });
    }
    
    setFormData(prev => ({ ...prev, contacts: updatedContacts }));
  };

  const removeContact = (index: number) => {
    const updatedContacts = [...(formData.contacts || [])];
    updatedContacts.splice(index, 1);
    setFormData(prev => ({ ...prev, contacts: updatedContacts }));
  };

  const getRatingStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <FaStar
        key={i}
        className={`h-4 w-4 cursor-pointer ${
          i < rating ? 'text-yellow-400' : 'text-gray-300'
        }`}
        onClick={() => handleInputChange('rating', i + 1)}
      />
    ));
  };

  return (
    <Card className="border-red-100">
      <CardHeader>
        <CardTitle className="text-red-600 flex items-center gap-2">
          <FaBuilding className="h-5 w-5" />
          {supplier ? 'Edit Supplier' : 'New Supplier'}
        </CardTitle>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="address">Address & Terms</TabsTrigger>
              <TabsTrigger value="contacts">Contacts</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="supplier_code">Supplier Code</Label>
                  <Input
                    id="supplier_code"
                    value={formData.supplier_code}
                    onChange={(e) => handleInputChange('supplier_code', e.target.value)}
                    disabled={!!supplier}
                    className={errors.supplier_code ? 'border-red-500' : ''}
                  />
                  {errors.supplier_code && (
                    <p className="text-red-500 text-sm mt-1">{errors.supplier_code}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => handleInputChange('status', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="name">Supplier Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className={errors.name ? 'border-red-500' : ''}
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="company_name">Company Name *</Label>
                  <Input
                    id="company_name"
                    value={formData.company_name}
                    onChange={(e) => handleInputChange('company_name', e.target.value)}
                    className={errors.company_name ? 'border-red-500' : ''}
                  />
                  {errors.company_name && (
                    <p className="text-red-500 text-sm mt-1">{errors.company_name}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="tax_id">Tax ID (NPWP)</Label>
                  <Input
                    id="tax_id"
                    value={formData.tax_id || ''}
                    onChange={(e) => handleInputChange('tax_id', e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="phone">Phone *</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className={errors.phone ? 'border-red-500' : ''}
                  />
                  {errors.phone && (
                    <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className={errors.email ? 'border-red-500' : ''}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    value={formData.website || ''}
                    onChange={(e) => handleInputChange('website', e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="rating">Rating</Label>
                  <div className="flex items-center gap-1 mt-1">
                    {getRatingStars(formData.rating)}
                    <span className="ml-2 text-sm text-gray-600">
                      {formData.rating}/5
                    </span>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="address" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Label htmlFor="address">Address *</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    className={errors.address ? 'border-red-500' : ''}
                    rows={3}
                  />
                  {errors.address && (
                    <p className="text-red-500 text-sm mt-1">{errors.address}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    className={errors.city ? 'border-red-500' : ''}
                  />
                  {errors.city && (
                    <p className="text-red-500 text-sm mt-1">{errors.city}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="state">State/Province</Label>
                  <Input
                    id="state"
                    value={formData.state}
                    onChange={(e) => handleInputChange('state', e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="postal_code">Postal Code</Label>
                  <Input
                    id="postal_code"
                    value={formData.postal_code}
                    onChange={(e) => handleInputChange('postal_code', e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="country">Country</Label>
                  <Select
                    value={formData.country}
                    onValueChange={(value) => handleInputChange('country', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Indonesia">Indonesia</SelectItem>
                      <SelectItem value="Malaysia">Malaysia</SelectItem>
                      <SelectItem value="Singapore">Singapore</SelectItem>
                      <SelectItem value="Thailand">Thailand</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="payment_terms">Payment Terms (days)</Label>
                  <Input
                    id="payment_terms"
                    type="number"
                    value={formData.payment_terms}
                    onChange={(e) => handleInputChange('payment_terms', parseInt(e.target.value) || 0)}
                    className={errors.payment_terms ? 'border-red-500' : ''}
                  />
                  {errors.payment_terms && (
                    <p className="text-red-500 text-sm mt-1">{errors.payment_terms}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="credit_limit">Credit Limit</Label>
                  <Input
                    id="credit_limit"
                    type="number"
                    value={formData.credit_limit || ''}
                    onChange={(e) => handleInputChange('credit_limit', parseFloat(e.target.value) || 0)}
                    className={errors.credit_limit ? 'border-red-500' : ''}
                  />
                  {errors.credit_limit && (
                    <p className="text-red-500 text-sm mt-1">{errors.credit_limit}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="currency">Currency</Label>
                  <Select
                    value={formData.currency}
                    onValueChange={(value) => handleInputChange('currency', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="IDR">IDR - Indonesian Rupiah</SelectItem>
                      <SelectItem value="USD">USD - US Dollar</SelectItem>
                      <SelectItem value="EUR">EUR - Euro</SelectItem>
                      <SelectItem value="SGD">SGD - Singapore Dollar</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes || ''}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="contacts" className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Contact Persons</h3>
                <Button
                  type="button"
                  onClick={addContact}
                  className="bg-gradient-to-r from-red-600 to-orange-500"
                >
                  <FaPlus className="h-4 w-4 mr-2" />
                  Add Contact
                </Button>
              </div>

              {formData.contacts?.map((contact, index) => (
                <Card key={index} className="border-red-100">
                  <CardContent className="pt-4">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-2">
                        <FaUser className="h-4 w-4 text-red-600" />
                        <span className="font-medium">Contact {index + 1}</span>
                        {contact.is_primary && (
                          <Badge className="bg-red-100 text-red-800">Primary</Badge>
                        )}
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeContact(index)}
                        className="text-red-600 hover:bg-red-50"
                      >
                        <FaTrash className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>Name</Label>
                        <Input
                          value={contact.name}
                          onChange={(e) => updateContact(index, 'name', e.target.value)}
                        />
                      </div>

                      <div>
                        <Label>Position</Label>
                        <Input
                          value={contact.position}
                          onChange={(e) => updateContact(index, 'position', e.target.value)}
                        />
                      </div>

                      <div>
                        <Label>Phone</Label>
                        <Input
                          value={contact.phone}
                          onChange={(e) => updateContact(index, 'phone', e.target.value)}
                        />
                      </div>

                      <div>
                        <Label>Email</Label>
                        <Input
                          type="email"
                          value={contact.email}
                          onChange={(e) => updateContact(index, 'email', e.target.value)}
                        />
                      </div>

                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={`primary-${index}`}
                          checked={contact.is_primary}
                          onChange={(e) => updateContact(index, 'is_primary', e.target.checked)}
                          className="rounded border-red-300"
                        />
                        <Label htmlFor={`primary-${index}`}>Primary Contact</Label>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {(!formData.contacts || formData.contacts.length === 0) && (
                <div className="text-center py-8 text-gray-500">
                  <FaUser className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                  <p>No contacts added yet</p>
                  <p className="text-sm">Click "Add Contact" to add contact persons</p>
                </div>
              )}
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-4 pt-4 border-t border-red-100">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
            >
              <FaTimes className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-gradient-to-r from-red-600 to-orange-500"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              ) : (
                <FaSave className="h-4 w-4 mr-2" />
              )}
              {supplier ? 'Update Supplier' : 'Create Supplier'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
