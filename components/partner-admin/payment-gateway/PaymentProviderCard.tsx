import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { 
  FaCheckCircle, 
  FaExclamationTriangle, 
  FaCog, 
  FaExternalLinkAlt,
  FaKey
} from 'react-icons/fa';
import { getXenditAccounts, XenditAccount } from '../../../services/xendit-service';

interface PaymentProviderCardProps {
  provider?: string;
}

const PaymentProviderCard: React.FC<PaymentProviderCardProps> = ({ provider = 'xendit' }) => {
  const [accounts, setAccounts] = useState<XenditAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showConfigModal, setShowConfigModal] = useState(false);

  // Get provider information based on the provider name
  const getProviderInfo = () => {
    return {
      name: 'Xendit',
      logo: '/assets/images/payment/xendit-logo.png',
      logoFallback: 'https://cdn.xendit.co/logo/xendit-logo-color-cropped.svg',
      description: 'Penyedia layanan pembayaran digital terpercaya untuk bisnis di Indonesia dan Asia Tenggara.',
      website: 'https://www.xendit.co',
      apiDocs: 'https://developers.xendit.co/api-reference'
    };
  };
  
  // Fetch Xendit accounts
  useEffect(() => {
    const fetchAccounts = async () => {
      setIsLoading(true);
      try {
        const data = await getXenditAccounts();
        setAccounts(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching Xendit accounts:', err);
        setError('Failed to load Xendit accounts');
        setAccounts([]);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchAccounts();
  }, []);

  const providerInfo = getProviderInfo();
  
  // Compute stats
  const activeAccounts = accounts.filter(account => account.status === 'ACTIVE').length;
  const totalAccounts = accounts.length;
  const successRate = totalAccounts > 0 ? Math.round((activeAccounts / totalAccounts) * 100) : 0;
  
  // Handle image loading error for provider logo
  const [imgError, setImgError] = useState(false);
  const handleImgError = () => {
    setImgError(true);
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6 flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-red-600 mb-4"></div>
        <p className="text-sm text-gray-500">Loading Xendit data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
        <div className="flex items-center mb-4 text-red-600">
          <FaExclamationTriangle className="h-5 w-5 mr-2" />
          <h3 className="font-medium">Connection Error</h3>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          Unable to connect to Xendit. Please check your configuration and try again.
        </p>
        <button 
          onClick={() => window.location.reload()}
          className="text-sm px-3 py-1.5 bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white rounded-md"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6">
      {/* Provider header */}
      <div className="flex items-center mb-4 space-x-3">
        <div className="relative h-10 w-10 overflow-hidden rounded-md flex-shrink-0">
          {!imgError ? (
            <Image
              src={providerInfo.logo}
              alt={providerInfo.name}
              width={40}
              height={40}
              className="object-contain"
              onError={handleImgError}
            />
          ) : (
            <Image
              src={providerInfo.logoFallback}
              alt={providerInfo.name}
              width={40}
              height={40}
              className="object-contain"
            />
          )}
        </div>
        <div>
          <h3 className="font-medium text-gray-900">{providerInfo.name}</h3>
          <span className="inline-flex items-center text-sm text-green-600">
            <FaCheckCircle className="h-3 w-3 mr-1" />
            Connected
          </span>
        </div>
      </div>
      
      {/* Provider description */}
      <p className="text-sm text-gray-600 mb-4">
        {providerInfo.description}
      </p>
      
      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-gray-50 p-3 rounded-md">
          <div className="text-xs text-gray-500 mb-1">Akun Aktif</div>
          <div className="text-lg font-semibold">{activeAccounts}</div>
        </div>
        <div className="bg-gray-50 p-3 rounded-md">
          <div className="text-xs text-gray-500 mb-1">Total Akun</div>
          <div className="text-lg font-semibold">{totalAccounts}</div>
        </div>
        <div className="bg-gray-50 p-3 rounded-md">
          <div className="text-xs text-gray-500 mb-1">Rate Sukses</div>
          <div className="text-lg font-semibold">{successRate}%</div>
        </div>
      </div>
      
      {/* Account list */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Akun Terhubung</h4>
        {accounts.length > 0 ? (
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {accounts.map((account) => (
              <div 
                key={account.id} 
                className="flex items-center justify-between p-2 bg-gray-50 rounded-md text-sm"
              >
                <div className="flex items-center">
                  <span className={`mr-2 h-2 w-2 rounded-full ${
                    account.status === 'ACTIVE' ? 'bg-green-500' : 'bg-amber-500'
                  }`}></span>
                  <span className="text-gray-800">{account.business_name}</span>
                </div>
                <span className="text-xs text-gray-500">{account.email}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-sm text-gray-500 p-2 bg-gray-50 rounded-md">
            Belum ada akun terhubung
          </div>
        )}
      </div>
      
      {/* Actions */}
      <div className="border-t border-gray-200 pt-4 flex justify-between">
        <a 
          href={providerInfo.website} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-sm flex items-center text-red-600 hover:text-red-800"
        >
          <FaExternalLinkAlt className="h-3 w-3 mr-1" />
          Visit Website
        </a>
        <div>
          <button
            onClick={() => setShowConfigModal(true)}
            className="text-sm px-3 py-1.5 bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white rounded-md flex items-center"
          >
            <FaKey className="h-3 w-3 mr-1" />
            Configure API
          </button>
        </div>
      </div>
      
      {/* Modal placeholder - in a real app, you'd have a proper modal component */}
      {showConfigModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-lg font-semibold mb-4">Configure Xendit API</h2>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                API Key
              </label>
              <input 
                type="password" 
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                defaultValue="••••••••••••••••••••"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Callback URL
              </label>
              <input 
                type="text" 
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                defaultValue="https://farmanesia.com/api/webhooks/payment"
              />
            </div>
            <div className="flex justify-end space-x-2">
              <button 
                onClick={() => setShowConfigModal(false)}
                className="px-3 py-1.5 border border-gray-300 rounded-md text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  alert('API settings saved');
                  setShowConfigModal(false);
                }}
                className="px-3 py-1.5 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md text-sm"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentProviderCard;
