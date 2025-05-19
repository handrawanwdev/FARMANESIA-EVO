import React, { useState, useMemo } from 'react';
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { AlertCircle, Loader2, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/feedback/ToastNotification';
import { exportToExcel, exportToPDF } from '@/utils/export-utils';
import ErrorBoundary from '@/components/ErrorBoundary';

// Warna standar Farmanesia
export const FARMANESIA_COLORS = {
  primary: '#E53935',    // Merah Farmanesia
  primaryLight: '#FFEBEE',
  primaryLighter: '#FFCDD2',
  primaryDark: '#C62828',
  secondary: '#FB8C00',  // Oranye
  accent: '#FDD835',     // Kuning
  success: '#43A047',    // Hijau
  info: '#1E88E5',      // Biru
  warning: '#FFA000',    // Kuning tua
  error: '#D32F2F',     // Merah lebih gelap
  grey: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#EEEEEE',
    300: '#E0E0E0',
    400: '#BDBDBD',
    500: '#9E9E9E',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },
} as const;

// Skema warna untuk chart
export const CHART_COLORS = [
  FARMANESIA_COLORS.primary,
  FARMANESIA_COLORS.secondary,
  FARMANESIA_COLORS.success,
  FARMANESIA_COLORS.info,
  FARMANESIA_COLORS.warning,
  FARMANESIA_COLORS.accent,
  FARMANESIA_COLORS.primaryDark,
  FARMANESIA_COLORS.grey[500],
] as const;

// Tipe untuk posisi legend
export type LegendPosition = 'top' | 'bottom' | 'left' | 'right' | 'center';

// Tipe untuk format nilai
export type ValueFormatter = (value: number) => string;

interface PieChartData {
  name: string;
  value: number;
  color?: string;
}

export interface PieChartProps {
  /** Data yang akan ditampilkan dalam bentuk array */
  data: PieChartData[];
  /** Lebar chart (contoh: '100%' atau 400) */
  width?: number | string;
  /** Tinggi chart (contoh: 300 atau '300px') */
  height?: number | string;
  /** Radius dalam untuk donut chart (contoh: '60%' atau 80) */
  innerRadius?: number | string;
  /** Radius luar untuk chart (contoh: '90%' atau 100) */
  outerRadius?: number | string;
  /** Kelas CSS tambahan */
  className?: string;
  /** Style inline tambahan */
  style?: React.CSSProperties;
  /** Menampilkan tooltip saat hover */
  showTooltip?: boolean;
  /** Menampilkan legenda */
  showLegend?: boolean;
  /** Menampilkan label pada chart */
  showLabel?: boolean | 'percent' | 'value' | ((props: any) => React.ReactNode);
  /** Posisi legenda */
  legendPosition?: LegendPosition;
  /** Format kustom untuk nilai di tooltip */
  valueFormatter?: ValueFormatter;
  /** Format kustom untuk label */
  labelFormatter?: (name: string, value: number, percent: number) => string;
  /** Callback saat segmen di-klik */
  onSegmentClick?: (data: PieChartData, index: number) => void;
  /** Teks yang ditampilkan saat tidak ada data */
  emptyText?: string | React.ReactNode;
  /** Menampilkan total di tengah donut */
  showTotalInCenter?: boolean;
  /** Format kustom untuk teks total */
  totalFormatter?: (total: number) => string | React.ReactNode;
}

const RADIAN = Math.PI / 180;

const PieChart: React.FC<PieChartProps> = ({
  data = [],
  width = '100%',
  height = 300,
  innerRadius = '60%',
  outerRadius = '90%',
  className = '',
  style = {},
  showTooltip = true,
  showLegend = true,
  showLabel = true,
  legendPosition = 'bottom',
  valueFormatter = (value) => new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value),
  labelFormatter = (name, value, percent) => `${name}: ${(percent * 100).toFixed(0)}%`,
  emptyText = 'Tidak ada data untuk ditampilkan',
  showTotalInCenter = false,
  totalFormatter = (total) => (
    <>
      <div className="text-2xl font-bold text-gray-800">
        {new Intl.NumberFormat('id-ID', {
          style: 'currency',
          currency: 'IDR',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
          notation: 'compact',
          compactDisplay: 'short',
        }).format(total)}
      </div>
      <div className="text-xs text-gray-500 mt-1">Total</div>
    </>
  ),
  onSegmentClick,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  
  // Tambahkan warna ke data jika belum ada
  const chartData = useMemo(() => 
    data.map((item, index) => ({
      ...item,
      color: item.color || CHART_COLORS[index % CHART_COLORS.length],
    })),
    [data]
  );

  // Hitung total untuk persentase
  const total = useMemo(() => 
    chartData.reduce((sum, item) => sum + (item.value || 0), 0),
    [chartData]
  );

  // Format nilai menggunakan formatter yang disediakan
  const formatValue = useCallback((value: number) => {
    return valueFormatter(value);
  }, [valueFormatter]);

  // Render label kustom
  const renderCustomizedLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
    index,
  }: {
    cx: number;
    cy: number;
    midAngle: number;
    innerRadius: number;
    outerRadius: number;
    percent: number;
    index: number;
  }) => {
    if (!showLabel || percent < 0.03) return null;
    
    const radius = Number(innerRadius) + (Number(outerRadius) - Number(innerRadius)) * 0.6;
    const x = Number(cx) + radius * Math.cos(-midAngle * RADIAN);
    const y = Number(cy) + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill={FARMANESIA_COLORS.grey[800]}
        textAnchor="middle"
        dominantBaseline="central"
        style={{
          fontSize: '11px',
          fontWeight: 500,
          fontFamily: 'Inter, sans-serif',
          pointerEvents: 'none',
          textShadow: '0 1px 3px rgba(255, 255, 255, 0.8)',
          opacity: selectedIndex === null || selectedIndex === index ? 1 : 0.6,
          transition: 'opacity 0.2s ease-in-out',
        }}
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  // Tooltip kustom
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percent = (data.value / total) * 100;
      
      return (
        <div className="bg-white p-3 shadow-lg rounded-lg border border-gray-200 text-sm min-w-[180px]">
          <div className="flex items-center mb-2">
            <div 
              className="w-3 h-3 rounded-sm mr-2 flex-shrink-0" 
              style={{ backgroundColor: data.fill || data.color }}
            />
            <p className="font-semibold text-gray-900 truncate">{data.name}</p>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
            <span className="text-gray-500">Nilai:</span>
            <span className="font-medium text-right">{formatValue(data.value)}</span>
            <span className="text-gray-500">Persentase:</span>
            <span className="font-medium text-right">{percent.toFixed(1)}%</span>
          </div>
        </div>
      );
    }
    return null;
  };

  // Filter data yang memiliki nilai lebih dari 0
  const filteredData = useMemo(() => 
    chartData.filter(item => item.value > 0),
    [chartData]
  );

  // Handle segment click
  const handleSegmentClick = (data: any, index: number) => {
    if (onSegmentClick) {
      onSegmentClick(filteredData[index], index);
    }
    setSelectedIndex(selectedIndex === index ? null : index);
  };

  // Handle export data
  const handleExport = async (format: 'excel' | 'pdf') => {
    try {
      setIsExporting(true);
      
      if (format === 'excel') {
        await exportToExcel(filteredData, 'pie-chart-data');
        toast.success('Data berhasil diekspor ke Excel');
      } else if (format === 'pdf') {
        const columns = [
          { header: 'Kategori', accessorKey: 'name' },
          { header: 'Nilai', accessorKey: 'value' },
        ];
        await exportToPDF(filteredData, columns, 'pie-chart-data');
        toast.success('Data berhasil diekspor ke PDF');
      }
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Gagal mengekspor data. Silakan coba lagi.');
    } finally {
      setIsExporting(false);
    }
  };

  // Render legend secara manual
  const renderLegend = () => (
    <div className={`flex flex-wrap justify-center gap-2 mt-4 ${
      legendPosition === 'top' ? 'order-first mb-4' : 
      legendPosition === 'bottom' ? 'mt-4' : 
      legendPosition === 'left' ? 'flex-col items-start mr-4' : 
      legendPosition === 'right' ? 'flex-col items-start ml-4' : 
      'flex-col items-center'
    }`}>
      {filteredData.map((entry, index) => {
        const isActive = selectedIndex === null || selectedIndex === index;
        return (
          <div 
            key={`legend-${index}`} 
            className="flex items-center px-2 py-1 rounded-md transition-colors cursor-pointer"
            style={{
              backgroundColor: isActive ? FARMANESIA_COLORS.grey[100] : 'transparent',
            }}
            onClick={() => setSelectedIndex(selectedIndex === index ? null : index)}
            onMouseEnter={() => setActiveIndex(index)}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <div 
              className="w-3 h-3 rounded-full mr-2"
              style={{ 
                backgroundColor: entry.color || FARMANESIA_COLORS.primary,
                opacity: isActive ? 1 : 0.6,
              }}
            />
            <span 
              className="text-xs whitespace-nowrap"
              style={{
                color: isActive ? FARMANESIA_COLORS.grey[900] : FARMANESIA_COLORS.grey[600],
                fontWeight: isActive ? 500 : 400,
              }}
            >
              {entry.name}
            </span>
          </div>
        );
      })}
    </div>
  );

  // Render center content for donut chart
  const renderCenterContent = () => {
    if (!showTotalInCenter || filteredData.length === 0) return null;
    
    const total = filteredData.reduce((sum, item) => sum + item.value, 0);
    
    return (
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="text-center">
          {typeof totalFormatter === 'function' ? (
            totalFormatter(total)
          ) : (
            <>
              <div className="text-2xl font-bold text-gray-800">
                {valueFormatter(total)}
              </div>
              <div className="text-xs text-gray-500 mt-1">Total</div>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <ErrorBoundary>
      <div className={`relative ${className}`} style={style}>
        {isExporting && (
          <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Mengekspor data...</p>
            </div>
          </div>
        )}

        {filteredData.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
            <AlertCircle className="w-12 h-12 text-gray-300 mb-2" />
            <p className="text-sm text-gray-500">{emptyText}</p>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col">
            <div className="flex-1 relative">
              <ResponsiveContainer width={width} height={height}>
                <RechartsPieChart>
                  <Pie
                    data={filteredData}
                    cx="50%"
                    cy="50%"
                    innerRadius={innerRadius}
                    outerRadius={outerRadius}
                    paddingAngle={2}
                    dataKey="value"
                    onClick={handleSegmentClick}
                    onMouseEnter={(_, index) => setActiveIndex(index)}
                    onMouseLeave={() => setActiveIndex(null)}
                  >
                    {filteredData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color || FARMANESIA_COLORS.primary}
                        stroke="#fff"
                        strokeWidth={1}
                        style={{
                          opacity: selectedIndex === null || selectedIndex === index ? 1 : 0.3,
                          transition: 'opacity 0.2s',
                          cursor: 'pointer',
                        }}
                        onMouseEnter={() => setActiveIndex(index)}
                        onMouseLeave={() => setActiveIndex(null)}
                      />
                    ))}
                  </Pie>
                  {showTooltip && <Tooltip content={<CustomTooltip />} />}
                </RechartsPieChart>
              </ResponsiveContainer>
              
              {showTotalInCenter && renderCenterContent()}
            </div>
            
            {showLegend && renderLegend()}
            
            <div className="mt-4 flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleExport('excel')}
                disabled={isExporting || filteredData.length === 0}
                className="text-xs"
              >
                <FileText className="mr-2 h-3 w-3" />
                Excel
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleExport('pdf')}
                disabled={isExporting || filteredData.length === 0}
                className="text-xs"
              >
                <FileText className="mr-2 h-3 w-3" />
                PDF
              </Button>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
};

export default React.memo(PieChart);
