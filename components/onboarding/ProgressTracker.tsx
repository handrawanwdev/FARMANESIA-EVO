import React, { useState, useEffect } from 'react';
import { CheckCircle, Circle, Star, Trophy, Award, Zap, BookOpen, Users, Target } from 'lucide-react';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  completedAt?: Date;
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
  earnedAt?: Date;
  criteria: string;
}

interface ProgressTrackerProps {
  currentStep?: string;
  onStepComplete?: (stepId: string) => void;
}

export default function ProgressTracker({ currentStep, onStepComplete }: ProgressTrackerProps) {
  const [steps, setSteps] = useState<OnboardingStep[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [progress, setProgress] = useState({ percentage: 0, points: 0 });
  const [mounted, setMounted] = useState(false);
  const [completionPercentage, setCompletionPercentage] = useState(0);
  const [totalPoints, setTotalPoints] = useState(0);

  const initialSteps: OnboardingStep[] = [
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

  const initialBadges: Badge[] = [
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

  useEffect(() => {
    setMounted(true);
    // Load progress from localStorage (client-side only)
    if (typeof window !== 'undefined') {
      const savedProgress = localStorage.getItem('onboardingProgress');
      const savedBadges = localStorage.getItem('onboardingBadges');
      
      if (savedProgress) {
        try {
          const progress = JSON.parse(savedProgress);
          setSteps(progress);
        } catch (error) {
          console.error('Error parsing saved progress:', error);
          setSteps(initialSteps);
        }
      } else {
        setSteps(initialSteps);
      }

      if (savedBadges) {
        try {
          const badgeData = JSON.parse(savedBadges);
          setBadges(badgeData);
        } catch (error) {
          console.error('Error parsing saved badges:', error);
          setBadges(initialBadges);
        }
      } else {
        setBadges(initialBadges);
      }
    } else {
      // Server-side: use initial data
      setSteps(initialSteps);
      setBadges(initialBadges);
    }
  }, []);

  useEffect(() => {
    // Calculate progress
    const completedSteps = steps.filter(step => step.completed);
    const percentage = steps.length > 0 ? (completedSteps.length / steps.length) * 100 : 0;
    const points = completedSteps.reduce((sum, step) => sum + step.points, 0);
    
    setCompletionPercentage(percentage);
    setTotalPoints(points);
    setProgress({ percentage, points });

    // Check for badge eligibility
    if (mounted) {
      checkBadgeEligibility(completedSteps);
    }
  }, [steps, mounted]);

  const checkBadgeEligibility = (completedSteps: OnboardingStep[]) => {
    const updatedBadges = badges.map(badge => {
      if (badge.earned) return badge;

      let shouldEarn = false;
      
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
          shouldEarn = completedSteps.length === steps.length;
          break;
      }

      if (shouldEarn && !badge.earned) {
        return {
          ...badge,
          earned: true,
          earnedAt: typeof window !== 'undefined' ? new Date() : undefined
        };
      }

      return badge;
    });

    setBadges(updatedBadges);
    if (typeof window !== 'undefined') {
      localStorage.setItem('onboardingBadges', JSON.stringify(updatedBadges));
    }
  };

  const markStepComplete = (stepId: string) => {
    const updatedSteps = steps.map(step => {
      if (step.id === stepId && !step.completed) {
        return {
          ...step,
          completed: true,
          completedAt: typeof window !== 'undefined' ? new Date() : undefined
        };
      }
      return step;
    });

    setSteps(updatedSteps);
    if (typeof window !== 'undefined') {
      localStorage.setItem('onboardingProgress', JSON.stringify(updatedSteps));
    }
    
    if (onStepComplete) {
      onStepComplete(stepId);
    }
  };

  const getStepStatus = (step: OnboardingStep) => {
    if (step.completed) {
      return 'completed';
    } else if (step.id === currentStep) {
      return 'current';
    } else {
      return 'pending';
    }
  };

  const earnedBadges = badges.filter(badge => badge.earned);
  const availableBadges = badges.filter(badge => !badge.earned);

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return (
      <div className="space-y-6" suppressHydrationWarning>
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded mb-4"></div>
            <div className="h-3 bg-gray-200 rounded mb-6"></div>
            <div className="space-y-3">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="h-4 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress Overview */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Progress Onboarding</h3>
            <p className="text-gray-600">Lacak kemajuan setup akun Anda</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-orange-600">{Math.round(completionPercentage)}%</div>
            <div className="text-sm text-gray-500">Selesai</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Progress</span>
            <span>{steps.filter(s => s.completed).length} dari {steps.length} langkah</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-gradient-to-r from-orange-500 to-red-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>

        {/* Points Display */}
        <div className="flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center">
              <Star className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-semibold text-gray-900">Total Poin</div>
              <div className="text-sm text-gray-600">Dari menyelesaikan langkah-langkah</div>
            </div>
          </div>
          <div className="text-2xl font-bold text-orange-600">{totalPoints}</div>
        </div>
      </div>

      {/* Steps List */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h4 className="text-lg font-bold text-gray-900 mb-4">Langkah-langkah Onboarding</h4>
        
        <div className="space-y-4">
          {steps.map((step, index) => {
            const status = getStepStatus(step);
            
            return (
              <div
                key={step.id}
                className={`flex items-center space-x-4 p-4 rounded-xl border-2 transition-all ${
                  status === 'completed'
                    ? 'border-green-200 bg-green-50'
                    : status === 'current'
                    ? 'border-orange-200 bg-orange-50'
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex-shrink-0">
                  {status === 'completed' ? (
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  ) : status === 'current' ? (
                    <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full" />
                    </div>
                  ) : (
                    <Circle className="w-6 h-6 text-gray-400" />
                  )}
                </div>
                
                <div className="flex-grow">
                  <div className="flex items-center justify-between">
                    <h5 className={`font-semibold ${
                      status === 'completed' ? 'text-green-800' : 
                      status === 'current' ? 'text-orange-800' : 'text-gray-600'
                    }`}>
                      {step.title}
                    </h5>
                    <div className="flex items-center space-x-2">
                      <span className={`text-sm font-medium ${
                        status === 'completed' ? 'text-green-600' : 'text-gray-500'
                      }`}>
                        +{step.points} poin
                      </span>
                      {step.badge && (
                        <div className="w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center">
                          <Award className="w-3 h-3 text-yellow-800" />
                        </div>
                      )}
                    </div>
                  </div>
                  <p className={`text-sm ${
                    status === 'completed' ? 'text-green-600' : 
                    status === 'current' ? 'text-orange-600' : 'text-gray-500'
                  }`}>
                    {step.description}
                  </p>
                  {step.completed && step.completedAt && (
                    <p className="text-xs text-green-500 mt-1">
                      Selesai pada {step.completedAt.toLocaleDateString('id-ID')}
                    </p>
                  )}
                </div>

                {status === 'current' && (
                  <button
                    onClick={() => markStepComplete(step.id)}
                    className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 text-sm font-medium"
                  >
                    Tandai Selesai
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Badges Section */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h4 className="text-lg font-bold text-gray-900">Badge & Pencapaian</h4>
            <p className="text-gray-600">Koleksi badge yang telah Anda raih</p>
          </div>
          <div className="flex items-center space-x-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <span className="font-semibold text-gray-900">{earnedBadges.length}/{badges.length}</span>
          </div>
        </div>

        {/* Earned Badges */}
        {earnedBadges.length > 0 && (
          <div className="mb-6">
            <h5 className="font-semibold text-gray-900 mb-3">Badge yang Diraih</h5>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {earnedBadges.map(badge => (
                <div
                  key={badge.id}
                  className={`p-4 rounded-xl bg-gradient-to-r ${badge.color} text-white text-center transform hover:scale-105 transition-transform`}
                >
                  <div className="text-3xl mb-2">{badge.icon}</div>
                  <div className="font-semibold text-sm mb-1">{badge.name}</div>
                  <div className="text-xs opacity-90">{badge.description}</div>
                  {badge.earnedAt && (
                    <div className="text-xs opacity-75 mt-2">
                      {badge.earnedAt.toLocaleDateString('id-ID')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Available Badges */}
        {availableBadges.length > 0 && (
          <div>
            <h5 className="font-semibold text-gray-900 mb-3">Badge Tersedia</h5>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {availableBadges.map(badge => (
                <div
                  key={badge.id}
                  className="p-4 rounded-xl border-2 border-gray-200 text-center hover:border-gray-300 transition-colors"
                >
                  <div className="text-3xl mb-2 grayscale">{badge.icon}</div>
                  <div className="font-semibold text-sm text-gray-700 mb-1">{badge.name}</div>
                  <div className="text-xs text-gray-500 mb-2">{badge.description}</div>
                  <div className="text-xs text-gray-400 italic">{badge.criteria}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Completion Celebration */}
      {completionPercentage === 100 && (
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-8 text-white text-center" suppressHydrationWarning>
          <div className="text-6xl mb-4">🎉</div>
          <h3 className="text-2xl font-bold mb-2">Selamat! Onboarding Selesai!</h3>
          <p className="mb-4">Anda telah menyelesaikan semua langkah onboarding!</p>
          <div className="text-lg font-semibold mb-4">Total Poin: {totalPoints}</div>
          <div className="flex justify-center space-x-6">
            <div className="flex items-center space-x-2">
              <Trophy className="w-5 h-5" />
              <span>{earnedBadges.length} Badge Diraih</span>
            </div>
            <div className="flex items-center space-x-2">
              <Target className="w-5 h-5" />
              <span>100% Selesai</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
