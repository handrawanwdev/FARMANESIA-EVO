import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

interface PerformanceReview {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  position: string;
  reviewPeriod: string;
  reviewDate: string;
  reviewerId: string;
  reviewerName: string;
  overallRating: number;
  categories: {
    workQuality: number;
    productivity: number;
    teamwork: number;
    communication: number;
    leadership: number;
    initiative: number;
  };
  strengths: string[];
  areasForImprovement: string[];
  goals: string[];
  comments: string;
  status: 'draft' | 'completed' | 'approved' | 'rejected';
  nextReviewDate: string;
}

interface PerformanceGoal {
  id: string;
  employeeId: string;
  employeeName: string;
  title: string;
  description: string;
  category: 'performance' | 'skill_development' | 'career_growth' | 'project_completion';
  priority: 'high' | 'medium' | 'low';
  status: 'not_started' | 'in_progress' | 'completed' | 'overdue';
  progress: number;
  startDate: string;
  targetDate: string;
  completedDate?: string;
  assignedBy: string;
  metrics: string[];
}

// Mock performance review data
const mockPerformanceReviews: PerformanceReview[] = [
  {
    id: '1',
    employeeId: 'EMP001',
    employeeName: 'Dr. Sarah Johnson',
    department: 'Pharmacy',
    position: 'Senior Pharmacist',
    reviewPeriod: 'Q4 2024',
    reviewDate: '2024-12-15',
    reviewerId: 'MGR001',
    reviewerName: 'Pharmacy Director',
    overallRating: 4.5,
    categories: {
      workQuality: 5,
      productivity: 4,
      teamwork: 5,
      communication: 4,
      leadership: 5,
      initiative: 4
    },
    strengths: [
      'Excellent clinical knowledge',
      'Strong leadership skills',
      'Mentors junior staff effectively'
    ],
    areasForImprovement: [
      'Time management during peak hours',
      'Digital system proficiency'
    ],
    goals: [
      'Complete advanced clinical pharmacy certification',
      'Implement new inventory management system',
      'Mentor 2 junior pharmacists'
    ],
    comments: 'Sarah consistently demonstrates exceptional performance and leadership qualities.',
    status: 'approved',
    nextReviewDate: '2025-06-15'
  },
  {
    id: '2',
    employeeId: 'EMP002',
    employeeName: 'Ahmad Rizki',
    department: 'Customer Service',
    position: 'Customer Service Representative',
    reviewPeriod: 'Q4 2024',
    reviewDate: '2024-12-10',
    reviewerId: 'MGR002',
    reviewerName: 'CS Manager',
    overallRating: 3.8,
    categories: {
      workQuality: 4,
      productivity: 4,
      teamwork: 4,
      communication: 4,
      leadership: 3,
      initiative: 3
    },
    strengths: [
      'Excellent customer communication',
      'Quick problem resolution',
      'Positive attitude'
    ],
    areasForImprovement: [
      'Product knowledge expansion',
      'Leadership development'
    ],
    goals: [
      'Complete customer service excellence training',
      'Achieve 95% customer satisfaction rating',
      'Cross-train in pharmacy operations'
    ],
    comments: 'Ahmad shows great potential and dedication to customer service.',
    status: 'completed',
    nextReviewDate: '2025-06-10'
  }
];

// Mock performance goals data
const mockPerformanceGoals: PerformanceGoal[] = [
  {
    id: '1',
    employeeId: 'EMP001',
    employeeName: 'Dr. Sarah Johnson',
    title: 'Complete Advanced Clinical Pharmacy Certification',
    description: 'Obtain advanced certification in clinical pharmacy to enhance patient care capabilities',
    category: 'skill_development',
    priority: 'high',
    status: 'in_progress',
    progress: 75,
    startDate: '2024-09-01',
    targetDate: '2025-03-01',
    assignedBy: 'Pharmacy Director',
    metrics: ['Pass certification exam', 'Complete 40 hours of continuing education']
  },
  {
    id: '2',
    employeeId: 'EMP002',
    employeeName: 'Ahmad Rizki',
    title: 'Achieve 95% Customer Satisfaction Rating',
    description: 'Maintain consistently high customer satisfaction scores',
    category: 'performance',
    priority: 'medium',
    status: 'in_progress',
    progress: 60,
    startDate: '2024-10-01',
    targetDate: '2025-01-31',
    assignedBy: 'CS Manager',
    metrics: ['Monthly satisfaction surveys', 'Customer feedback scores', 'Complaint resolution time']
  },
  {
    id: '3',
    employeeId: 'EMP003',
    employeeName: 'Siti Nurhaliza',
    title: 'Cross-training in Inventory Management',
    description: 'Learn inventory management processes to support operations team',
    category: 'skill_development',
    priority: 'low',
    status: 'not_started',
    progress: 0,
    startDate: '2025-01-15',
    targetDate: '2025-04-15',
    assignedBy: 'Operations Manager',
    metrics: ['Complete training modules', 'Shadow inventory coordinator', 'Pass assessment test']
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
    const { type } = query; // 'reviews' or 'goals'

    switch (method) {
      case 'GET':
        if (type === 'goals') {
          return handleGoalsGet(req, res);
        } else {
          return handleReviewsGet(req, res);
        }

      case 'POST':
        if (type === 'goals') {
          return handleGoalsPost(req, res);
        } else {
          return handleReviewsPost(req, res);
        }

      case 'PUT':
        if (type === 'goals') {
          return handleGoalsPut(req, res);
        } else {
          return handleReviewsPut(req, res);
        }

      case 'DELETE':
        if (type === 'goals') {
          return handleGoalsDelete(req, res);
        } else {
          return handleReviewsDelete(req, res);
        }

      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({ error: `Method ${method} not allowed` });
    }

  } catch (error) {
    console.error('HR Performance API Error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

// Performance Reviews handlers
async function handleReviewsGet(req: NextApiRequest, res: NextApiResponse) {
  const { 
    search, 
    department, 
    status, 
    period,
    page = '1', 
    limit = '10',
    sortBy = 'reviewDate',
    sortOrder = 'desc'
  } = req.query;

  let filteredReviews = [...mockPerformanceReviews];

  // Apply filters
  if (search) {
    const searchTerm = search.toString().toLowerCase();
    filteredReviews = filteredReviews.filter(review => 
      review.employeeName.toLowerCase().includes(searchTerm) ||
      review.employeeId.toLowerCase().includes(searchTerm) ||
      review.department.toLowerCase().includes(searchTerm)
    );
  }

  if (department && department !== 'all') {
    filteredReviews = filteredReviews.filter(review => 
      review.department.toLowerCase() === department.toString().toLowerCase()
    );
  }

  if (status && status !== 'all') {
    filteredReviews = filteredReviews.filter(review => review.status === status);
  }

  if (period) {
    filteredReviews = filteredReviews.filter(review => review.reviewPeriod === period);
  }

  // Apply sorting
  filteredReviews.sort((a, b) => {
    const aValue = a[sortBy as keyof PerformanceReview];
    const bValue = b[sortBy as keyof PerformanceReview];
    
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
  const paginatedReviews = filteredReviews.slice(startIndex, endIndex);

  // Calculate statistics
  const stats = {
    totalReviews: filteredReviews.length,
    averageRating: filteredReviews.length > 0 
      ? filteredReviews.reduce((sum, review) => sum + review.overallRating, 0) / filteredReviews.length 
      : 0,
    completedReviews: filteredReviews.filter(r => r.status === 'completed' || r.status === 'approved').length,
    pendingReviews: filteredReviews.filter(r => r.status === 'draft').length
  };

  return res.status(200).json({
    success: true,
    data: paginatedReviews,
    stats,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: filteredReviews.length,
      totalPages: Math.ceil(filteredReviews.length / limitNum)
    },
    isFromMock: true
  });
}

async function handleReviewsPost(req: NextApiRequest, res: NextApiResponse) {
  const newReview = req.body;
  
  // Basic validation
  if (!newReview.employeeId || !newReview.reviewPeriod || !newReview.reviewerId) {
    return res.status(400).json({ 
      error: 'Missing required fields: employeeId, reviewPeriod, reviewerId' 
    });
  }

  const reviewToAdd: PerformanceReview = {
    id: String(mockPerformanceReviews.length + 1),
    employeeId: newReview.employeeId,
    employeeName: newReview.employeeName || 'Unknown Employee',
    department: newReview.department || 'General',
    position: newReview.position || 'Staff',
    reviewPeriod: newReview.reviewPeriod,
    reviewDate: newReview.reviewDate || new Date().toISOString().split('T')[0],
    reviewerId: newReview.reviewerId,
    reviewerName: newReview.reviewerName || 'Unknown Reviewer',
    overallRating: newReview.overallRating || 0,
    categories: newReview.categories || {
      workQuality: 0,
      productivity: 0,
      teamwork: 0,
      communication: 0,
      leadership: 0,
      initiative: 0
    },
    strengths: newReview.strengths || [],
    areasForImprovement: newReview.areasForImprovement || [],
    goals: newReview.goals || [],
    comments: newReview.comments || '',
    status: newReview.status || 'draft',
    nextReviewDate: newReview.nextReviewDate || ''
  };

  mockPerformanceReviews.push(reviewToAdd);

  return res.status(201).json({
    success: true,
    data: reviewToAdd,
    message: 'Performance review created successfully'
  });
}

async function handleReviewsPut(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  const updatedData = req.body;

  if (!id) {
    return res.status(400).json({ error: 'Review ID is required' });
  }

  const reviewIndex = mockPerformanceReviews.findIndex(review => review.id === id);
  if (reviewIndex === -1) {
    return res.status(404).json({ error: 'Performance review not found' });
  }

  mockPerformanceReviews[reviewIndex] = {
    ...mockPerformanceReviews[reviewIndex],
    ...updatedData,
    id: mockPerformanceReviews[reviewIndex].id
  };

  return res.status(200).json({
    success: true,
    data: mockPerformanceReviews[reviewIndex],
    message: 'Performance review updated successfully'
  });
}

async function handleReviewsDelete(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: 'Review ID is required' });
  }

  const deleteIndex = mockPerformanceReviews.findIndex(review => review.id === id);
  if (deleteIndex === -1) {
    return res.status(404).json({ error: 'Performance review not found' });
  }

  mockPerformanceReviews.splice(deleteIndex, 1);

  return res.status(200).json({
    success: true,
    message: 'Performance review deleted successfully'
  });
}

// Performance Goals handlers
async function handleGoalsGet(req: NextApiRequest, res: NextApiResponse) {
  const { 
    search, 
    employeeId, 
    status, 
    category,
    page = '1', 
    limit = '10',
    sortBy = 'targetDate',
    sortOrder = 'asc'
  } = req.query;

  let filteredGoals = [...mockPerformanceGoals];

  // Apply filters
  if (search) {
    const searchTerm = search.toString().toLowerCase();
    filteredGoals = filteredGoals.filter(goal => 
      goal.title.toLowerCase().includes(searchTerm) ||
      goal.employeeName.toLowerCase().includes(searchTerm) ||
      goal.description.toLowerCase().includes(searchTerm)
    );
  }

  if (employeeId) {
    filteredGoals = filteredGoals.filter(goal => goal.employeeId === employeeId);
  }

  if (status && status !== 'all') {
    filteredGoals = filteredGoals.filter(goal => goal.status === status);
  }

  if (category && category !== 'all') {
    filteredGoals = filteredGoals.filter(goal => goal.category === category);
  }

  // Apply sorting
  filteredGoals.sort((a, b) => {
    const aValue = a[sortBy as keyof PerformanceGoal];
    const bValue = b[sortBy as keyof PerformanceGoal];
    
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
  const paginatedGoals = filteredGoals.slice(startIndex, endIndex);

  return res.status(200).json({
    success: true,
    data: paginatedGoals,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: filteredGoals.length,
      totalPages: Math.ceil(filteredGoals.length / limitNum)
    },
    isFromMock: true
  });
}

async function handleGoalsPost(req: NextApiRequest, res: NextApiResponse) {
  const newGoal = req.body;
  
  // Basic validation
  if (!newGoal.employeeId || !newGoal.title || !newGoal.targetDate) {
    return res.status(400).json({ 
      error: 'Missing required fields: employeeId, title, targetDate' 
    });
  }

  const goalToAdd: PerformanceGoal = {
    id: String(mockPerformanceGoals.length + 1),
    employeeId: newGoal.employeeId,
    employeeName: newGoal.employeeName || 'Unknown Employee',
    title: newGoal.title,
    description: newGoal.description || '',
    category: newGoal.category || 'performance',
    priority: newGoal.priority || 'medium',
    status: newGoal.status || 'not_started',
    progress: newGoal.progress || 0,
    startDate: newGoal.startDate || new Date().toISOString().split('T')[0],
    targetDate: newGoal.targetDate,
    completedDate: newGoal.completedDate,
    assignedBy: newGoal.assignedBy || 'System',
    metrics: newGoal.metrics || []
  };

  mockPerformanceGoals.push(goalToAdd);

  return res.status(201).json({
    success: true,
    data: goalToAdd,
    message: 'Performance goal created successfully'
  });
}

async function handleGoalsPut(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  const updatedData = req.body;

  if (!id) {
    return res.status(400).json({ error: 'Goal ID is required' });
  }

  const goalIndex = mockPerformanceGoals.findIndex(goal => goal.id === id);
  if (goalIndex === -1) {
    return res.status(404).json({ error: 'Performance goal not found' });
  }

  // If status is being updated to completed, set completed date
  if (updatedData.status === 'completed' && !updatedData.completedDate) {
    updatedData.completedDate = new Date().toISOString().split('T')[0];
    updatedData.progress = 100;
  }

  mockPerformanceGoals[goalIndex] = {
    ...mockPerformanceGoals[goalIndex],
    ...updatedData,
    id: mockPerformanceGoals[goalIndex].id
  };

  return res.status(200).json({
    success: true,
    data: mockPerformanceGoals[goalIndex],
    message: 'Performance goal updated successfully'
  });
}

async function handleGoalsDelete(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: 'Goal ID is required' });
  }

  const deleteIndex = mockPerformanceGoals.findIndex(goal => goal.id === id);
  if (deleteIndex === -1) {
    return res.status(404).json({ error: 'Performance goal not found' });
  }

  mockPerformanceGoals.splice(deleteIndex, 1);

  return res.status(200).json({
    success: true,
    message: 'Performance goal deleted successfully'
  });
}
