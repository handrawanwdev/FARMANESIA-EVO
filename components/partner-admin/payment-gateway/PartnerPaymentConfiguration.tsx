import React, { useState, useEffect } from 'react';
import { 
  FaSave, FaTimes, FaCheckCircle, FaExclamationTriangle, 
  FaCreditCard, FaMoneyBillWave, FaStoreAlt, FaQrcode, 
  FaMobileAlt, FaRegClock, FaExchangeAlt, FaCog
} from 'react-icons/fa';

interface PaymentMethod {
  id: string;
  name: string;
  icon: React.ReactElement;
  enabled: boolean;
  fee: number;
  description: string;
}

interface PartnerPaymentConfigurationProps {
  partnerId: string;
  partnerName: string;
  onClose: () => void;
  onSave: (partnerId: string, methods: PaymentMethod[]) => void;
}

const PartnerPaymentConfiguration: React.FC<PartnerPaymentConfigurationProps> = ({
  partnerId,
  partnerName,
  onClose,
  onSave
}) => {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Mock data payment methods dengan fee default
  const defaultMethods: PaymentMethod[] = [
    {
      id: 'virtual_account',
      name: 'Virtual Account',
      icon: <FaMoneyBillWave />,
      enabled: true,
      fee: 4000,
      description: 'Pembayaran melalui Virtual Account bank (BCA, BRI, BNI, Mandiri, dll)'
    },
    {
      id: 'credit_card',
      name: 'Kartu Kredit/Debit',
      icon: <FaCreditCard />,
      enabled: true,
      fee: 2.9,
      description: 'Pembayaran dengan kartu kredit/debit (Visa, Mastercard, JCB)'
    },
    {
      id: 'ewallet',
      name: 'E-Wallet',
      icon: <FaMobileAlt />,
      enabled: true,
      fee: 1.5,
      description: 'Pembayaran melalui e-wallet (OVO, GoPay, DANA, LinkAja, ShopeePay)'
    },
    {
      id: 'retail_outlet',
      name: 'Retail Outlet',
      icon: <FaStoreAlt />,
      enabled: false,
      fee: 5000,
      description: 'Pembayaran melalui toko retail (Alfamart, Indomaret)'
    },
    {
      id: 'qris',
      name: 'QRIS',
      icon: <FaQrcode />,
      enabled: true,
      fee: 0.7,
      description: 'Pembayaran menggunakan QR code standar nasional Indonesia'
    }
  ];

  useEffect(() => {
    // Simulasi fetch data dari API
    const fetchPartnerMethods = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // Di implementasi nyata, ini akan memanggil API untuk mendapatkan konfigurasi partner
        // const response = await fetch(`/api/payment-gateway/xendit/partners/${partnerId}/methods`);
        // const data = await response.json();
        
        // Simulasi delay untuk mendapatkan data
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Gunakan data mock untuk sementara
        setMethods(defaultMethods);
      } catch (err) {
        console.error("Error fetching payment methods:", err);
        setError("Gagal memuat metode pembayaran. Silakan coba lagi.");
        // Fallback ke data default jika API gagal
        setMethods(defaultMethods);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchPartnerMethods();
  }, [partnerId]);

  const handleToggleMethod = (id: string) => {
    setMethods(prevMethods => 
      prevMethods.map(method => 
        method.id === id ? { ...method, enabled: !method.enabled } : method
      )
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setSuccess(null);
    
    try {
      // Di implementasi nyata, ini akan mengirim data ke API
      // const response = await fetch(`/api/payment-gateway/xendit/partners/${partnerId}/methods`, {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ methods })
      // });
      // const data = await response.json();
      
      // Simulasi delay API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess(`Konfigurasi pembayaran untuk ${partnerName} berhasil disimpan`);
      onSave(partnerId, methods);
    } catch (err) {
      console.error("Error saving payment methods:", err);
      setError("Gagal menyimpan konfigurasi. Silakan coba lagi.");
    } finally {
      setIsSaving(false);
    }
  };

  const formatFee = (fee: number) => {
    // Jika fee dibawah 100, diasumsikan dalam persentase
    if (fee < 100) {
      return `${fee}%`;
    }
    // Jika tidak, format sebagai IDR
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(fee);
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg border border-red-100 shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Mengonfigurasi Metode Pembayaran</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-red-700"
          >
            <FaTimes />
          </button>
        </div>
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600"></div>
          <span className="ml-3 text-gray-600">Memuat konfigurasi...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-red-100 shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Konfigurasi Metode Pembayaran</h2>
        <button 
          onClick={onClose}
          className="text-gray-500 hover:text-red-700"
        >
          <FaTimes />
        </button>
      </div>
      
      <div className="mb-4">
        <h3 className="font-medium text-gray-800">{partnerName}</h3>
        <p className="text-sm text-gray-600">Aktifkan metode pembayaran yang ingin ditawarkan oleh apotek ini.</p>
      </div>
      
      {error && (
        <div className="mb-4 bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded relative flex items-center">
          <FaExclamationTriangle className="mr-2" />
          {error}
        </div>
      )}
      
      {success && (
        <div className="mb-4 bg-green-50 border border-green-100 text-green-700 px-4 py-3 rounded relative flex items-center">
          <FaCheckCircle className="mr-2" />
          {success}
        </div>
      )}
      
      <div className="space-y-3 my-4">
        {methods.map(method => (
          <div 
            key={method.id}
            className={`border rounded-lg p-3 ${method.enabled ? 'border-red-200 bg-red-50' : 'border-gray-200'}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className={`h-9 w-9 flex items-center justify-center rounded-full ${method.enabled ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                  {method.icon}
                </div>
                <div className="ml-3">
                  <div className="font-medium">{method.name}</div>
                  <div className="text-xs text-gray-600">Biaya: {formatFee(method.fee)}</div>
                </div>
              </div>
              <div className="flex items-center">
                <label className="inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer"
                    checked={method.enabled}
                    onChange={() => handleToggleMethod(method.id)}
                  />
                  <div className={`relative w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer 
                    ${method.enabled ? 'peer-checked:after:translate-x-full peer-checked:after:border-white peer-checked:bg-gradient-to-r peer-checked:from-red-600 peer-checked:to-orange-500' : ''} 
                    after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all`}
                  ></div>
                </label>
                <button className="ml-3 text-gray-500 hover:text-red-600">
                  <FaCog className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-2">{method.description}</p>
          </div>
        ))}
      </div>
      
      <div className="flex justify-between mt-6">
        <button
          onClick={onClose}
          className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
        >
          Batal
        </button>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className={`px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md flex items-center ${isSaving ? 'opacity-70 cursor-not-allowed' : 'hover:from-red-700 hover:to-orange-600'}`}
        >
          {isSaving ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Menyimpan...
            </>
          ) : (
            <>
              <FaSave className="mr-2" />
              Simpan Konfigurasi
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default PartnerPaymentConfiguration;
