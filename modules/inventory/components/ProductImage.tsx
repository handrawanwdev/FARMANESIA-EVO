import React, { useState } from 'react';
import Image from 'next/image';
import { FaBoxOpen } from 'react-icons/fa';

// Gambar default untuk obat-obatan diwakili oleh beberapa kategori
const DEFAULT_IMAGES = {
  default: '/images/defaults/medicine-default.svg',
  capsule: '/images/defaults/medicine-capsule.svg',
  tablet: '/images/defaults/medicine-tablet.svg',
  syrup: '/images/defaults/medicine-syrup.svg',
  injection: '/images/defaults/medicine-injection.svg',
  cream: '/images/defaults/medicine-cream.svg'
};

type ProductImageSize = 'small' | 'medium' | 'large' | 'full';

interface ProductImageProps {
  imageUrl?: string | null;
  productName: string;
  productType?: 'default' | 'capsule' | 'tablet' | 'syrup' | 'injection' | 'cream';
  size?: ProductImageSize;
  className?: string;
  showPlaceholder?: boolean;
}

const getImageDimensions = (size: ProductImageSize) => {
  switch (size) {
    case 'small':
      return { width: 48, height: 48 };
    case 'medium':
      return { width: 80, height: 80 };
    case 'large':
      return { width: 120, height: 120 };
    case 'full':
      return { width: 0, height: 0 }; // Full width/height will be set by container
    default:
      return { width: 80, height: 80 };
  }
};

const ProductImage: React.FC<ProductImageProps> = ({
  imageUrl,
  productName,
  productType = 'default',
  size = 'medium',
  className = '',
  showPlaceholder = true
}) => {
  const [imageError, setImageError] = useState(false);
  const dimensions = getImageDimensions(size);
  
  // Menentukan gambar default berdasarkan tipe produk
  const defaultImage = DEFAULT_IMAGES[productType] || DEFAULT_IMAGES.default;
  
  // Jika tidak ada imageUrl atau terjadi error saat memuat gambar
  const shouldUseDefault = !imageUrl || imageError;
  
  // CSS untuk container
  const containerStyles = {
    position: 'relative' as const,
    width: size === 'full' ? '100%' : `${dimensions.width}px`,
    height: size === 'full' ? '100%' : `${dimensions.height}px`,
    borderRadius: '0.375rem', // Rounded-md
    overflow: 'hidden' as const,
  };
  
  // CSS untuk placeholder
  const placeholderStyles = {
    display: 'flex' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    width: '100%',
    height: '100%',
    backgroundColor: '#f3f4f6', // bg-gray-100
  };
  
  if (shouldUseDefault) {
    // Menampilkan gambar default dengan tema merah-orange
    return (
      <div 
        style={containerStyles} 
        className={`bg-gradient-to-br from-red-50 to-orange-50 ${className}`}
      >
        <div style={{ position: 'relative' as const, width: '100%', height: '100%' }}>
          {/* Fallback jika ada error loading SVG */}
          <div className="absolute inset-0 flex items-center justify-center">
            <FaBoxOpen className="text-red-300" size={size === 'small' ? 20 : size === 'medium' ? 30 : 40} />
          </div>
          
          <Image
            src={defaultImage}
            alt={productName || 'Product Image'}
            layout={size === 'full' ? 'fill' : 'fixed'}
            width={size !== 'full' ? dimensions.width : undefined}
            height={size !== 'full' ? dimensions.height : undefined}
            objectFit="contain"
            priority={true}
            className="rounded-md"
            onError={() => setImageError(true)}
          />
        </div>
        <div className="absolute inset-0 border border-red-200 rounded-md"></div>
      </div>
    );
  }
  
  // Menampilkan gambar asli jika tersedia
  return (
    <div 
      style={containerStyles} 
      className={className}
    >
      {/* Fallback jika ada error loading image */}
      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50">
        <FaBoxOpen className="text-red-300" size={size === 'small' ? 20 : size === 'medium' ? 30 : 40} />
      </div>
      
      <Image
        src={imageUrl || ''}
        alt={productName || 'Product Image'}
        layout={size === 'full' ? 'fill' : 'fixed'}
        width={size !== 'full' ? dimensions.width : undefined}
        height={size !== 'full' ? dimensions.height : undefined}
        objectFit="cover"
        priority={true}
        className="rounded-md"
        onError={() => setImageError(true)}
      />
    </div>
  );
};

export default ProductImage;
