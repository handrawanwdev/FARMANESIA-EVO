import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

interface HRActivity {
  id: string;
  type: 'recruitment' | 'training' | 'performance' | 'disciplinary' | 'payroll' | 'leave' | 'meeting';
  title: string;
  description: string;
  assignedTo: string;
  createdBy: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  dueDate: string;
  createdDate: string;
  completedDate?: string;
  participants?: string[];
  department: string;
  relatedEmployeeId?: string;
  notes?: string;
}

interface HRTask {
  id: string;
  title: string;
  description: string;
  assignee: string;
  priority: 'high' | 'medium' | 'low';
  status: 'todo' | 'in_progress' | 'review' | 'done';
  dueDate: string;
  category: string;
  progress: number;
  createdDate: string;
  estimatedHours?: number;
  actualHours?: number;
}

// Mock HR activities data
const mockHRActivities: HRActivity[] = [
  {
    id: '1',
    type: 'recruitment',
    title: 'Rekrutmen Apoteker Senior',
    description: 'Proses rekrutmen untuk posisi apoteker senior di cabang Jakarta Selatan',
    assignedTo: 'HR Manager',
    createdBy: 'Direktur',
    priority: 'high',
    status: 'in_progress',
    dueDate: '2024-12-30',
    createdDate: '2024-12-01',
    participants: ['HR Manager', 'Kepala Apotek', 'Direktur'],
    department: 'Farmasi',
    notes: 'Prioritas tinggi untuk mengisi posisi kosong'
  },
  {
    id: '2',
    type: 'training',
    title: 'Pelatihan Customer Service Excellence',
    description: 'Pelatihan untuk meningkatkan kualitas pelayanan customer service',
    assignedTo: 'Training Coordinator',
    createdBy: 'HR Manager',
    priority: 'medium',
    status: 'completed',
    dueDate: '2024-12-15',
    createdDate: '2024-11-20',
    completedDate: '2024-12-14',
    participants: ['All CS Staff', 'Training Coordinator'],
    department: 'Customer Service',
    notes: 'Pelatihan berhasil dilaksanakan dengan 95% attendance'
  },
  {
    id: '3',
    type: 'performance',
    title: 'Performance Review Q4 2024',
    description: 'Evaluasi kinerja karyawan untuk kuartal keempat tahun 2024',
    assignedTo: 'All Managers',
    createdBy: 'HR Director',
    priority: 'high',
    status: 'pending',
    dueDate: '2024-12-31',
    createdDate: '2024-12-10',
    participants: ['All Managers', 'HR Team'],
    department: 'All Departments',
    notes: 'Deadline akhir tahun, pastikan semua review selesai'
  },
  {
    id: '4',
    type: 'disciplinary',
    title: 'Tindak Lanjut Pelanggaran Kedisiplinan',
    description: 'Penanganan kasus keterlambatan berulang Maya Indira',
    assignedTo: 'HR Manager',
    createdBy: 'Operations Manager',
    priority: 'medium',
    status: 'in_progress',
    dueDate: '2024-12-20',
    createdDate: '2024-12-05',
    relatedEmployeeId: 'EMP005',
    department: 'Inventory',
    notes: 'SP1 sudah diberikan, monitoring progress'
  },
  {
    id: '5',
    type: 'leave',
    title: 'Proses Cuti Melahirkan Siti Nurhaliza',
    description: 'Pengaturan cuti melahirkan dan replacement coverage',
    assignedTo: 'HR Admin',
    createdBy: 'HR Manager',
    priority: 'high',
    status: 'completed',
    dueDate: '2024-11-30',
    createdDate: '2024-11-01',
    completedDate: '2024-11-28',
    relatedEmployeeId: 'EMP003',
    department: 'Operations',
    notes: 'Cuti melahirkan disetujui, replacement sudah diatur'
  }
];

// Mock HR tasks data
const mockHRTasks: HRTask[] = [
  {
    id: '1',
    title: 'Update Employee Handbook',
    description: 'Revisi handbook karyawan sesuai regulasi terbaru',
    assignee: 'HR Admin',
    priority: 'medium',
    status: 'in_progress',
    dueDate: '2024-12-25',
    category: 'Documentation',
    progress: 65,
    createdDate: '2024-12-01',
    estimatedHours: 20,
    actualHours: 13
  },
  {
    id: '2',
    title: 'Prepare Payroll December',
    description: 'Persiapan dan kalkulasi payroll bulan Desember',
    assignee: 'Payroll Specialist',
    priority: 'high',
    status: 'todo',
    dueDate: '2024-12-28',
    category: 'Payroll',
    progress: 0,
    createdDate: '2024-12-15',
    estimatedHours: 16
  },
  {
    id: '3',
    title: 'Employee Satisfaction Survey',
    description: 'Survei kepuasan karyawan tahunan 2024',
    assignee: 'HR Manager',
    priority: 'medium',
    status: 'review',
    dueDate: '2024-12-30',
    category: 'Survey',
    progress: 90,
    createdDate: '2024-11-15',
    estimatedHours: 24,
    actualHours: 22
  },
  {
    id: '4',
    title: 'Setup New Employee Onboarding',
    description: 'Persiapan onboarding untuk karyawan baru Januari 2025',
    assignee: 'HR Coordinator',
    priority: 'medium',
    status: 'in_progress',
    dueDate: '2024-12-31',
    category: 'Onboarding',
    progress: 40,
    createdDate: '2024-12-10',
    estimatedHours: 12,
    actualHours: 5
  },
  {
    id: '5',
    title: 'Annual Performance Report',
    description: 'Kompilasi laporan kinerja tahunan semua karyawan',
    assignee: 'HR Analyst',
    priority: 'high',
    status: 'todo',
    dueDate: '2025-01-15',
    category: 'Reporting',
    progress: 0,
    createdDate: '2024-12-12',
    estimatedHours: 32
  }
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Check authentication
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check role permissions
    const allowedRoles = ['ADMIN', 'SUPER_ADMIN', 'OWNER', 'PARTNER'];
    if (!session.user?.role || !allowedRoles.includes(session.user.role)) {
      return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
    }

    const { method, query } = req;
    const { type } = query; // 'activities' or 'tasks'

    switch (method) {
      case 'GET':
        if (type === 'tasks') {
          return handleTasksGet(req, res);
        } else {
          return handleActivitiesGet(req, res);
        }

      case 'POST':
        if (type === 'tasks') {
          return handleTasksPost(req, res);
        } else {
          return handleActivitiesPost(req, res);
        }

      case 'PUT':
        if (type === 'tasks') {
          return handleTasksPut(req, res);
        } else {
          return handleActivitiesPut(req, res);
        }

      case 'DELETE':
        if (type === 'tasks') {
          return handleTasksDelete(req, res);
        } else {
          return handleActivitiesDelete(req, res);
        }

      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({ error: `Method ${method} not allowed` });
    }

  } catch (error) {
    console.error('HR Activities API Error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

// Activities handlers
async function handleActivitiesGet(req: NextApiRequest, res: NextApiResponse) {
  const { 
    search, 
    type, 
    status, 
    priority,
    department,
    assignedTo,
    page = '1', 
    limit = '10',
    sortBy = 'createdDate',
    sortOrder = 'desc'
  } = req.query;

  let filteredActivities = [...mockHRActivities];

  // Apply filters
  if (search) {
    const searchTerm = search.toString().toLowerCase();
    filteredActivities = filteredActivities.filter(activity => 
      activity.title.toLowerCase().includes(searchTerm) ||
      activity.description.toLowerCase().includes(searchTerm) ||
      activity.assignedTo.toLowerCase().includes(searchTerm)
    );
  }

  if (type && type !== 'all') {
    filteredActivities = filteredActivities.filter(activity => activity.type === type);
  }

  if (status && status !== 'all') {
    filteredActivities = filteredActivities.filter(activity => activity.status === status);
  }

  if (priority && priority !== 'all') {
    filteredActivities = filteredActivities.filter(activity => activity.priority === priority);
  }

  if (department && department !== 'all') {
    filteredActivities = filteredActivities.filter(activity => 
      activity.department.toLowerCase() === department.toString().toLowerCase()
    );
  }

  if (assignedTo) {
    filteredActivities = filteredActivities.filter(activity => 
      activity.assignedTo.toLowerCase().includes(assignedTo.toString().toLowerCase())
    );
  }

  // Apply sorting
  filteredActivities.sort((a, b) => {
    const aValue = a[sortBy as keyof HRActivity];
    const bValue = b[sortBy as keyof HRActivity];
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortOrder === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }
    
    return 0;
  });

  // Apply pagination
  const pageNum = parseInt(page.toString());
  const limitNum = parseInt(limit.toString());
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;
  const paginatedActivities = filteredActivities.slice(startIndex, endIndex);

  // Calculate statistics
  const stats = {
    totalActivities: filteredActivities.length,
    pendingActivities: filteredActivities.filter(a => a.status === 'pending').length,
    inProgressActivities: filteredActivities.filter(a => a.status === 'in_progress').length,
    completedActivities: filteredActivities.filter(a => a.status === 'completed').length,
    highPriorityActivities: filteredActivities.filter(a => a.priority === 'high').length,
    overdueActivities: filteredActivities.filter(a => 
      new Date(a.dueDate) < new Date() && a.status !== 'completed'
    ).length
  };

  return res.status(200).json({
    success: true,
    data: paginatedActivities,
    stats,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: filteredActivities.length,
      totalPages: Math.ceil(filteredActivities.length / limitNum)
    },
    isFromMock: true
  });
}

async function handleActivitiesPost(req: NextApiRequest, res: NextApiResponse) {
  const newActivity = req.body;
  
  // Basic validation
  if (!newActivity.title || !newActivity.type || !newActivity.assignedTo) {
    return res.status(400).json({ 
      error: 'Missing required fields: title, type, assignedTo' 
    });
  }

  const activityToAdd: HRActivity = {
    id: String(mockHRActivities.length + 1),
    type: newActivity.type,
    title: newActivity.title,
    description: newActivity.description || '',
    assignedTo: newActivity.assignedTo,
    createdBy: newActivity.createdBy || 'System',
    priority: newActivity.priority || 'medium',
    status: newActivity.status || 'pending',
    dueDate: newActivity.dueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    createdDate: new Date().toISOString().split('T')[0],
    completedDate: newActivity.completedDate,
    participants: newActivity.participants || [],
    department: newActivity.department || 'General',
    relatedEmployeeId: newActivity.relatedEmployeeId,
    notes: newActivity.notes || ''
  };

  mockHRActivities.push(activityToAdd);

  return res.status(201).json({
    success: true,
    data: activityToAdd,
    message: 'HR activity created successfully'
  });
}

async function handleActivitiesPut(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  const updatedData = req.body;

  if (!id) {
    return res.status(400).json({ error: 'Activity ID is required' });
  }

  const activityIndex = mockHRActivities.findIndex(activity => activity.id === id);
  if (activityIndex === -1) {
    return res.status(404).json({ error: 'HR activity not found' });
  }

  // If status is being updated to completed, set completed date
  if (updatedData.status === 'completed' && !updatedData.completedDate) {
    updatedData.completedDate = new Date().toISOString().split('T')[0];
  }

  mockHRActivities[activityIndex] = {
    ...mockHRActivities[activityIndex],
    ...updatedData,
    id: mockHRActivities[activityIndex].id
  };

  return res.status(200).json({
    success: true,
    data: mockHRActivities[activityIndex],
    message: 'HR activity updated successfully'
  });
}

async function handleActivitiesDelete(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: 'Activity ID is required' });
  }

  const deleteIndex = mockHRActivities.findIndex(activity => activity.id === id);
  if (deleteIndex === -1) {
    return res.status(404).json({ error: 'HR activity not found' });
  }

  mockHRActivities.splice(deleteIndex, 1);

  return res.status(200).json({
    success: true,
    message: 'HR activity deleted successfully'
  });
}

// Tasks handlers
async function handleTasksGet(req: NextApiRequest, res: NextApiResponse) {
  const { 
    search, 
    status, 
    priority,
    category,
    assignee,
    page = '1', 
    limit = '10',
    sortBy = 'dueDate',
    sortOrder = 'asc'
  } = req.query;

  let filteredTasks = [...mockHRTasks];

  // Apply filters
  if (search) {
    const searchTerm = search.toString().toLowerCase();
    filteredTasks = filteredTasks.filter(task => 
      task.title.toLowerCase().includes(searchTerm) ||
      task.description.toLowerCase().includes(searchTerm) ||
      task.assignee.toLowerCase().includes(searchTerm)
    );
  }

  if (status && status !== 'all') {
    filteredTasks = filteredTasks.filter(task => task.status === status);
  }

  if (priority && priority !== 'all') {
    filteredTasks = filteredTasks.filter(task => task.priority === priority);
  }

  if (category && category !== 'all') {
    filteredTasks = filteredTasks.filter(task => 
      task.category.toLowerCase() === category.toString().toLowerCase()
    );
  }

  if (assignee) {
    filteredTasks = filteredTasks.filter(task => 
      task.assignee.toLowerCase().includes(assignee.toString().toLowerCase())
    );
  }

  // Apply sorting
  filteredTasks.sort((a, b) => {
    const aValue = a[sortBy as keyof HRTask];
    const bValue = b[sortBy as keyof HRTask];
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortOrder === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
    }
    
    return 0;
  });

  // Apply pagination
  const pageNum = parseInt(page.toString());
  const limitNum = parseInt(limit.toString());
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;
  const paginatedTasks = filteredTasks.slice(startIndex, endIndex);

  // Calculate statistics
  const stats = {
    totalTasks: filteredTasks.length,
    todoTasks: filteredTasks.filter(t => t.status === 'todo').length,
    inProgressTasks: filteredTasks.filter(t => t.status === 'in_progress').length,
    reviewTasks: filteredTasks.filter(t => t.status === 'review').length,
    doneTasks: filteredTasks.filter(t => t.status === 'done').length,
    highPriorityTasks: filteredTasks.filter(t => t.priority === 'high').length,
    overdueTasks: filteredTasks.filter(t => 
      new Date(t.dueDate) < new Date() && t.status !== 'done'
    ).length,
    averageProgress: filteredTasks.length > 0 
      ? filteredTasks.reduce((sum, task) => sum + task.progress, 0) / filteredTasks.length 
      : 0
  };

  return res.status(200).json({
    success: true,
    data: paginatedTasks,
    stats,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: filteredTasks.length,
      totalPages: Math.ceil(filteredTasks.length / limitNum)
    },
    isFromMock: true
  });
}

async function handleTasksPost(req: NextApiRequest, res: NextApiResponse) {
  const newTask = req.body;
  
  // Basic validation
  if (!newTask.title || !newTask.assignee || !newTask.dueDate) {
    return res.status(400).json({ 
      error: 'Missing required fields: title, assignee, dueDate' 
    });
  }

  const taskToAdd: HRTask = {
    id: String(mockHRTasks.length + 1),
    title: newTask.title,
    description: newTask.description || '',
    assignee: newTask.assignee,
    priority: newTask.priority || 'medium',
    status: newTask.status || 'todo',
    dueDate: newTask.dueDate,
    category: newTask.category || 'General',
    progress: newTask.progress || 0,
    createdDate: new Date().toISOString().split('T')[0],
    estimatedHours: newTask.estimatedHours,
    actualHours: newTask.actualHours
  };

  mockHRTasks.push(taskToAdd);

  return res.status(201).json({
    success: true,
    data: taskToAdd,
    message: 'HR task created successfully'
  });
}

async function handleTasksPut(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  const updatedData = req.body;

  if (!id) {
    return res.status(400).json({ error: 'Task ID is required' });
  }

  const taskIndex = mockHRTasks.findIndex(task => task.id === id);
  if (taskIndex === -1) {
    return res.status(404).json({ error: 'HR task not found' });
  }

  // If status is being updated to done, set progress to 100
  if (updatedData.status === 'done' && updatedData.progress !== 100) {
    updatedData.progress = 100;
  }

  mockHRTasks[taskIndex] = {
    ...mockHRTasks[taskIndex],
    ...updatedData,
    id: mockHRTasks[taskIndex].id
  };

  return res.status(200).json({
    success: true,
    data: mockHRTasks[taskIndex],
    message: 'HR task updated successfully'
  });
}

async function handleTasksDelete(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: 'Task ID is required' });
  }

  const deleteIndex = mockHRTasks.findIndex(task => task.id === id);
  if (deleteIndex === -1) {
    return res.status(404).json({ error: 'HR task not found' });
  }

  mockHRTasks.splice(deleteIndex, 1);

  return res.status(200).json({
    success: true,
    message: 'HR task deleted successfully'
  });
}
