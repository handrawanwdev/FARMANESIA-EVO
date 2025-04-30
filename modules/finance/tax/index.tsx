import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import PPNComponent from './PPNComponent';
import PPh21Component from './PPh21Component';
import { 
  FaChartBar, 
  FaFileInvoice, 
  FaIdCard, 
  FaBuilding, 
  FaExternalLinkAlt, 
  FaFileAlt 
} from 'react-icons/fa';

// Navigation items
const taxNavigationItems = [
  {
    id: 'ppn',
    label: 'PPN',
    description: 'Pajak Pertambahan Nilai',
    icon: <FaFileInvoice className="h-5 w-5" />
  },
  {
    id: 'pph21',
    label: 'PPh21',
    description: 'Pajak Penghasilan Pasal 21',
    icon: <FaIdCard className="h-5 w-5" />
  },
  {
    id: 'corporate',
    label: 'PPh Badan',
    description: 'Pajak Penghasilan Badan',
    icon: <FaBuilding className="h-5 w-5" />
  },
  {
    id: 'faktur',
    label: 'Faktur Pajak',
    description: 'Manajemen Faktur Pajak',
    icon: <FaFileAlt className="h-5 w-5" />
  },
  {
    id: 'djp',
    label: 'DJP Online',
    description: 'Integrasi DJP Online',
    icon: <FaExternalLinkAlt className="h-5 w-5" />
  },
  {
    id: 'reports',
    label: 'Laporan Pajak',
    description: 'Laporan Komprehensif',
    icon: <FaChartBar className="h-5 w-5" />
  }
];

const TaxModule: React.FC = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>('ppn');
  
  // Get current route for highlighting active nav item
  const currentPath = router.pathname;
  
  // Render active tax component based on tab
  const renderTaxComponent = () => {
    switch (activeTab) {
      case 'ppn':
        return <PPNComponent />;
      case 'pph21':
        return <PPh21Component />;
      case 'corporate':
        return <div className="p-10 text-center text-gray-500">PPh Badan module coming soon</div>;
      case 'faktur':
        return <div className="p-10 text-center text-gray-500">Faktur Pajak module coming soon</div>;
      case 'djp':
        return <div className="p-10 text-center text-gray-500">DJP Online integration coming soon</div>;
      case 'reports':
        return <div className="p-10 text-center text-gray-500">Tax reports module coming soon</div>;
      default:
        return <PPNComponent />;
    }
  };
  
  return (
    <div className="container px-4 py-6 mx-auto max-w-7xl">
      {/* Horizontal Navigation */}
      <Card className="border-red-100 shadow-sm bg-white mb-6">
        <CardContent className="p-4">
          <div className="flex overflow-x-auto pb-2 -mx-2">
            {taxNavigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center px-4 py-3 mx-2 rounded-lg transition-colors ${
                  activeTab === item.id
                    ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
                    : 'hover:bg-red-50 hover:text-red-600'
                }`}
              >
                <div className="flex items-center justify-center mb-1">
                  {item.icon}
                </div>
                <div className="text-sm font-medium">{item.label}</div>
                <div className="text-xs opacity-80">{item.description}</div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
      
      {/* Active Tax Component */}
      {renderTaxComponent()}
    </div>
  );
};

export default TaxModule;
