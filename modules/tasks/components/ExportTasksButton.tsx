import React from 'react';
import { Button } from '@/components/ui/button';
import { FaFileExcel } from 'react-icons/fa';
import { useToast } from '@/components/ui/use-toast';
import { exportTasksToExcel, TaskItem } from '../utils/exportUtils';

interface ExportTasksButtonProps {
  tasks: TaskItem[];
  fileName?: string;
  className?: string;
  variant?: 'default' | 'outline' | 'destructive' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

const ExportTasksButton: React.FC<ExportTasksButtonProps> = ({
  tasks,
  fileName = 'daftar-tugas-farmanesia.xlsx',
  className = '',
  variant = 'outline',
  size = 'default',
}) => {
  const { toast } = useToast();

  const handleExport = () => {
    try {
      if (tasks.length === 0) {
        toast({
          title: 'Tidak ada data',
          description: 'Tidak ada tugas yang dapat diekspor.',
          variant: 'destructive',
        });
        return;
      }

      exportTasksToExcel(tasks, fileName);
      
      toast({
        title: 'Ekspor Berhasil',
        description: 'Daftar tugas berhasil diekspor ke Excel.',
      });
    } catch (error) {
      console.error('Error exporting tasks:', error);
      toast({
        title: 'Gagal Mengekspor',
        description: 'Terjadi kesalahan saat mengekspor daftar tugas.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Button
      onClick={handleExport}
      variant={variant}
      size={size}
      className={`space-x-2 ${className}`}
    >
      <FaFileExcel className="h-4 w-4" />
      <span>Ekspor ke Excel</span>
    </Button>
  );
};

export default ExportTasksButton;
