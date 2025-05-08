import React from 'react';
import { FreeTrialPharmacy } from '../../lib/billing-api';
import { FaStore } from 'react-icons/fa';

interface FreeTrialsTableProps {
  freeTrials: FreeTrialPharmacy[];
  isLoading: boolean;
  onConvertToPaid: (id: string) => void;
  onExtendTrial: (id: string) => void;
}

const FreeTrialsTable: React.FC<FreeTrialsTableProps> = ({
  freeTrials,
  isLoading,
  onConvertToPaid,
  onExtendTrial
}) => {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (freeTrials.length === 0) {
    return (
      <div className="text-center py-10 bg-white rounded-lg border border-red-100">
        <FaStore className="mx-auto h-10 w-10 text-gray-300 mb-2" />
        <h3 className="text-lg font-medium text-gray-900">Tidak ada apotek dalam masa uji coba</h3>
        <p className="text-gray-500 mt-1">Apotek yang sedang dalam masa uji coba gratis akan ditampilkan di sini</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-red-100">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Apotek
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Periode Trial
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Paket & Modul
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Lokasi
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {freeTrials.map((pharmacy) => (
            <tr key={pharmacy.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{pharmacy.name}</div>
                    <div className="text-xs text-gray-500">
                      {pharmacy.contactPerson} • {pharmacy.phoneNumber}
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex flex-col">
                  <span className="text-sm text-gray-900">{pharmacy.startDate} - {pharmacy.endDate}</span>
                  <div className={`text-xs ${
                    pharmacy.daysLeft <= 3 
                      ? 'text-red-600' 
                      : pharmacy.daysLeft <= 7 
                        ? 'text-yellow-600' 
                        : 'text-green-600'
                  }`}>
                    {pharmacy.daysLeft} hari tersisa
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex flex-col">
                  <span className="text-sm text-gray-900">{pharmacy.planType}</span>
                  <div className="text-xs text-gray-500">
                    {pharmacy.modules.join(', ')}
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {pharmacy.location}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div className="flex space-x-3">
                  <button 
                    onClick={() => onConvertToPaid(pharmacy.id)}
                    className="px-3 py-1 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md text-xs hover:opacity-90 transition-opacity"
                  >
                    Konversi ke Berbayar
                  </button>
                  <button 
                    onClick={() => onExtendTrial(pharmacy.id)} 
                    className="px-3 py-1 border border-red-600 text-red-600 rounded-md text-xs hover:bg-red-50 transition-colors"
                  >
                    Perpanjang Trial
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default FreeTrialsTable;
