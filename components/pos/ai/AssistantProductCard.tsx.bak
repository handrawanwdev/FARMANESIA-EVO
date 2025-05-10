import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';
import StockGuidance from './StockGuidance';
import {
  ShoppingBag,
  MapPin,
  PlusCircle,
  CheckCircle2,
  Info,
  ThumbsUp
} from 'lucide-react';

interface ProductRecommendation {
  id: string;
  name: string;
  category: string;
  price: number;
  discountPercent?: number;
  discountedPrice?: number;
  stock: number;
  location: string;
  isAvailable: boolean;
  reason: string;
  confidence: number;
  isBehindCounter: boolean;
  needsPrescription: boolean;
  alternatives?: Array<{
    id: string;
    name: string;
    price: number;
    stock: number;
  }>;
}

interface AssistantProductCardProps {
  product: ProductRecommendation;
  onAddToCart: (productId: string) => void;
  isSelected: boolean;
}

const AssistantProductCard: React.FC<AssistantProductCardProps> = ({
  product,
  onAddToCart,
  isSelected
}) => {
  const [showStockInfo, setShowStockInfo] = useState(false);

  // Format price to IDR
  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(price);
  };

  // Render confidence badge with appropriate color
  const renderConfidenceBadge = (confidence: number) => {
    if (confidence >= 80) {
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">{confidence}%</Badge>;
    } else if (confidence >= 60) {
      return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-200">{confidence}%</Badge>;
    } else {
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">{confidence}%</Badge>;
    }
  };

  // Get stock status badge
  const getStockBadge = (stock: number) => {
    if (stock > 20) {
      return <Badge className="bg-green-100 text-green-800">Stok: {stock}</Badge>;
    } else if (stock > 5) {
      return <Badge className="bg-orange-100 text-orange-800">Stok: {stock}</Badge>;
    } else {
      return <Badge className="bg-red-100 text-red-800">Stok terbatas: {stock}</Badge>;
    }
  };

  // Handle stock location click
  const handleShowStockLocation = () => {
    setShowStockInfo(true);
  };

  return (
    <>
      <Card 
        className={`border ${product.isAvailable ? 'border-red-100' : 'border-gray-200'} rounded-md hover:shadow-sm transition-shadow ${product.isAvailable ? 'bg-white' : 'bg-gray-50'}`}
      >
        <CardContent className="p-3">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <h4 className={`font-medium ${product.isAvailable ? 'text-gray-800' : 'text-gray-500'}`}>
                  {product.name}
                </h4>
                {product.needsPrescription && (
                  <Badge className="bg-blue-100 text-blue-800">Resep</Badge>
                )}
                {product.isBehindCounter && !product.needsPrescription && (
                  <Badge className="bg-purple-100 text-purple-800">OWA</Badge>
                )}
              </div>
              <p className="text-xs text-gray-500">{product.category}</p>
            </div>
            <div className="flex items-center space-x-2">
              {product.isAvailable ? getStockBadge(product.stock) : (
                <Badge className="bg-gray-100 text-gray-800">Tidak Tersedia</Badge>
              )}
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2">
                {product.discountPercent ? (
                  <>
                    <span className="text-sm font-medium text-gray-900">
                      {formatPrice(product.discountedPrice || (product.price * (1 - product.discountPercent / 100)))}
                    </span>
                    <span className="text-xs line-through text-gray-500">
                      {formatPrice(product.price)}
                    </span>
                    <Badge className="bg-red-100 text-red-800">-{product.discountPercent}%</Badge>
                  </>
                ) : (
                  <span className="text-sm font-medium text-gray-900">
                    {formatPrice(product.price)}
                  </span>
                )}
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 mt-1 text-xs text-gray-600 hover:bg-gray-100"
                onClick={handleShowStockLocation}
              >
                <MapPin className="h-3 w-3 mr-1 text-gray-400" />
                {product.location}
              </Button>
            </div>
            
            {product.isAvailable && (
              <Button 
                size="sm"
                variant="outline"
                className="border-red-200 text-red-600 hover:bg-red-50"
                onClick={() => onAddToCart(product.id)}
                disabled={isSelected}
              >
                {isSelected ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                    Ditambahkan
                  </>
                ) : (
                  <>
                    <PlusCircle className="h-4 w-4 mr-1" />
                    Tambahkan
                  </>
                )}
              </Button>
            )}
          </div>

          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-center">
              <ThumbsUp className="h-3 w-3 mr-1 text-gray-400" />
              <span className="text-xs text-gray-500 mr-2">Relevansi:</span>
              {renderConfidenceBadge(product.confidence)}
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs text-blue-600 hover:bg-blue-50"
              onClick={() => {
                toast({
                  title: "Alasan Rekomendasi",
                  description: product.reason,
                  variant: "default",
                });
              }}
            >
              <Info className="h-3 w-3 mr-1" />
              Info
            </Button>
          </div>

          {/* Alternatives */}
          {product.alternatives && product.alternatives.length > 0 && (
            <div className="mt-2 pt-2 border-t border-dashed border-red-100">
              <p className="text-xs font-medium text-gray-700 mb-1">Alternatif:</p>
              <div className="space-y-1">
                {product.alternatives.map((alt) => (
                  <div key={alt.id} className="flex justify-between items-center">
                    <span className="text-xs text-gray-600">{alt.name}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-700">{formatPrice(alt.price)}</span>
                      <Badge className="text-xs bg-gray-100 text-gray-800">Stok: {alt.stock}</Badge>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 px-2 text-xs text-red-600 hover:bg-red-50"
                        onClick={() => onAddToCart(alt.id)}
                        disabled={isSelected}
                      >
                        {isSelected ? "Ditambahkan" : "Tambah"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stock Guidance Dialog */}
      <Dialog open={showStockInfo} onOpenChange={setShowStockInfo}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="flex items-center text-xl font-bold text-gray-800">
              <ShoppingBag className="mr-2 h-5 w-5 text-red-500" />
              Informasi Lokasi Produk
            </DialogTitle>
          </DialogHeader>
          <StockGuidance
            productId={product.id}
            productName={product.name}
            onClose={() => setShowStockInfo(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AssistantProductCard;
