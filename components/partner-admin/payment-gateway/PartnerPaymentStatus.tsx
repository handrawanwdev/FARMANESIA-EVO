import React, { useState, useEffect } from 'react';
import { FaCheckCircle, FaTimesCircle, FaQuestionCircle, FaCog, FaPlus } from 'react-icons/fa';

interface Partner {
  id: number | string;
  name: string;
  isConfigured: boolean;
  providers: string[];
  preferredMethods: string[];
  status: string;
}

interface PartnerPaymentStatusProps {
  partners?: Partner[];
}

const PartnerPaymentStatus: React.FC<PartnerPaymentStatusProps> = ({ partners: propPartners }) => {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // If partners are provided as props, use them
    if (propPartners && propPartners.length > 0) {
      setPartners(propPartners);
      return;
    }

    // Otherwise, fetch from API
    const fetchPartners = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/payment-gateway/xendit?type=partners');
        const result = await response.json();
        
        if (result.success && result.data) {
          setPartners(result.data);
        } else if (result.fallback) {
          console.warn('Using fallback data for partners');
          setPartners(result.fallback);
        } else {
          // If no actual data or fallback, use mock data
          setPartners(mockPartners);
        }
      } catch (err) {
        console.error('Error fetching partners:', err);
        setError('Failed to load partner data');
        // Use mock data as fallback
        setPartners(mockPartners);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPartners();
  }, [propPartners]);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-6 text-center">
        <div className="text-red-600 mb-3">
          <FaTimesCircle className="h-12 w-12 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-red-800 mb-2">Failed to load partner data</h3>
        <p className="text-red-600 mb-4">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md hover:from-red-700 hover:to-orange-600"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-red-100 rounded-lg shadow-sm p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Partner Integration Status</h3>
        <button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white px-3 py-1.5 rounded-md text-sm flex items-center">
          <FaPlus className="mr-2 h-3 w-3" />
          Connect New Partner
        </button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-red-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                Partner Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                Configured
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                Payment Providers
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                Preferred Methods
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-red-700 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {partners && partners.map((partner) => (
              <tr 
                key={partner.id} 
                className="hover:bg-red-50 transition-colors"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{partner.name}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    partner.status === 'active' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {partner.status === 'active' ? 'Active' : 'Pending'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    {partner.isConfigured ? (
                      <FaCheckCircle className="text-green-500 h-5 w-5" />
                    ) : (
                      <FaTimesCircle className="text-red-500 h-5 w-5" />
                    )}
                    <span className="ml-2 text-sm text-gray-500">
                      {partner.isConfigured ? 'Configured' : 'Not Configured'}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-500">
                    {partner.providers && partner.providers.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {partner.providers.map((provider, index) => (
                          <span 
                            key={index}
                            className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700"
                          >
                            {provider}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-gray-400">None</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-500">
                    {partner.preferredMethods && partner.preferredMethods.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {partner.preferredMethods.map((method, index) => (
                          <span 
                            key={index}
                            className="inline-flex items-center rounded-full bg-purple-50 px-2 py-0.5 text-xs font-medium text-purple-700"
                          >
                            {method}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-gray-400">None</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button className="text-red-600 hover:text-red-800 mr-4">
                    View
                  </button>
                  <button className="inline-flex items-center text-gray-700 bg-gray-100 hover:bg-gray-200 px-2.5 py-1 rounded-md text-xs">
                    <FaCog className="mr-1 h-3 w-3" />
                    Configure
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(!partners || partners.length === 0) && (
          <div className="py-8 text-center text-gray-500">
            No partners found
          </div>
        )}
      </div>
      
      {partners && partners.length > 0 && (
        <div className="mt-4 border-t border-gray-200 pt-4 text-sm text-gray-500 flex justify-between items-center">
          <div>Showing {partners.length} partners</div>
          <div>
            <button className="text-red-600 hover:text-red-800">
              View All Partners
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Mock data for fallback
const mockPartners: Partner[] = [
  { 
    id: 1, 
    name: "Apotek Sehat Sejahtera", 
    isConfigured: true, 
    providers: ["Xendit", "Midtrans"], 
    preferredMethods: ["DANA", "BCA VA", "Credit Card"], 
    status: "active" 
  },
  { 
    id: 2, 
    name: "Farmasi Utama", 
    isConfigured: true, 
    providers: ["Xendit"], 
    preferredMethods: ["DANA", "BCA VA"], 
    status: "active" 
  },
  { 
    id: 3, 
    name: "Apotek Sentosa", 
    isConfigured: true, 
    providers: ["Xendit", "Midtrans"], 
    preferredMethods: ["OVO", "BNI VA", "Credit Card"], 
    status: "active" 
  },
  { 
    id: 4, 
    name: "Kimia Farma Cab.31", 
    isConfigured: true, 
    providers: ["Midtrans"], 
    preferredMethods: ["BRI VA", "Credit Card"], 
    status: "active" 
  },
  { 
    id: 5, 
    name: "Apotek Sehatku", 
    isConfigured: true, 
    providers: ["Midtrans"], 
    preferredMethods: ["Mandiri VA", "Credit Card", "GoPay"], 
    status: "active" 
  },
  { 
    id: 6, 
    name: "Apotek Jaya Sentosa", 
    isConfigured: false, 
    providers: [], 
    preferredMethods: [], 
    status: "pending" 
  },
  { 
    id: 7, 
    name: "Farmasi Global", 
    isConfigured: false, 
    providers: [], 
    preferredMethods: [], 
    status: "pending" 
  }
];

export default PartnerPaymentStatus;
