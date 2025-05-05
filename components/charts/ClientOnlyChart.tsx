import React from 'react';
import dynamic from 'next/dynamic';

// Dynamically import ApexCharts with SSR disabled
const ApexChart = dynamic(() => import('react-apexcharts'), { ssr: false });

interface ClientOnlyChartProps {
  options: any;
  series: any;
  type: string;
  height: number;
  width?: string | number;
}

const ClientOnlyChart: React.FC<ClientOnlyChartProps> = ({ 
  options, 
  series, 
  type, 
  height, 
  width = '100%' 
}) => {
  return (
    <div className="w-full h-full">
      {typeof window !== 'undefined' && (
        <ApexChart
          options={options}
          series={series}
          type={type as any}
          height={height}
          width={width}
        />
      )}
    </div>
  );
};

export default ClientOnlyChart;
