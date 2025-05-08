import React from 'react';

interface StatusBadgeProps {
  status: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  let bgColor = 'bg-gray-100';
  let textColor = 'text-gray-800';
  let label = 'Unknown';

  switch (status) {
    case 'paid':
      bgColor = 'bg-green-100';
      textColor = 'text-green-800';
      label = 'Dibayar';
      break;
    case 'pending':
      bgColor = 'bg-yellow-100';
      textColor = 'text-yellow-800';
      label = 'Pending';
      break;
    case 'overdue':
      bgColor = 'bg-red-100';
      textColor = 'text-red-800';
      label = 'Jatuh Tempo';
      break;
    case 'canceled':
      bgColor = 'bg-gray-100';
      textColor = 'text-gray-800';
      label = 'Dibatalkan';
      break;
  }

  return (
    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${bgColor} ${textColor}`}>
      {label}
    </span>
  );
};

export default StatusBadge;
