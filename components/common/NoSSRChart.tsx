import React from 'react';
import dynamic from 'next/dynamic';
import { ApexOptions } from 'apexcharts';

// Import ApexCharts dengan dynamic import dan tanpa SSR
const Chart = dynamic(() => import('react-apexcharts'), { 
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full w-full bg-gray-50 rounded-lg">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
    </div>
  )
});

// Properti untuk komponen NoSSRChart
interface NoSSRChartProps {
  options: ApexOptions;
  series: ApexAxisChartSeries | ApexNonAxisChartSeries;
  type: 'line' | 'area' | 'bar' | 'pie' | 'donut' | 'radialBar' | 'scatter' | 'bubble' | 'heatmap' | 'candlestick' | 'boxPlot' | 'radar' | 'polarArea' | 'rangeBar' | 'rangeArea' | 'treemap';
  height?: string | number;
  width?: string | number;
  className?: string;
}

/**
 * Komponen wrapper untuk ApexCharts yang menangani render client-side dengan benar
 * Mencegah error "Cannot read properties of undefined (reading 'node')" pada lingkungan SSR
 */
const NoSSRChart: React.FC<NoSSRChartProps> = ({ 
  options, 
  series, 
  type, 
  height = '100%', 
  width = '100%',
  className = '' 
}) => {
  // Menggunakan React.Fragment sebagai wrapper untuk memastikan render client-side saja
  return (
    <div className={className} style={{ height, width }}>
      <Chart
        options={options}
        series={series}
        type={type}
        height={height}
        width={width}
      />
    </div>
  );
};

export default NoSSRChart;
