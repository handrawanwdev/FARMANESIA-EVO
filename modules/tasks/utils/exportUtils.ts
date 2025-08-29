import * as XLSX from 'xlsx';
import { DetailedTask, SubTask, comprehensiveTaskData, getTaskSummary } from '../../../data/tasks/comprehensive-task-data';

// Interface for task data (kept for backward compatibility)
export interface TaskItem {
  id: string;
  module: string;
  category: string;
  task: string;
  subTasks: string[];
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed';
  assignedTo?: string;
  dueDate?: string;
  notes?: string;
}

// Re-export types from comprehensive data
export type { DetailedTask, SubTask };

// Export comprehensive task list to Excel with multiple sheets
export const exportComprehensiveTasksToExcel = (
  fileName: string = 'farmanesia-evo-comprehensive-tasks.xlsx'
): void => {
  try {
    const wb = XLSX.utils.book_new();
    
    // Set workbook properties
    wb.Props = {
      Title: "FARMANESIA-EVO Comprehensive Task List",
      Subject: "Detailed Task Breakdown for All Modules",
      Author: "FARMANESIA",
      CreatedDate: new Date()
    };

    // Create summary sheet
    createSummarySheet(wb);
    
    // Create detailed tasks sheet
    createDetailedTasksSheet(wb);
    
    // Create subtasks sheet
    createSubTasksSheet(wb);
    
    // Create module breakdown sheets
    createModuleBreakdownSheets(wb);
    
    // Create priority analysis sheet
    createPriorityAnalysisSheet(wb);

    // Generate Excel file and trigger download
    XLSX.writeFile(wb, fileName);
    
  } catch (error) {
    console.error('Error exporting comprehensive tasks to Excel:', error);
    throw error;
  }
};

// Create summary sheet
const createSummarySheet = (wb: XLSX.WorkBook): void => {
  const summary = getTaskSummary();
  const currentDate = new Date().toLocaleDateString('id-ID', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const summaryData = [
    ['FARMANESIA-EVO'],
    ['RINGKASAN DAFTAR TUGAS PENGEMBANGAN'],
    [`Dicetak pada: ${currentDate}`],
    [''],
    ['STATISTIK UMUM'],
    ['Total Tugas Utama:', summary.totalTasks],
    ['Total Sub Tugas:', summary.totalSubTasks],
    ['Total Keseluruhan:', summary.totalTasks + summary.totalSubTasks],
    [''],
    ['BREAKDOWN PER MODUL'],
    ['Modul', 'Jumlah Tugas Utama']
  ];

  // Add module breakdown
  Object.entries(summary.moduleBreakdown).forEach(([module, count]) => {
    summaryData.push([module, count]);
  });

  summaryData.push(['']);
  summaryData.push(['BREAKDOWN PRIORITAS']);
  summaryData.push(['Prioritas', 'Jumlah Tugas']);
  
  // Add priority breakdown
  Object.entries(summary.priorityBreakdown).forEach(([priority, count]) => {
    summaryData.push([formatPriority(priority), count]);
  });

  const ws = XLSX.utils.aoa_to_sheet(summaryData);
  ws['!cols'] = [{ wch: 30 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Ringkasan');
};

// Create detailed tasks sheet
const createDetailedTasksSheet = (wb: XLSX.WorkBook): void => {
  const tasksData = [
    ['DAFTAR TUGAS UTAMA - DETAIL'],
    [''],
    ['ID', 'Modul', 'Kategori', 'Tugas Utama', 'Prioritas', 'Kompleksitas', 'Estimasi Jam', 'Tim', 'Status', 'Jumlah Sub Tugas', 'Catatan']
  ];

  comprehensiveTaskData.forEach(task => {
    tasksData.push([
      task.id,
      task.module,
      task.category,
      task.mainTask,
      formatPriority(task.priority),
      formatComplexity(task.complexity),
      task.estimatedHours,
      task.team.join(', '),
      formatStatus(task.status),
      task.subTasks.length.toString(),
      task.notes || ''
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(tasksData);
  ws['!cols'] = [
    { wch: 12 }, // ID
    { wch: 15 }, // Module
    { wch: 20 }, // Category
    { wch: 40 }, // Main Task
    { wch: 10 }, // Priority
    { wch: 12 }, // Complexity
    { wch: 15 }, // Estimated Hours
    { wch: 20 }, // Team
    { wch: 15 }, // Status
    { wch: 12 }, // Sub Tasks Count
    { wch: 30 }  // Notes
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Tugas Utama');
};

// Create subtasks sheet
const createSubTasksSheet = (wb: XLSX.WorkBook): void => {
  const subTasksData = [
    ['DAFTAR SUB TUGAS - DETAIL'],
    [''],
    ['ID Sub Tugas', 'ID Tugas Utama', 'Modul', 'Judul Sub Tugas', 'Deskripsi', 'Prioritas', 'Estimasi Jam', 'Tim', 'Status', 'Detail Teknis']
  ];

  comprehensiveTaskData.forEach(task => {
    task.subTasks.forEach(subTask => {
      subTasksData.push([
        subTask.id,
        task.id,
        task.module,
        subTask.title,
        subTask.description,
        formatPriority(subTask.priority),
        subTask.estimatedHours,
        subTask.team.join(', '),
        formatStatus(subTask.status),
        subTask.technicalDetails || ''
      ]);
    });
  });

  const ws = XLSX.utils.aoa_to_sheet(subTasksData);
  ws['!cols'] = [
    { wch: 15 }, // Sub Task ID
    { wch: 12 }, // Main Task ID
    { wch: 12 }, // Module
    { wch: 30 }, // Sub Task Title
    { wch: 50 }, // Description
    { wch: 10 }, // Priority
    { wch: 12 }, // Estimated Hours
    { wch: 20 }, // Team
    { wch: 15 }, // Status
    { wch: 60 }  // Technical Details
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Sub Tugas');
};

// Create module breakdown sheets
const createModuleBreakdownSheets = (wb: XLSX.WorkBook): void => {
  const modules = [...new Set(comprehensiveTaskData.map(task => task.module))];
  
  modules.forEach(module => {
    const moduleTasks = comprehensiveTaskData.filter(task => task.module === module);
    const moduleData = [
      [`MODUL ${module.toUpperCase()}`],
      [''],
      ['ID', 'Kategori', 'Tugas Utama', 'Prioritas', 'Status', 'Sub Tugas', 'Estimasi Total', 'Tim']
    ];

    moduleTasks.forEach(task => {
      moduleData.push([
        task.id,
        task.category,
        task.mainTask,
        formatPriority(task.priority),
        formatStatus(task.status),
        task.subTasks.length.toString(),
        task.estimatedHours,
        task.team.join(', ')
      ]);
    });

    const ws = XLSX.utils.aoa_to_sheet(moduleData);
    ws['!cols'] = [
      { wch: 12 }, // ID
      { wch: 25 }, // Category
      { wch: 40 }, // Main Task
      { wch: 12 }, // Priority
      { wch: 15 }, // Status
      { wch: 12 }, // Sub Tasks
      { wch: 15 }  // Estimated Hours
    ];
    XLSX.utils.book_append_sheet(wb, ws, `Modul ${module}`);
  });
};

// Create priority analysis sheet
const createPriorityAnalysisSheet = (wb: XLSX.WorkBook): void => {
  const priorityData = [
    ['ANALISIS PRIORITAS TUGAS'],
    [''],
    ['Prioritas', 'Tugas Utama', 'Sub Tugas', 'Total', 'Persentase']
  ];

  const priorities = ['high', 'medium', 'low'];
  const totalTasks = comprehensiveTaskData.length;
  const totalSubTasks = comprehensiveTaskData.reduce((sum, task) => sum + task.subTasks.length, 0);
  const grandTotal = totalTasks + totalSubTasks;

  priorities.forEach(priority => {
    const mainTasks = comprehensiveTaskData.filter(task => task.priority === priority).length;
    const subTasks = comprehensiveTaskData.reduce((sum, task) => {
      return sum + task.subTasks.filter(sub => sub.priority === priority).length;
    }, 0);
    const total = mainTasks + subTasks;
    const percentage = ((total / grandTotal) * 100).toFixed(1);

    priorityData.push([
      formatPriority(priority),
      mainTasks.toString(),
      subTasks.toString(),
      total.toString(),
      `${percentage}%`
    ]);
  });

  priorityData.push(['']);
  priorityData.push(['TOTAL', totalTasks.toString(), totalSubTasks.toString(), grandTotal.toString(), '100%']);

  const ws = XLSX.utils.aoa_to_sheet(priorityData);
  ws['!cols'] = [
    { wch: 15 }, // Priority
    { wch: 15 }, // Main Tasks
    { wch: 15 }, // Sub Tasks
    { wch: 12 }, // Total
    { wch: 12 }  // Percentage
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Analisis Prioritas');
};

// Export task list to Excel (backward compatibility)
export const exportTasksToExcel = (
  tasks: TaskItem[],
  fileName: string = 'daftar-tugas-farmanesia.xlsx'
): void => {
  try {
    // Create a new workbook
    const wb = XLSX.utils.book_new();
    
    // Set workbook properties
    wb.Props = {
      Title: "Daftar Tugas FARMANESIA-EVO",
      Subject: "Dokumentasi Daftar Tugas Pengembangan",
      Author: "FARMANESIA",
      CreatedDate: new Date()
    };

    // Prepare data for the tasks sheet
    const tasksData = [
      ["FARMANESIA APOTEK"],
      ["DAFTAR TUGAS PENGEMBANGAN"],
      [`Dicetak pada: ${new Date().toLocaleDateString('id-ID', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })}`],
      [''], // Empty row for spacing
      ["Modul", "Kategori", "Tugas Utama", "Sub Tugas", "Prioritas", "Status", "Penanggung Jawab", "Tenggat", "Keterangan"]
    ];

    // Add task data
    tasks.forEach(task => {
      if (task.subTasks && task.subTasks.length > 0) {
        // If task has subtasks, add a row for each subtask
        task.subTasks.forEach((subTask, index) => {
          tasksData.push([
            index === 0 ? task.module : '',
            index === 0 ? task.category : '',
            index === 0 ? task.task : '',
            subTask,
            index === 0 ? formatPriority(task.priority) : '',
            index === 0 ? formatStatus(task.status) : '',
            task.assignedTo || '',
            task.dueDate || '',
            index === 0 ? task.notes || '' : ''
          ]);
        });
      } else {
        // If no subtasks, just add the main task
        tasksData.push([
          task.module,
          task.category,
          task.task,
          '',
          formatPriority(task.priority),
          formatStatus(task.status),
          task.assignedTo || '',
          task.dueDate || '',
          task.notes || ''
        ]);
      }
    });

    // Create worksheet from the data
    const ws = XLSX.utils.aoa_to_sheet(tasksData);

    // Set column widths
    const colWidths = [
      { wch: 15 }, // Module
      { wch: 20 }, // Category
      { wch: 40 }, // Main Task
      { wch: 40 }, // Sub Tasks
      { wch: 10 }, // Priority
      { wch: 15 }, // Status
      { wch: 20 }, // Assigned To
      { wch: 15 }, // Due Date
      { wch: 30 }  // Notes
    ];
    ws['!cols'] = colWidths;

    // Add the worksheet to the workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Daftar Tugas');

    // Generate Excel file and trigger download
    XLSX.writeFile(wb, fileName);
    
  } catch (error) {
    console.error('Error exporting tasks to Excel:', error);
    throw error;
  }
};

// Helper function to format priority for display
const formatPriority = (priority: string): string => {
  switch (priority) {
    case 'high': return 'Tinggi';
    case 'medium': return 'Sedang';
    case 'low': return 'Rendah';
    default: return priority;
  }
};

// Helper function to format status for display
const formatStatus = (status: string): string => {
  switch (status) {
    case 'pending': return 'Menunggu';
    case 'in_progress': return 'Dalam Proses';
    case 'completed': return 'Selesai';
    default: return status;
  }
};

// Helper function to format complexity for display
const formatComplexity = (complexity: string): string => {
  switch (complexity) {
    case 'easy': return 'Mudah';
    case 'medium': return 'Sedang';
    case 'hard': return 'Sulit';
    default: return complexity;
  }
};
