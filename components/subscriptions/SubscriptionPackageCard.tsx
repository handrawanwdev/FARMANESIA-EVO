import React from 'react';
import { FaCheck, FaTimes, FaStar, FaUsers, FaStore, FaTrash, FaEdit } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { SubscriptionFeature, SubscriptionPackage } from '@/hooks/useSubscriptions';

interface SubscriptionPackageCardProps {
  package: SubscriptionPackage;
  onEdit: (pkg: SubscriptionPackage) => void;
  onDelete: (pkg: SubscriptionPackage) => void;
}

const SubscriptionPackageCard: React.FC<SubscriptionPackageCardProps> = ({
  package: pkg,
  onEdit,
  onDelete,
}) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <Card className="h-full border-red-100 hover:shadow-md transition-shadow duration-300">
      <CardHeader className={`pb-2 ${pkg.isPopular ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'border-b border-red-100'}`}>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-xl font-bold">{pkg.name}</CardTitle>
            <CardDescription className={`${pkg.isPopular ? 'text-white/80' : 'text-gray-500'}`}>
              {pkg.description}
            </CardDescription>
          </div>
          <div className="flex space-x-1">
            {pkg.isPopular && (
              <Badge variant="outline" className="bg-white text-red-600 border-white">
                <FaStar className="mr-1" /> Popular
              </Badge>
            )}
            <Badge variant={pkg.active ? 'outline' : 'secondary'} className={pkg.active ? 'bg-green-100 text-green-700 border-green-200' : ''}>
              {pkg.active ? 'Active' : 'Inactive'}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="mb-4">
          <div className="text-3xl font-bold text-gray-900">{formatPrice(pkg.price)}</div>
          <div className="text-sm text-gray-500">
            per {pkg.billingCycle === 'monthly' ? 'bulan' : pkg.billingCycle === 'quarterly' ? '3 bulan' : 'tahun'}
          </div>
        </div>

        <div className="flex items-center mb-3 text-sm">
          <FaUsers className="text-red-500 mr-2" />
          <span>Max {pkg.maxUsers} pengguna</span>
        </div>
        
        <div className="flex items-center mb-4 text-sm">
          <FaStore className="text-red-500 mr-2" />
          <span>Max {pkg.maxBranches} cabang</span>
        </div>
        
        {pkg.creditScoreThreshold > 0 && (
          <div className="bg-red-50 text-red-700 px-3 py-2 rounded-md mb-4 text-sm">
            Persyaratan: Skor kredit minimal {pkg.creditScoreThreshold}
          </div>
        )}

        <div className="space-y-2 mb-4">
          <h4 className="font-medium text-gray-700 mb-2">Fitur Modul:</h4>
          {pkg.features.map((feature: SubscriptionFeature) => (
            <div key={feature.id} className="flex items-center text-sm">
              {feature.included ? (
                <FaCheck className="text-green-500 mr-2 flex-shrink-0" />
              ) : (
                <FaTimes className="text-gray-300 mr-2 flex-shrink-0" />
              )}
              <span className={feature.included ? 'text-gray-800' : 'text-gray-400'}>
                {feature.name}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex justify-end pt-2 border-t border-red-50">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50">
              Actions
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => onEdit(pkg)}>
              <FaEdit className="mr-2" /> Edit Paket
            </DropdownMenuItem>
            <DropdownMenuItem className="text-red-600" onClick={() => onDelete(pkg)}>
              <FaTrash className="mr-2" /> Hapus Paket
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardFooter>
    </Card>
  );
};

export default SubscriptionPackageCard;
