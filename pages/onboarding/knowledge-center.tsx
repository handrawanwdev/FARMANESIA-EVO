import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Search, BookOpen, Video, MessageCircle, Download, Star, Clock, Users, ArrowRight, CheckCircle, Play } from 'lucide-react';
import { useOnboardingProgress } from '../../hooks/useOnboardingProgress';
import BadgeNotification from '../../components/onboarding/BadgeNotification';

interface Article {
  id: string;
  title: string;
  description: string;
  category: string;
  readTime: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  rating: number;
  views: number;
  content?: string;
}

interface VideoTutorial {
  id: string;
  title: string;
  description: string;
  duration: string;
  thumbnail: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  views: number;
}

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  helpful: number;
}

export default function KnowledgeCenter() {
  const router = useRouter();
  const { completeStep, newBadges, clearNewBadges } = useOnboardingProgress();
  const [activeTab, setActiveTab] = useState<'articles' | 'videos' | 'faq'>('articles');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showBadgeNotification, setShowBadgeNotification] = useState(false);
  const [currentBadge, setCurrentBadge] = useState<any>(null);

  useEffect(() => {
    // Complete knowledge-center step when component mounts
    const completeKnowledgeStep = async () => {
      const result = await completeStep('knowledge-center');
      if (result.success && result.newBadges && result.newBadges.length > 0) {
        setCurrentBadge(result.newBadges[0]);
        setShowBadgeNotification(true);
      }
    };
    
    completeKnowledgeStep();
  }, [completeStep]);

  const categories = [
    { id: 'all', name: 'Semua', icon: '📚' },
    { id: 'getting-started', name: 'Memulai', icon: '🚀' },
    { id: 'inventory', name: 'Inventory', icon: '📦' },
    { id: 'pos', name: 'POS/Kasir', icon: '💰' },
    { id: 'finance', name: 'Keuangan', icon: '💳' },
    { id: 'reports', name: 'Laporan', icon: '📊' },
    { id: 'clinic', name: 'Klinik', icon: '🏥' },
    { id: 'settings', name: 'Pengaturan', icon: '⚙️' }
  ];

  const articles: Article[] = [
    {
      id: 'setup-first-pharmacy',
      title: 'Cara Setup Apotek Pertama Kali',
      description: 'Panduan lengkap untuk setup apotek dari awal hingga siap operasional',
      category: 'getting-started',
      readTime: 15,
      difficulty: 'beginner',
      rating: 4.8,
      views: 1250
    },
    {
      id: 'inventory-management',
      title: 'Mengelola Stok Obat dengan Efektif',
      description: 'Tips dan trik untuk mengelola inventory obat, tracking expired, dan optimasi stok',
      category: 'inventory',
      readTime: 12,
      difficulty: 'intermediate',
      rating: 4.6,
      views: 980
    },
    {
      id: 'pos-best-practices',
      title: 'Best Practices Penggunaan POS',
      description: 'Cara menggunakan sistem POS dengan efisien untuk meningkatkan produktivitas',
      category: 'pos',
      readTime: 8,
      difficulty: 'beginner',
      rating: 4.7,
      views: 1100
    },
    {
      id: 'financial-reporting',
      title: 'Membaca dan Menganalisis Laporan Keuangan',
      description: 'Panduan memahami laporan keuangan dan menggunakan data untuk pengambilan keputusan',
      category: 'finance',
      readTime: 20,
      difficulty: 'advanced',
      rating: 4.9,
      views: 750
    },
    {
      id: 'clinic-integration',
      title: 'Integrasi Apotek dan Klinik',
      description: 'Cara mengintegrasikan operasional apotek dan klinik dalam satu sistem',
      category: 'clinic',
      readTime: 18,
      difficulty: 'intermediate',
      rating: 4.5,
      views: 650
    }
  ];

  const videos: VideoTutorial[] = [
    {
      id: 'onboarding-complete',
      title: 'Tutorial Lengkap Onboarding Farmanesia',
      description: 'Video panduan step-by-step untuk setup akun dan bisnis Anda',
      duration: '15:30',
      thumbnail: '/images/tutorials/onboarding-thumb.jpg',
      category: 'getting-started',
      difficulty: 'beginner',
      views: 2100
    },
    {
      id: 'inventory-demo',
      title: 'Demo Fitur Inventory Management',
      description: 'Demonstrasi lengkap fitur-fitur inventory dari input produk hingga laporan stok',
      duration: '22:45',
      thumbnail: '/images/tutorials/inventory-thumb.jpg',
      category: 'inventory',
      difficulty: 'intermediate',
      views: 1800
    },
    {
      id: 'pos-tutorial',
      title: 'Cara Menggunakan POS untuk Transaksi Harian',
      description: 'Tutorial praktis penggunaan POS dari scan barcode hingga cetak struk',
      duration: '18:20',
      thumbnail: '/images/tutorials/pos-thumb.jpg',
      category: 'pos',
      difficulty: 'beginner',
      views: 2500
    },
    {
      id: 'reports-analysis',
      title: 'Analisis Laporan untuk Optimasi Bisnis',
      description: 'Cara membaca dan menganalisis berbagai laporan untuk meningkatkan performa bisnis',
      duration: '25:10',
      thumbnail: '/images/tutorials/reports-thumb.jpg',
      category: 'reports',
      difficulty: 'advanced',
      views: 1200
    }
  ];

  const faqs: FAQ[] = [
    {
      id: 'trial-period',
      question: 'Berapa lama masa trial gratis Farmanesia?',
      answer: 'Masa trial gratis Farmanesia adalah 14 hari penuh. Selama periode ini, Anda dapat mengakses semua fitur tanpa batasan.',
      category: 'getting-started',
      helpful: 45
    },
    {
      id: 'data-migration',
      question: 'Bisakah data dari sistem lama dipindahkan ke Farmanesia?',
      answer: 'Ya, kami menyediakan layanan migrasi data dari sistem lama. Tim support kami akan membantu proses migrasi untuk memastikan data Anda aman dan akurat.',
      category: 'getting-started',
      helpful: 38
    },
    {
      id: 'barcode-scanner',
      question: 'Apakah Farmanesia support barcode scanner?',
      answer: 'Ya, Farmanesia mendukung berbagai jenis barcode scanner. Anda dapat menggunakan scanner USB atau wireless untuk mempercepat proses input dan transaksi.',
      category: 'pos',
      helpful: 52
    },
    {
      id: 'multi-branch',
      question: 'Bagaimana cara mengelola multiple cabang?',
      answer: 'Farmanesia memiliki fitur multi-branch management yang memungkinkan Anda mengelola stok, keuangan, dan laporan dari semua cabang dalam satu dashboard terpusat.',
      category: 'settings',
      helpful: 41
    },
    {
      id: 'backup-data',
      question: 'Apakah data saya aman dan ter-backup?',
      answer: 'Ya, semua data Anda di-backup secara otomatis setiap hari ke cloud server yang aman. Kami juga menyediakan fitur export data untuk backup lokal.',
      category: 'settings',
      helpful: 67
    }
  ];

  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         article.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredVideos = videos.filter(video => {
    const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         video.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || video.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredFAQs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleFinishOnboarding = async () => {
    // Mark onboarding as fully completed (client-side only)
    if (typeof window !== 'undefined') {
      localStorage.setItem('onboardingCompleted', 'true');
    }
    
    // Complete any remaining steps and earn final badge
    await completeStep('onboarding-champion');
    
    router.push('/dashboard');
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyText = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'Pemula';
      case 'intermediate': return 'Menengah';
      case 'advanced': return 'Lanjutan';
      default: return 'Umum';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Knowledge Center</h1>
                <p className="text-sm text-gray-600">Pusat pembelajaran Farmanesia</p>
              </div>
            </div>
            
            <button
              onClick={handleFinishOnboarding}
              className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-2 rounded-lg hover:from-green-600 hover:to-green-700 flex items-center space-x-2"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Selesai Onboarding</span>
            </button>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-4">
            Selamat! Anda Sudah Siap Mengelola Apotek/Klinik 🚀
          </h2>
          <p className="text-xl text-orange-100 mb-8">
            Jelajahi panduan, tutorial, dan tips untuk memaksimalkan penggunaan Farmanesia
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari artikel, video, atau FAQ..."
                className="w-full pl-12 pr-4 py-4 text-gray-900 rounded-xl border-0 focus:ring-2 focus:ring-white focus:ring-opacity-50"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar - Categories */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-4">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Kategori</h3>
              
              <div className="space-y-2">
                {categories.map(category => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-colors ${
                      selectedCategory === category.id
                        ? 'bg-orange-100 border border-orange-200 text-orange-800'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <span className="text-lg">{category.icon}</span>
                    <span className="font-medium">{category.name}</span>
                  </button>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="mt-8 pt-6 border-t">
                <h4 className="font-semibold text-gray-900 mb-3">Aksi Cepat</h4>
                <div className="space-y-2">
                  <button className="w-full flex items-center space-x-2 p-2 text-sm text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-lg">
                    <Download className="w-4 h-4" />
                    <span>Download Panduan PDF</span>
                  </button>
                  <button className="w-full flex items-center space-x-2 p-2 text-sm text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-lg">
                    <MessageCircle className="w-4 h-4" />
                    <span>Live Chat Support</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Tabs */}
            <div className="bg-white rounded-t-2xl shadow-lg">
              <div className="flex border-b">
                <button
                  onClick={() => setActiveTab('articles')}
                  className={`flex-1 flex items-center justify-center space-x-2 py-4 px-6 font-medium ${
                    activeTab === 'articles'
                      ? 'border-b-2 border-orange-500 text-orange-600'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <BookOpen className="w-5 h-5" />
                  <span>Artikel ({filteredArticles.length})</span>
                </button>
                
                <button
                  onClick={() => setActiveTab('videos')}
                  className={`flex-1 flex items-center justify-center space-x-2 py-4 px-6 font-medium ${
                    activeTab === 'videos'
                      ? 'border-b-2 border-orange-500 text-orange-600'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <Video className="w-5 h-5" />
                  <span>Video ({filteredVideos.length})</span>
                </button>
                
                <button
                  onClick={() => setActiveTab('faq')}
                  className={`flex-1 flex items-center justify-center space-x-2 py-4 px-6 font-medium ${
                    activeTab === 'faq'
                      ? 'border-b-2 border-orange-500 text-orange-600'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>FAQ ({filteredFAQs.length})</span>
                </button>
              </div>
            </div>

            {/* Content Area */}
            <div className="bg-white rounded-b-2xl shadow-lg p-6">
              {/* Articles Tab */}
              {activeTab === 'articles' && (
                <div className="space-y-6">
                  {filteredArticles.map(article => (
                    <div key={article.id} className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="text-xl font-semibold text-gray-900 hover:text-orange-600 cursor-pointer">
                          {article.title}
                        </h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(article.difficulty)}`}>
                          {getDifficultyText(article.difficulty)}
                        </span>
                      </div>
                      
                      <p className="text-gray-600 mb-4">{article.description}</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>{article.readTime} menit</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span>{article.rating}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Users className="w-4 h-4" />
                            <span>{article.views} views</span>
                          </div>
                        </div>
                        
                        <button className="flex items-center space-x-1 text-orange-600 hover:text-orange-700 font-medium">
                          <span>Baca Artikel</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Videos Tab */}
              {activeTab === 'videos' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredVideos.map(video => (
                    <div key={video.id} className="border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
                      <div className="relative">
                        <div className="aspect-video bg-gray-200 flex items-center justify-center">
                          <Play className="w-12 h-12 text-white bg-orange-500 rounded-full p-3 cursor-pointer hover:bg-orange-600" />
                        </div>
                        <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-sm">
                          {video.duration}
                        </div>
                        <span className={`absolute top-2 left-2 px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(video.difficulty)}`}>
                          {getDifficultyText(video.difficulty)}
                        </span>
                      </div>
                      
                      <div className="p-4">
                        <h3 className="font-semibold text-gray-900 mb-2">{video.title}</h3>
                        <p className="text-sm text-gray-600 mb-3">{video.description}</p>
                        
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Users className="w-4 h-4" />
                            <span>{video.views} views</span>
                          </div>
                          <button className="text-orange-600 hover:text-orange-700 font-medium">
                            Tonton Video
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* FAQ Tab */}
              {activeTab === 'faq' && (
                <div className="space-y-4">
                  {filteredFAQs.map(faq => (
                    <div key={faq.id} className="border border-gray-200 rounded-xl p-6">
                      <h3 className="font-semibold text-gray-900 mb-3">{faq.question}</h3>
                      <p className="text-gray-600 mb-4">{faq.answer}</p>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">{faq.helpful} orang merasa terbantu</span>
                        <div className="flex items-center space-x-2">
                          <button className="text-sm text-gray-600 hover:text-green-600">👍 Membantu</button>
                          <button className="text-sm text-gray-600 hover:text-red-600">👎 Tidak Membantu</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Completion Banner */}
            <div className="mt-8 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-8 text-white text-center">
              <div className="text-6xl mb-4">🎓</div>
              <h3 className="text-2xl font-bold mb-2">
                Onboarding Selesai!
              </h3>
              <p className="text-green-100 mb-6">
                Anda telah menyelesaikan semua tahap onboarding Farmanesia. 
                Sekarang saatnya mulai mengelola apotek/klinik Anda dengan percaya diri.
              </p>
              <div className="flex items-center justify-center space-x-4">
                <button
                  onClick={handleFinishOnboarding}
                  className="bg-white text-green-600 px-8 py-3 rounded-lg font-semibold hover:bg-green-50 flex items-center space-x-2"
                >
                  <span>Mulai Menggunakan Farmanesia</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button className="border border-white border-opacity-50 text-white px-6 py-3 rounded-lg hover:bg-white hover:bg-opacity-10">
                  Bookmark Knowledge Center
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Badge Notification */}
      {showBadgeNotification && currentBadge && (
        <BadgeNotification
          badge={currentBadge}
          show={showBadgeNotification}
          onClose={() => {
            setShowBadgeNotification(false);
            setCurrentBadge(null);
            clearNewBadges();
          }}
        />
      )}
    </div>
  );
}
