import React, { useState, useEffect, ReactElement } from 'react';
import { FaSpinner } from 'react-icons/fa';
import { ResponsiveContainer } from 'recharts';

type ClientOnlyChartProps = {
  children: ReactElement;
  width?: string | number;
  height: number;
};

const ClientOnlyChart: React.FC<ClientOnlyChartProps> = ({ children, width = '100%', height }) => {
  const [mounted, setMounted] = useState(false);

  // Only show chart on client-side
  useEffect(() => {
    setMounted(true);
    return () => {
      setMounted(false);
    };
  }, []);

  if (!mounted) {
    return (
      <div 
        className="flex justify-center items-center bg-gray-50 rounded-lg" 
        style={{ height: `${height}px` }}
      >
        <FaSpinner className="text-red-600 text-3xl animate-spin" />
      </div>
    );
  }

  return (
    <ResponsiveContainer width={width} height={height}>
      {children}
    </ResponsiveContainer>
  );
};

export default ClientOnlyChart;
