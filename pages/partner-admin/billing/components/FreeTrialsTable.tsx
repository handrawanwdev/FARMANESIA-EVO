import React from 'react';
import { FaEye, FaStore } from 'react-icons/fa';
import StatusBadge from './StatusBadge';

interface FreeTrialPharmacy {
  id: string;
  partnerId: string;
  partnerName: string;
  planType: string;
  startDate: Date;
  endDate: Date;
  daysLeft: number;
  status: string;
}

interface FreeTrialsTableProps {
  freeTrials: FreeTrialPharmacy[];
  loading: boolean;
  onConvertTrial: (id: string) => void;
  onExtendTrial: (id: string) => void;
  onViewDetails: (id: string) => void;
}

const FreeTrialsTable: React.FC<FreeTrialsTableProps> = ({
  freeTrials = [],
  loading,
  onConvertTrial,
  onExtendTrial,
  onViewDetails
}) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (!freeTrials || freeTrials.length === 0) {
    return (
      <div className="text-center py-10 bg-white">
        <FaStore className="mx-auto h-10 w-10 text-gray-300 mb-2" />
        <p className="text-gray-500">Tidak ada apotek dalam masa uji coba</p>
        <p className="text-sm text-gray-400 mt-1">Coba sesuaikan filter pencarian Anda</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Apotek
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Paket
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Tanggal Mulai
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Berakhir Pada
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Sisa Hari
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {freeTrials.map((pharmacy) => (
            <tr key={pharmacy.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {pharmacy.partnerName}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {pharmacy.planType}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {new Date(pharmacy.startDate).toLocaleDateString('id-ID')}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {new Date(pharmacy.endDate).toLocaleDateString('id-ID')}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {pharmacy.daysLeft} hari
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <StatusBadge status={pharmacy.status} />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm">
                <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2">
                  <button
                    onClick={() => onViewDetails(pharmacy.id)}
                    className="text-blue-600 hover:text-blue-800"
                    title="Lihat Detail"
                  >
                    <FaEye />
                  </button>
                  {(pharmacy.status === 'active' || pharmacy.status === 'expiring') && (
                    <>
                      <button
                        onClick={() => onConvertTrial(pharmacy.id)}
                        className="px-2 py-1 text-xs text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-md hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                      >
                        Upgrade
                      </button>
                      <button
                        onClick={() => onExtendTrial(pharmacy.id)}
                        className="px-2 py-1 text-xs text-red-600 bg-white border border-red-200 rounded-md hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                      >
                        Perpanjang
                      </button>
                    </>
                  )}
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
