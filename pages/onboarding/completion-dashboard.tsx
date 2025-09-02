import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Trophy, Star, Target, ArrowRight, CheckCircle, Calendar, Users, Package, BarChart3, Settings, BookOpen } from 'lucide-react';
import { useOnboardingProgress } from '../../hooks/useOnboardingProgress';
import ProgressTracker from '../../components/onboarding/ProgressTracker';

export default function OnboardingCompletionDashboard() {
  const router = useRouter();
  const { progress, getEarnedBadges } = useOnboardingProgress();
  const [showCelebration, setShowCelebration] = useState(true);

  const quickActions = [
    {
      id: 'pos',
      title: 'Mulai Transaksi',
      description: 'Buka POS dan lakukan penjualan pertama',
      icon: <BarChart3 className="w-6 h-6" />,
      color: 'from-green-500 to-green-600',
      path: '/pos/kasir',
      priority: 'high'
    },
    {
      id: 'inventory',
      title: 'Kelola Inventory',
      description: 'Tambah produk dan atur stok',
      icon: <Package className="w-6 h-6" />,
      color: 'from-blue-500 to-blue-600',
      path: '/inventory',
      priority: 'high'
    },
    {
      id: 'users',
      title: 'Undang Tim',
      description: 'Tambahkan staff dan atur role',
      icon: <Users className="w-6 h-6" />,
      color: 'from-purple-500 to-purple-600',
      path: '/admin/staff',
      priority: 'medium'
    },
    {
      id: 'settings',
      title: 'Pengaturan',
      description: 'Kustomisasi sistem sesuai kebutuhan',
      icon: <Settings className="w-6 h-6" />,
      color: 'from-gray-500 to-gray-600',
      path: '/admin/settings',
      priority: 'medium'
    },
    {
      id: 'reports',
      title: 'Lihat Laporan',
      description: 'Monitor performa bisnis Anda',
      icon: <BarChart3 className="w-6 h-6" />,
      color: 'from-orange-500 to-red-500',
      path: '/finance/dashboard',
      priority: 'low'
    },
    {
      id: 'knowledge',
      title: 'Knowledge Center',
      description: 'Pelajari tips dan trik lanjutan',
      icon: <BookOpen className="w-6 h-6" />,
      color: 'from-indigo-500 to-indigo-600',
      path: '/onboarding/knowledge-center',
      priority: 'low'
    }
  ];

  const handleStartUsingApp = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('onboardingCompleted', 'true');
    }
    router.push('/dashboard');
  };

  const earnedBadges = getEarnedBadges();
  const totalPoints = progress?.totalPoints || 0;
  const completionPercentage = progress?.completionPercentage || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      {/* Celebration Header */}
      {showCelebration && (
        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="text-8xl mb-6">🎉</div>
            <h1 className="text-4xl font-bold mb-4">
              Selamat! Onboarding Selesai!
            </h1>
            <p className="text-xl text-green-100 mb-8">
              Anda telah menyelesaikan semua tahap setup dan siap mengelola apotek/klinik dengan Farmanesia
            </p>
            
            {/* Achievement Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-2xl mx-auto">
              <div className="bg-white bg-opacity-20 rounded-xl p-4">
                <div className="text-3xl font-bold">{Math.round(completionPercentage)}%</div>
                <div className="text-green-100">Onboarding Selesai</div>
              </div>
              <div className="bg-white bg-opacity-20 rounded-xl p-4">
                <div className="text-3xl font-bold">{earnedBadges.length}</div>
                <div className="text-green-100">Badge Diraih</div>
              </div>
              <div className="bg-white bg-opacity-20 rounded-xl p-4">
                <div className="text-3xl font-bold">{totalPoints}</div>
                <div className="text-green-100">Total Poin</div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Progress Summary */}
          <div className="lg:col-span-1">
            <ProgressTracker currentStep="completed" />
          </div>

          {/* Quick Actions */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Langkah Selanjutnya</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {quickActions.map(action => (
                  <button
                    key={action.id}
                    onClick={() => router.push(action.path)}
                    className={`p-6 rounded-xl bg-gradient-to-r ${action.color} text-white hover:shadow-lg transform hover:scale-105 transition-all text-left`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      {action.icon}
                      <ArrowRight className="w-5 h-5" />
                    </div>
                    <h4 className="font-semibold mb-2">{action.title}</h4>
                    <p className="text-sm opacity-90">{action.description}</p>
                    <div className="mt-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        action.priority === 'high' ? 'bg-red-100 bg-opacity-30' :
                        action.priority === 'medium' ? 'bg-yellow-100 bg-opacity-30' :
                        'bg-gray-100 bg-opacity-30'
                      }`}>
                        {action.priority === 'high' ? 'Prioritas Tinggi' :
                         action.priority === 'medium' ? 'Prioritas Sedang' : 'Opsional'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Earned Badges Showcase */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Badge Collection</h3>
                <div className="flex items-center space-x-2">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  <span className="font-semibold text-gray-900">{earnedBadges.length} Badge</span>
                </div>
              </div>

              {earnedBadges.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {earnedBadges.map(badge => (
                    <div
                      key={badge.id}
                      className={`p-4 rounded-xl bg-gradient-to-r ${badge.color} text-white text-center transform hover:scale-105 transition-transform`}
                    >
                      <div className="text-3xl mb-2">{badge.icon}</div>
                      <div className="font-semibold text-sm mb-1">{badge.name}</div>
                      <div className="text-xs opacity-90">{badge.description}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Trophy className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Belum ada badge yang diraih</p>
                </div>
              )}
            </div>

            {/* Welcome Message & Next Steps */}
            <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-8 text-white text-center">
              <h3 className="text-2xl font-bold mb-4">
                Selamat Datang di Farmanesia! 🚀
              </h3>
              <p className="text-orange-100 mb-6">
                Anda telah berhasil menyelesaikan onboarding. Sekarang saatnya mulai mengelola 
                apotek/klinik Anda dengan fitur-fitur canggih yang telah Anda pelajari.
              </p>
              
              <div className="flex items-center justify-center space-x-4">
                <button
                  onClick={handleStartUsingApp}
                  className="bg-white text-orange-600 px-8 py-3 rounded-lg font-semibold hover:bg-orange-50 flex items-center space-x-2"
                >
                  <span>Mulai Menggunakan Farmanesia</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button
                  onClick={() => router.push('/onboarding/knowledge-center')}
                  className="border border-white border-opacity-50 text-white px-6 py-3 rounded-lg hover:bg-white hover:bg-opacity-10"
                >
                  Kembali ke Knowledge Center
                </button>
              </div>
            </div>

            {/* Tips for Success */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mt-8">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Tips untuk Sukses</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Target className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Mulai dengan Data Master</h4>
                    <p className="text-sm text-gray-600">Setup produk, kategori, dan supplier terlebih dahulu</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Users className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Undang Tim Anda</h4>
                    <p className="text-sm text-gray-600">Libatkan staff untuk operasional yang efisien</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <BarChart3 className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Monitor Laporan</h4>
                    <p className="text-sm text-gray-600">Pantau performa bisnis secara berkala</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-4 h-4 text-orange-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Terus Belajar</h4>
                    <p className="text-sm text-gray-600">Manfaatkan Knowledge Center untuk tips lanjutan</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
