import React from 'react';
import dynamic from 'next/dynamic';
import { FaChartBar, FaChartPie, FaChartLine } from 'react-icons/fa';

// Dynamically import ApexCharts to avoid SSR issues
const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

interface CustomerChartsProps {
  chartData: {
    newCustomersChart: {
      months: string[];
      data: number[];
    };
    purchaseFrequencyChart: {
      labels: string[];
      data: number[];
    };
    spendingDistributionChart: {
      labels: string[];
      data: number[];
    };
    membershipDistributionChart: {
      labels: string[];
      data: number[];
    };
  };
  isLoading?: boolean;
}

const CustomerCharts: React.FC<CustomerChartsProps> = ({ chartData, isLoading = false }) => {
  // New customers chart options
  const newCustomersOptions = {
    chart: {
      id: 'new-customers',
      toolbar: {
        show: false,
      },
    },
    colors: ['#ef4444'], // Red color from the theme
    xaxis: {
      categories: chartData?.newCustomersChart?.months || [],
    },
    yaxis: {
      title: {
        text: 'Jumlah Pelanggan Baru',
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: 'smooth',
      width: 3,
    },
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.7,
        opacityTo: 0.2,
        stops: [0, 90, 100],
        colorStops: [
          {
            offset: 0,
            color: '#ef4444', // Red
            opacity: 0.7
          },
          {
            offset: 100,
            color: '#f97316', // Orange
            opacity: 0.2
          }
        ]
      }
    },
    grid: {
      borderColor: '#f1f1f1',
    },
  };

  // Purchase frequency chart options
  const purchaseFrequencyOptions = {
    chart: {
      id: 'purchase-frequency',
      type: 'bar',
      toolbar: {
        show: false,
      },
    },
    colors: ['#f97316'], // Orange color from the theme
    plotOptions: {
      bar: {
        columnWidth: '70%',
        distributed: true,
      },
    },
    xaxis: {
      categories: chartData?.purchaseFrequencyChart?.labels || [],
      title: {
        text: 'Frekuensi Pembelian'
      }
    },
    yaxis: {
      title: {
        text: 'Jumlah Pelanggan',
      },
    },
    dataLabels: {
      enabled: false,
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'light',
        type: 'vertical',
        shadeIntensity: 0.3,
        gradientToColors: ['#ef4444'], // Red
        inverseColors: false,
        opacityFrom: 1,
        opacityTo: 0.8,
      },
    },
    legend: {
      show: false,
    },
  };

  // Membership pie chart options
  const membershipOptions = {
    chart: {
      id: 'membership-distribution',
      type: 'pie',
      toolbar: {
        show: false,
      },
    },
    colors: ['#f59e0b', '#ef4444', '#fbbf24', '#b91c1c'], // Amber, Red, Yellow, Dark Red
    labels: chartData?.membershipDistributionChart?.labels || [],
    legend: {
      position: 'bottom',
    },
    dataLabels: {
      enabled: true,
      formatter: function (val: number) {
        return val.toFixed(1) + '%';
      },
    },
    tooltip: {
      y: {
        formatter: function (val: number) {
          return val + ' pelanggan';
        },
      },
    },
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        {[1, 2, 3, 4].map((index) => (
          <div 
            key={`chart-skeleton-${index}`} 
            className="bg-white border border-red-100 rounded-lg shadow-sm p-4 animate-pulse"
          >
            <div className="h-6 w-48 bg-gray-200 mb-4"></div>
            <div className="w-full h-64 bg-gray-100 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
      {/* New Customers Chart */}
      <div className="bg-white border border-red-100 rounded-lg shadow-sm p-4">
        <div className="flex items-center mb-4">
          <FaChartLine className="text-red-500 mr-2" />
          <h3 className="text-lg font-medium text-gray-800">Pelanggan Baru per Bulan</h3>
        </div>
        <div className="h-64">
          {typeof window !== 'undefined' && (
            <Chart
              options={newCustomersOptions}
              series={[{ name: 'Pelanggan Baru', data: chartData?.newCustomersChart?.data || [] }]}
              type="area"
              height="100%"
            />
          )}
        </div>
      </div>

      {/* Purchase Frequency Chart */}
      <div className="bg-white border border-red-100 rounded-lg shadow-sm p-4">
        <div className="flex items-center mb-4">
          <FaChartBar className="text-red-500 mr-2" />
          <h3 className="text-lg font-medium text-gray-800">Frekuensi Pembelian</h3>
        </div>
        <div className="h-64">
          {typeof window !== 'undefined' && (
            <Chart
              options={purchaseFrequencyOptions}
              series={[{ name: 'Pelanggan', data: chartData?.purchaseFrequencyChart?.data || [] }]}
              type="bar"
              height="100%"
            />
          )}
        </div>
      </div>

      {/* Spending Distribution Chart */}
      <div className="bg-white border border-red-100 rounded-lg shadow-sm p-4">
        <div className="flex items-center mb-4">
          <FaChartBar className="text-red-500 mr-2" />
          <h3 className="text-lg font-medium text-gray-800">Distribusi Belanja</h3>
        </div>
        <div className="h-64">
          {typeof window !== 'undefined' && (
            <Chart
              options={{
                ...purchaseFrequencyOptions,
                chart: {
                  ...purchaseFrequencyOptions.chart,
                  id: 'spending-distribution',
                },
                xaxis: {
                  categories: chartData?.spendingDistributionChart?.labels || [],
                  title: {
                    text: 'Total Belanja'
                  }
                },
              }}
              series={[{ name: 'Pelanggan', data: chartData?.spendingDistributionChart?.data || [] }]}
              type="bar"
              height="100%"
            />
          )}
        </div>
      </div>

      {/* Membership Distribution Chart */}
      <div className="bg-white border border-red-100 rounded-lg shadow-sm p-4">
        <div className="flex items-center mb-4">
          <FaChartPie className="text-red-500 mr-2" />
          <h3 className="text-lg font-medium text-gray-800">Distribusi Level Keanggotaan</h3>
        </div>
        <div className="h-64">
          {typeof window !== 'undefined' && (
            <Chart
              options={membershipOptions}
              series={chartData?.membershipDistributionChart?.data || []}
              type="pie"
              height="100%"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerCharts;
