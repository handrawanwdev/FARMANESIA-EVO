import React from 'react';

interface StatusBadgeProps {
  status: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  let bgColor = 'bg-gray-100';
  let textColor = 'text-gray-800';
  let label = status;

  switch (status.toLowerCase()) {
    case 'paid':
      bgColor = 'bg-green-100';
      textColor = 'text-green-800';
      label = 'Lunas';
      break;
    case 'pending':
      bgColor = 'bg-yellow-100';
      textColor = 'text-yellow-800';
      label = 'Menunggu';
      break;
    case 'overdue':
      bgColor = 'bg-red-100';
      textColor = 'text-red-800';
      label = 'Terlambat';
      break;
    case 'active':
      bgColor = 'bg-blue-100';
      textColor = 'text-blue-800';
      label = 'Aktif';
      break;
    case 'expiring':
      bgColor = 'bg-orange-100';
      textColor = 'text-orange-800';
      label = 'Hampir Habis';
      break;
    case 'expired':
      bgColor = 'bg-gray-100';
      textColor = 'text-gray-800';
      label = 'Kadaluarsa';
      break;
    case 'converted':
      bgColor = 'bg-purple-100';
      textColor = 'text-purple-800';
      label = 'Sudah Upgrade';
      break;
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bgColor} ${textColor}`}>
      {label}
    </span>
  );
};

export default StatusBadge;
