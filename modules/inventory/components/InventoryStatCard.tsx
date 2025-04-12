import React, { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { IconType } from 'react-icons';

interface InventoryStatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  subtitle?: string;
  gradient?: boolean;
  color?: 'orange' | 'red' | 'amber' | 'green' | 'red-orange';
}

const InventoryStatCard: React.FC<InventoryStatCardProps> = ({
  title,
  value,
  icon,
  subtitle,
  gradient = false,
  color = 'red-orange'
}) => {
  const getGradient = () => {
    switch (color) {
      case 'red':
        return 'from-red-500 to-orange-500';
      case 'red-orange':
        return 'from-red-600 to-orange-500';
      case 'amber':
        return 'from-amber-500 to-orange-500';
      case 'green':
        return 'from-green-500 to-teal-500';
      default:
        return 'from-red-600 to-orange-500';
    }
  };

  const getIconBg = () => {
    switch (color) {
      case 'red':
        return 'bg-red-50 text-red-600';
      case 'red-orange':
        return 'bg-red-50 text-red-600';
      case 'amber':
        return 'bg-amber-50 text-amber-600';
      case 'green':
        return 'bg-green-50 text-green-600';
      default:
        return 'bg-red-50 text-red-600';
    }
  };

  return (
    <Card className="overflow-hidden border border-red-100 rounded-xl shadow-md hover:shadow-lg transform hover:scale-102 transition-all duration-200 relative">
      {/* Top gradient bar */}
      <div className={`h-2 bg-gradient-to-r ${getGradient()}`}></div>
      
      {/* Subtle decorative background element */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-red-200/20 to-orange-200/20 rounded-full blur-xl transform translate-x-8 -translate-y-8"></div>
      
      <CardContent className="p-5 relative z-10">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-red-700 mb-1 font-medium">{title}</p>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
            {subtitle && (
              <p className="text-xs text-red-600/70 mt-1 font-medium">{subtitle}</p>
            )}
          </div>
          <div className={`w-14 h-14 rounded-lg bg-gradient-to-br ${getGradient()} shadow-md flex items-center justify-center text-white`}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default InventoryStatCard;
