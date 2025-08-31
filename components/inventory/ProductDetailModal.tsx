import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/components/ui/use-toast';
import {
  FaBoxOpen,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaExclamationTriangle,
  FaShoppingCart,
  FaDollarSign,
  FaWarehouse,
  FaBarcode,
  FaLayerGroup,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaArrowRight,
} from 'react-icons/fa';

export interface ProductDetail {
  id: string;
  name: string;
  sku?: string;
  category: string;
  currentStock: number;
  minStock: number;
  reorderPoint: number;
  price: number;
  purchasePrice?: number;
  expiryDate?: Date;
  location?: string;
  shelf?: string;
  supplier?: string;
  unit: string;
  status: 'normal' | 'low_stock' | 'out_of_stock' | 'expiring' | 'expired';
  condition: 'good' | 'damaged' | 'expired';
  lastUpdated?: Date;
  description?: string;
}

interface ProductDetailModalProps {
  product: ProductDetail | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToDefekta?: (product: ProductDetail) => void;
}

const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  onClose,
  onAddToDefekta,
}) => {
  const [isAddingToDefekta, setIsAddingToDefekta] = useState(false);

  if (!product) return null;

  const formatRupiah = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(date);
  };

  const getDaysUntilExpiry = (expiryDate: Date): number => {
    const today = new Date();
    const diffTime = expiryDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      normal: { color: 'bg-green-100 text-green-800 border-green-200', label: 'Normal' },
      low_stock: { color: 'bg-orange-100 text-orange-800 border-orange-200', label: 'Stok Rendah' },
      out_of_stock: { color: 'bg-red-100 text-red-800 border-red-200', label: 'Stok Habis' },
      expiring: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Akan Kadaluarsa' },
      expired: { color: 'bg-red-100 text-red-800 border-red-200', label: 'Kadaluarsa' },
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.normal;
    return <Badge className={config.color}>{config.label}</Badge>;
  };

  const getConditionBadge = (condition: string) => {
    const conditionConfig = {
      good: { color: 'bg-green-100 text-green-800 border-green-200', label: 'Baik', icon: FaCheckCircle },
      damaged: { color: 'bg-orange-100 text-orange-800 border-orange-200', label: 'Rusak', icon: FaExclamationTriangle },
      expired: { color: 'bg-red-100 text-red-800 border-red-200', label: 'Kadaluarsa', icon: FaTimesCircle },
    };
    
    const config = conditionConfig[condition as keyof typeof conditionConfig] || conditionConfig.good;
    const IconComponent = config.icon;
    
    return (
      <Badge className={config.color}>
        <IconComponent className="w-3 h-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const handleAddToDefekta = async () => {
    if (!onAddToDefekta) return;
    
    setIsAddingToDefekta(true);
    try {
      await onAddToDefekta(product);
      toast({
        title: "Berhasil",
        description: `${product.name} telah ditambahkan ke daftar defekta`,
      });
      onClose();
    } catch (error) {
      toast({
        title: "Gagal",
        description: "Terjadi kesalahan saat menambahkan ke defekta",
        variant: "destructive",
      });
    } finally {
      setIsAddingToDefekta(false);
    }
  };

  const needsReorder = product.currentStock <= product.reorderPoint;
  const isExpiringSoon = product.expiryDate && getDaysUntilExpiry(product.expiryDate) <= 90;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl">
            <div className="bg-gradient-to-r from-red-600 to-orange-500 p-2 rounded-lg mr-3">
              <FaBoxOpen className="h-5 w-5 text-white" />
            </div>
            Detail Produk: {product.name}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <FaBoxOpen className="mr-2 h-4 w-4" />
                Informasi Dasar
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="font-medium">Nama Produk:</span>
                <span>{product.name}</span>
              </div>
              
              {product.sku && (
                <div className="flex justify-between items-center">
                  <span className="font-medium flex items-center">
                    <FaBarcode className="mr-1 h-3 w-3" />
                    SKU:
                  </span>
                  <span className="font-mono text-sm">{product.sku}</span>
                </div>
              )}
              
              <div className="flex justify-between items-center">
                <span className="font-medium flex items-center">
                  <FaLayerGroup className="mr-1 h-3 w-3" />
                  Kategori:
                </span>
                <span>{product.category}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="font-medium">Unit:</span>
                <span>{product.unit}</span>
              </div>
              
              {product.description && (
                <div>
                  <span className="font-medium">Deskripsi:</span>
                  <p className="text-sm text-gray-600 mt-1">{product.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Stock Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <FaWarehouse className="mr-2 h-4 w-4" />
                Informasi Stok
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="font-medium">Stok Saat Ini:</span>
                <span className={`font-bold ${needsReorder ? 'text-red-600' : 'text-green-600'}`}>
                  {product.currentStock} {product.unit}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="font-medium">Stok Minimum:</span>
                <span>{product.minStock} {product.unit}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="font-medium">Titik Reorder:</span>
                <span>{product.reorderPoint} {product.unit}</span>
              </div>
              
              {needsReorder && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center text-red-700">
                    <FaExclamationTriangle className="mr-2 h-4 w-4" />
                    <span className="font-medium">Perlu Order: {product.reorderPoint - product.currentStock} {product.unit}</span>
                  </div>
                </div>
              )}
              
              {/* Stock Level Progress Bar */}
              <div>
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Level Stok</span>
                  <span>{Math.round((product.currentStock / product.reorderPoint) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      product.currentStock <= product.reorderPoint * 0.5 
                        ? 'bg-red-500' 
                        : product.currentStock <= product.reorderPoint 
                        ? 'bg-orange-500' 
                        : 'bg-green-500'
                    }`}
                    style={{ width: `${Math.min((product.currentStock / product.reorderPoint) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Location & Status */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <FaMapMarkerAlt className="mr-2 h-4 w-4" />
                Lokasi & Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {product.location && (
                <div className="flex justify-between items-center">
                  <span className="font-medium flex items-center">
                    <FaMapMarkerAlt className="mr-1 h-3 w-3" />
                    Lokasi:
                  </span>
                  <span>{product.location}</span>
                </div>
              )}
              
              {product.shelf && (
                <div className="flex justify-between items-center">
                  <span className="font-medium">Rak:</span>
                  <span>{product.shelf}</span>
                </div>
              )}
              
              <div className="flex justify-between items-center">
                <span className="font-medium">Status:</span>
                {getStatusBadge(product.status)}
              </div>
              
              <div className="flex justify-between items-center">
                <span className="font-medium">Kondisi:</span>
                {getConditionBadge(product.condition)}
              </div>
              
              {product.supplier && (
                <div className="flex justify-between items-center">
                  <span className="font-medium">Supplier:</span>
                  <span>{product.supplier}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Price & Expiry Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <FaDollarSign className="mr-2 h-4 w-4" />
                Harga & Kadaluarsa
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="font-medium">Harga Jual:</span>
                <span className="font-bold text-green-600">{formatRupiah(product.price)}</span>
              </div>
              
              {product.purchasePrice && (
                <div className="flex justify-between items-center">
                  <span className="font-medium">Harga Beli:</span>
                  <span>{formatRupiah(product.purchasePrice)}</span>
                </div>
              )}
              
              {product.expiryDate && (
                <div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium flex items-center">
                      <FaCalendarAlt className="mr-1 h-3 w-3" />
                      Tanggal Kadaluarsa:
                    </span>
                    <span>{formatDate(product.expiryDate)}</span>
                  </div>
                  
                  {isExpiringSoon && (
                    <div className={`p-3 mt-2 border rounded-lg ${
                      getDaysUntilExpiry(product.expiryDate) <= 30 
                        ? 'bg-red-50 border-red-200' 
                        : 'bg-orange-50 border-orange-200'
                    }`}>
                      <div className={`flex items-center ${
                        getDaysUntilExpiry(product.expiryDate) <= 30 ? 'text-red-700' : 'text-orange-700'
                      }`}>
                        <FaClock className="mr-2 h-4 w-4" />
                        <span className="font-medium">
                          {getDaysUntilExpiry(product.expiryDate)} hari lagi kadaluarsa
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {product.lastUpdated && (
                <div className="flex justify-between items-center text-sm text-gray-500">
                  <span>Terakhir diupdate:</span>
                  <span>{formatDate(product.lastUpdated)}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <Separator className="my-4" />
        
        <div className="flex justify-between items-center">
          <div className="text-sm text-gray-500">
            {(needsReorder || isExpiringSoon) && (
              <span className="flex items-center text-orange-600">
                <FaExclamationTriangle className="mr-1 h-3 w-3" />
                Produk ini memerlukan perhatian
              </span>
            )}
          </div>
          
          <div className="flex space-x-3">
            <Button variant="outline" onClick={onClose}>
              Tutup
            </Button>
            
            {(needsReorder || isExpiringSoon) && onAddToDefekta && (
              <Button
                onClick={handleAddToDefekta}
                disabled={isAddingToDefekta}
                className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
              >
                {isAddingToDefekta ? (
                  <>
                    <FaClock className="mr-2 h-4 w-4 animate-spin" />
                    Menambahkan...
                  </>
                ) : (
                  <>
                    <FaShoppingCart className="mr-2 h-4 w-4" />
                    Tambah ke Defekta
                    <FaArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductDetailModal;
