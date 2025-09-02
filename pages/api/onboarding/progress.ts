import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  completedAt?: string;
  points: number;
  badge?: string;
}

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  earned: boolean;
  earnedAt?: string;
  criteria: string;
}

interface OnboardingProgress {
  userId: string;
  steps: OnboardingStep[];
  badges: Badge[];
  totalPoints: number;
  completionPercentage: number;
  completedAt?: string;
}

// Mock data for onboarding steps and badges
const defaultSteps: OnboardingStep[] = [
  {
    id: 'registration',
    title: 'Registrasi Akun',
    description: 'Daftar akun dan verifikasi email/SMS',
    completed: false,
    points: 100,
    badge: 'welcome'
  },
  {
    id: 'business-setup',
    title: 'Setup Profil Bisnis',
    description: 'Lengkapi informasi apotek/klinik Anda',
    completed: false,
    points: 150,
    badge: 'business-owner'
  },
  {
    id: 'quick-tour',
    title: 'Quick Tour',
    description: 'Ikuti tur interaktif fitur-fitur utama',
    completed: false,
    points: 100,
    badge: 'explorer'
  },
  {
    id: 'knowledge-center',
    title: 'Knowledge Center',
    description: 'Jelajahi panduan dan tutorial',
    completed: false,
    points: 75,
    badge: 'learner'
  },
  {
    id: 'first-transaction',
    title: 'Transaksi Pertama',
    description: 'Lakukan transaksi pertama di POS',
    completed: false,
    points: 200,
    badge: 'first-sale'
  },
  {
    id: 'inventory-setup',
    title: 'Setup Inventory',
    description: 'Tambahkan produk dan atur stok',
    completed: false,
    points: 150,
    badge: 'inventory-master'
  }
];

const defaultBadges: Badge[] = [
  {
    id: 'welcome',
    name: 'Selamat Datang',
    description: 'Berhasil mendaftar dan verifikasi akun',
    icon: '🎉',
    color: 'from-blue-500 to-blue-600',
    earned: false,
    criteria: 'Selesaikan registrasi dan verifikasi'
  },
  {
    id: 'business-owner',
    name: 'Pemilik Bisnis',
    description: 'Melengkapi profil bisnis dengan detail',
    icon: '🏢',
    color: 'from-green-500 to-green-600',
    earned: false,
    criteria: 'Lengkapi setup profil bisnis'
  },
  {
    id: 'explorer',
    name: 'Penjelajah',
    description: 'Menyelesaikan tur fitur-fitur utama',
    icon: '🧭',
    color: 'from-purple-500 to-purple-600',
    earned: false,
    criteria: 'Selesaikan Quick Tour'
  },
  {
    id: 'learner',
    name: 'Pembelajar',
    description: 'Aktif mempelajari panduan dan tutorial',
    icon: '📚',
    color: 'from-orange-500 to-red-500',
    earned: false,
    criteria: 'Kunjungi Knowledge Center'
  },
  {
    id: 'first-sale',
    name: 'Penjualan Pertama',
    description: 'Berhasil melakukan transaksi pertama',
    icon: '💰',
    color: 'from-yellow-500 to-yellow-600',
    earned: false,
    criteria: 'Lakukan transaksi pertama'
  },
  {
    id: 'inventory-master',
    name: 'Master Inventory',
    description: 'Menguasai pengelolaan stok dan produk',
    icon: '📦',
    color: 'from-indigo-500 to-indigo-600',
    earned: false,
    criteria: 'Setup inventory lengkap'
  },
  {
    id: 'onboarding-champion',
    name: 'Juara Onboarding',
    description: 'Menyelesaikan semua tahap onboarding',
    icon: '🏆',
    color: 'from-yellow-400 to-orange-500',
    earned: false,
    criteria: 'Selesaikan semua langkah onboarding'
  }
];

// In-memory storage for demo purposes
let progressStorage: { [userId: string]: OnboardingProgress } = {};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Get session for authentication
    const session = await getServerSession(req, res, authOptions);
    
    if (!session?.user?.email) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized - Please login first'
      });
    }

    const userId = session.user.email;

    switch (req.method) {
      case 'GET':
        return handleGetProgress(req, res, userId);
      case 'POST':
        return handleUpdateProgress(req, res, userId);
      case 'PUT':
        return handleCompleteStep(req, res, userId);
      default:
        return res.status(405).json({
          success: false,
          error: 'Method not allowed'
        });
    }
  } catch (error) {
    console.error('Onboarding progress API error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
}

async function handleGetProgress(req: NextApiRequest, res: NextApiResponse, userId: string) {
  try {
    // Get existing progress or create new one
    let progress = progressStorage[userId];
    
    if (!progress) {
      progress = {
        userId,
        steps: [...defaultSteps],
        badges: [...defaultBadges],
        totalPoints: 0,
        completionPercentage: 0
      };
      progressStorage[userId] = progress;
    }

    // Calculate current stats
    const completedSteps = progress.steps.filter(step => step.completed);
    progress.totalPoints = completedSteps.reduce((sum, step) => sum + step.points, 0);
    progress.completionPercentage = (completedSteps.length / progress.steps.length) * 100;

    return res.status(200).json({
      success: true,
      data: progress,
      isFromMock: true
    });
  } catch (error) {
    console.error('Error getting onboarding progress:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to get progress'
    });
  }
}

async function handleUpdateProgress(req: NextApiRequest, res: NextApiResponse, userId: string) {
  try {
    const { steps, badges } = req.body;

    if (!steps || !badges) {
      return res.status(400).json({
        success: false,
        error: 'Steps and badges are required'
      });
    }

    // Update progress
    const progress: OnboardingProgress = {
      userId,
      steps,
      badges,
      totalPoints: 0,
      completionPercentage: 0
    };

    // Calculate stats
    const completedSteps = steps.filter((step: OnboardingStep) => step.completed);
    progress.totalPoints = completedSteps.reduce((sum: number, step: OnboardingStep) => sum + step.points, 0);
    progress.completionPercentage = (completedSteps.length / steps.length) * 100;

    // Check if fully completed
    if (progress.completionPercentage === 100 && !progress.completedAt) {
      progress.completedAt = new Date().toISOString();
    }

    progressStorage[userId] = progress;

    return res.status(200).json({
      success: true,
      data: progress,
      message: 'Progress updated successfully'
    });
  } catch (error) {
    console.error('Error updating onboarding progress:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update progress'
    });
  }
}

async function handleCompleteStep(req: NextApiRequest, res: NextApiResponse, userId: string) {
  try {
    const { stepId } = req.body;

    if (!stepId) {
      return res.status(400).json({
        success: false,
        error: 'Step ID is required'
      });
    }

    // Get existing progress
    let progress = progressStorage[userId];
    if (!progress) {
      progress = {
        userId,
        steps: [...defaultSteps],
        badges: [...defaultBadges],
        totalPoints: 0,
        completionPercentage: 0
      };
    }

    // Mark step as completed
    const updatedSteps = progress.steps.map(step => {
      if (step.id === stepId && !step.completed) {
        return {
          ...step,
          completed: true,
          completedAt: new Date().toISOString()
        };
      }
      return step;
    });

    // Check for badge eligibility
    const updatedBadges = progress.badges.map(badge => {
      if (badge.earned) return badge;

      let shouldEarn = false;
      const completedSteps = updatedSteps.filter(step => step.completed);
      
      switch (badge.id) {
        case 'welcome':
          shouldEarn = completedSteps.some(step => step.id === 'registration');
          break;
        case 'business-owner':
          shouldEarn = completedSteps.some(step => step.id === 'business-setup');
          break;
        case 'explorer':
          shouldEarn = completedSteps.some(step => step.id === 'quick-tour');
          break;
        case 'learner':
          shouldEarn = completedSteps.some(step => step.id === 'knowledge-center');
          break;
        case 'first-sale':
          shouldEarn = completedSteps.some(step => step.id === 'first-transaction');
          break;
        case 'inventory-master':
          shouldEarn = completedSteps.some(step => step.id === 'inventory-setup');
          break;
        case 'onboarding-champion':
          shouldEarn = completedSteps.length === updatedSteps.length;
          break;
      }

      if (shouldEarn && !badge.earned) {
        return {
          ...badge,
          earned: true,
          earnedAt: new Date().toISOString()
        };
      }

      return badge;
    });

    // Update progress
    progress.steps = updatedSteps;
    progress.badges = updatedBadges;
    
    const completedSteps = updatedSteps.filter(step => step.completed);
    progress.totalPoints = completedSteps.reduce((sum, step) => sum + step.points, 0);
    progress.completionPercentage = (completedSteps.length / updatedSteps.length) * 100;

    // Check if fully completed
    if (progress.completionPercentage === 100 && !progress.completedAt) {
      progress.completedAt = new Date().toISOString();
    }

    progressStorage[userId] = progress;

    // Check if new badges were earned
    const newBadges = updatedBadges.filter(badge => 
      badge.earned && badge.earnedAt === new Date().toISOString()
    );

    return res.status(200).json({
      success: true,
      data: progress,
      newBadges,
      message: `Step "${stepId}" completed successfully${newBadges.length > 0 ? ` and earned ${newBadges.length} new badge(s)!` : ''}`
    });
  } catch (error) {
    console.error('Error completing onboarding step:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to complete step'
    });
  }
}
