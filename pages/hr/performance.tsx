import React, { useState, useEffect } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { 
  FaChartLine, FaStar, FaAward, FaCalendarAlt, FaUser,
  FaPlus, FaEdit, FaEye, FaDownload, FaFilter,
  FaTrophy, FaTarget, FaClipboardCheck, FaComments
} from 'react-icons/fa';
import FarmanesiaDashboardLayout from '@/components/layouts/farmanesia-dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface PerformanceReview {
  id: string;
  employeeId: string;
  employeeName: string;
  position: string;
  department: string;
  reviewPeriod: string;
  reviewDate: string;
  reviewer: string;
  overallScore: number;
  categories: {
    productivity: number;
    quality: number;
    teamwork: number;
    communication: number;
    leadership: number;
    punctuality: number;
  };
  goals: {
    achieved: number;
    total: number;
  };
  status: 'completed' | 'pending' | 'overdue';
  comments: string;
  nextReviewDate: string;
}

interface PerformanceGoal {
  id: string;
  employeeId: string;
  employeeName: string;
  title: string;
  description: string;
  category: string;
  targetDate: string;
  status: 'not_started' | 'in_progress' | 'completed' | 'overdue';
  progress: number;
  createdDate: string;
}

const PerformanceTracking: NextPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<PerformanceReview[]>([]);
  const [goals, setGoals] = useState<PerformanceGoal[]>([]);
  const [activeTab, setActiveTab] = useState('overview');

  // Check authentication and role-based access
  useEffect(() => {
    if (status === 'loading') {
      setLoading(true);
      return;
    }

    if (status === 'unauthenticated') {
      router.push('/auth/login');
      return;
    }

    const allowedRoles = ['ADMIN', 'SUPER_ADMIN', 'OWNER', 'PARTNER'];
    
    if (session?.user?.role && allowedRoles.includes(session.user.role)) {
      setLoading(false);
      loadPerformanceData();
    } else {
      router.push('/dashboard');
    }
  }, [session, status, router]);

  const loadPerformanceData = () => {
    // Mock performance reviews data
    const mockReviews: PerformanceReview[] = [
      {
        id: '1',
        employeeId: 'EMP001',
        employeeName: 'Dr. Sarah Johnson',
        position: 'Apoteker Senior',
        department: 'Farmasi',
        reviewPeriod: 'Q2 2024',
        reviewDate: '2024-06-15',
        reviewer: 'Manager HR',
        overallScore: 4.2,
        categories: {
          productivity: 4.5,
          quality: 4.8,
          teamwork: 4.0,
          communication: 4.2,
          leadership: 3.8,
          punctuality: 4.5
        },
        goals: { achieved: 8, total: 10 },
        status: 'completed',
        comments: 'Excellent performance with strong technical skills and leadership potential.',
        nextReviewDate: '2024-12-15'
      },
      {
        id: '2',
        employeeId: 'EMP002',
        employeeName: 'Ahmad Rizki',
        position: 'Kasir',
        department: 'Penjualan',
        reviewPeriod: 'Q2 2024',
        reviewDate: '2024-05-20',
        reviewer: 'Supervisor Penjualan',
        overallScore: 3.8,
        categories: {
          productivity: 4.0,
          quality: 3.8,
          teamwork: 4.2,
          communication: 3.5,
          leadership: 3.0,
          punctuality: 4.5
        },
        goals: { achieved: 6, total: 8 },
        status: 'completed',
        comments: 'Good performance with room for improvement in communication skills.',
        nextReviewDate: '2024-11-20'
      },
      {
        id: '3',
        employeeId: 'EMP004',
        employeeName: 'Dr. Budi Santoso',
        position: 'Dokter',
        department: 'Klinik',
        reviewPeriod: 'Q3 2024',
        reviewDate: '2024-09-15',
        reviewer: 'Kepala Klinik',
        overallScore: 0,
        categories: {
          productivity: 0,
          quality: 0,
          teamwork: 0,
          communication: 0,
          leadership: 0,
          punctuality: 0
        },
        goals: { achieved: 0, total: 12 },
        status: 'pending',
        comments: '',
        nextReviewDate: '2025-03-15'
      }
    ];

    // Mock performance goals data
    const mockGoals: PerformanceGoal[] = [
      {
        id: '1',
        employeeId: 'EMP001',
        employeeName: 'Dr. Sarah Johnson',
        title: 'Meningkatkan Efisiensi Pelayanan',
        description: 'Mengurangi waktu tunggu pasien menjadi maksimal 15 menit',
        category: 'Produktivitas',
        targetDate: '2024-12-31',
        status: 'in_progress',
        progress: 75,
        createdDate: '2024-01-15'
      },
      {
        id: '2',
        employeeId: 'EMP002',
        employeeName: 'Ahmad Rizki',
        title: 'Pelatihan Customer Service',
        description: 'Menyelesaikan pelatihan customer service dan mendapat sertifikat',
        category: 'Pengembangan Diri',
        targetDate: '2024-10-30',
        status: 'in_progress',
        progress: 60,
        createdDate: '2024-06-01'
      },
      {
        id: '3',
        employeeId: 'EMP004',
        employeeName: 'Dr. Budi Santoso',
        title: 'Penelitian Klinis',
        description: 'Menyelesaikan penelitian tentang efektivitas obat herbal',
        category: 'Penelitian',
        targetDate: '2024-11-15',
        status: 'overdue',
        progress: 30,
        createdDate: '2024-03-01'
      }
    ];

    setReviews(mockReviews);
    setGoals(mockGoals);
  };

  const getScoreColor = (score: number) => {
    if (score >= 4.5) return 'text-green-600';
    if (score >= 4.0) return 'text-blue-600';
    if (score >= 3.5) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Selesai</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Pending</Badge>;
      case 'overdue':
        return <Badge className="bg-red-100 text-red-800 border-red-200">Terlambat</Badge>;
      case 'in_progress':
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Berlangsung</Badge>;
      case 'not_started':
        return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Belum Mulai</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const performanceStats = {
    totalReviews: reviews.length,
    completedReviews: reviews.filter(r => r.status === 'completed').length,
    pendingReviews: reviews.filter(r => r.status === 'pending').length,
    overdueReviews: reviews.filter(r => r.status === 'overdue').length,
    averageScore: reviews.filter(r => r.overallScore > 0).reduce((acc, r) => acc + r.overallScore, 0) / reviews.filter(r => r.overallScore > 0).length || 0,
    totalGoals: goals.length,
    completedGoals: goals.filter(g => g.status === 'completed').length,
    inProgressGoals: goals.filter(g => g.status === 'in_progress').length,
    overdueGoals: goals.filter(g => g.status === 'overdue').length
  };

  if (loading) {
    return (
      <FarmanesiaDashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="animate-spin h-12 w-12 mx-auto border-4 border-red-600 border-t-transparent rounded-full"></div>
            <p className="mt-4 text-gray-700">Loading Performance Data...</p>
          </div>
        </div>
      </FarmanesiaDashboardLayout>
    );
  }

  return (
    <FarmanesiaDashboardLayout>
      <Head>
        <title>Performance Tracking | FARMANESIA-EVO</title>
      </Head>

      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <Card className="border-red-100 bg-white shadow-sm">
          <CardContent className="py-6">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0">
              <div>
                <div className="flex items-center">
                  <div className="mr-3 h-8 w-8 rounded-full bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center">
                    <FaChartLine className="text-white text-sm" />
                  </div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-500 text-transparent bg-clip-text">
                    Performance Tracking
                  </h1>
                </div>
                <p className="text-gray-600 mt-1 ml-11">
                  Monitor dan evaluasi performa karyawan serta pencapaian target
                </p>
              </div>
              
              <div className="flex space-x-2">
                <Button className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600">
                  <FaPlus className="mr-2 h-4 w-4" />
                  Buat Review
                </Button>
                <Button variant="outline" className="border-red-200 hover:bg-red-50">
                  <FaDownload className="mr-2 h-4 w-4" />
                  Export Report
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Performance Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-red-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-red-700">{performanceStats.averageScore.toFixed(1)}</div>
              <div className="text-sm text-gray-600">Rata-rata Skor</div>
              <div className="text-xs text-gray-500 mt-1">dari 5.0</div>
            </CardContent>
          </Card>
          <Card className="border-green-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-700">{performanceStats.completedReviews}</div>
              <div className="text-sm text-gray-600">Review Selesai</div>
              <div className="text-xs text-gray-500 mt-1">dari {performanceStats.totalReviews} total</div>
            </CardContent>
          </Card>
          <Card className="border-blue-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-700">{performanceStats.completedGoals}</div>
              <div className="text-sm text-gray-600">Target Tercapai</div>
              <div className="text-xs text-gray-500 mt-1">dari {performanceStats.totalGoals} target</div>
            </CardContent>
          </Card>
          <Card className="border-yellow-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-yellow-700">{performanceStats.pendingReviews}</div>
              <div className="text-sm text-gray-600">Review Pending</div>
              <div className="text-xs text-gray-500 mt-1">{performanceStats.overdueReviews} terlambat</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-1 md:grid-cols-3 mb-6">
            <TabsTrigger value="overview" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Overview
            </TabsTrigger>
            <TabsTrigger value="reviews" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Performance Reviews
            </TabsTrigger>
            <TabsTrigger value="goals" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Goals & Targets
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Performers */}
              <Card className="border-red-100 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center text-red-700">
                    <FaTrophy className="mr-2" />
                    Top Performers
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {reviews
                    .filter(r => r.overallScore > 0)
                    .sort((a, b) => b.overallScore - a.overallScore)
                    .slice(0, 5)
                    .map((review, index) => (
                    <div key={review.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center text-white font-bold ${
                          index === 0 ? 'bg-yellow-500' : 
                          index === 1 ? 'bg-gray-400' : 
                          index === 2 ? 'bg-orange-600' : 'bg-blue-500'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{review.employeeName}</div>
                          <div className="text-sm text-gray-600">{review.position}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-lg font-bold ${getScoreColor(review.overallScore)}`}>
                          {review.overallScore.toFixed(1)}
                        </div>
                        <div className="text-xs text-gray-500">/ 5.0</div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Recent Reviews */}
              <Card className="border-red-100 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center text-red-700">
                    <FaClipboardCheck className="mr-2" />
                    Recent Reviews
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {reviews.slice(0, 5).map((review) => (
                    <div key={review.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white font-bold text-sm">
                          {review.employeeName.split(' ').map(n => n[0]).join('').substring(0, 2)}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{review.employeeName}</div>
                          <div className="text-sm text-gray-600">{review.reviewPeriod}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        {getStatusBadge(review.status)}
                        <div className="text-xs text-gray-500 mt-1">
                          {new Date(review.reviewDate).toLocaleDateString('id-ID')}
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Performance Reviews Tab */}
          <TabsContent value="reviews" className="space-y-6">
            <Card className="border-red-100 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center text-red-700">
                    <FaAward className="mr-2" />
                    Performance Reviews ({reviews.length})
                  </span>
                  <Button size="sm" className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                    <FaPlus className="mr-2 h-4 w-4" />
                    New Review
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-semibold text-gray-900">{review.employeeName}</h3>
                            {getStatusBadge(review.status)}
                          </div>
                          <div className="text-sm text-gray-600 space-y-1">
                            <div>{review.position} - {review.department}</div>
                            <div>Period: {review.reviewPeriod} | Reviewer: {review.reviewer}</div>
                            <div>Review Date: {new Date(review.reviewDate).toLocaleDateString('id-ID')}</div>
                          </div>
                          
                          {review.overallScore > 0 && (
                            <div className="mt-3 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">Overall Score</span>
                                <span className={`text-lg font-bold ${getScoreColor(review.overallScore)}`}>
                                  {review.overallScore.toFixed(1)}/5.0
                                </span>
                              </div>
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                                <div>Productivity: {review.categories.productivity.toFixed(1)}</div>
                                <div>Quality: {review.categories.quality.toFixed(1)}</div>
                                <div>Teamwork: {review.categories.teamwork.toFixed(1)}</div>
                                <div>Communication: {review.categories.communication.toFixed(1)}</div>
                                <div>Leadership: {review.categories.leadership.toFixed(1)}</div>
                                <div>Punctuality: {review.categories.punctuality.toFixed(1)}</div>
                              </div>
                              <div className="text-sm">
                                Goals Achieved: {review.goals.achieved}/{review.goals.total}
                              </div>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline" className="border-blue-200 hover:bg-blue-50">
                            <FaEye className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" className="border-green-200 hover:bg-green-50">
                            <FaEdit className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Goals & Targets Tab */}
          <TabsContent value="goals" className="space-y-6">
            <Card className="border-red-100 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center text-red-700">
                    <FaTarget className="mr-2" />
                    Goals & Targets ({goals.length})
                  </span>
                  <Button size="sm" className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                    <FaPlus className="mr-2 h-4 w-4" />
                    New Goal
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {goals.map((goal) => (
                    <div key={goal.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-semibold text-gray-900">{goal.title}</h3>
                            {getStatusBadge(goal.status)}
                          </div>
                          <div className="text-sm text-gray-600 space-y-1">
                            <div><strong>Employee:</strong> {goal.employeeName}</div>
                            <div><strong>Category:</strong> {goal.category}</div>
                            <div><strong>Target Date:</strong> {new Date(goal.targetDate).toLocaleDateString('id-ID')}</div>
                            <div><strong>Description:</strong> {goal.description}</div>
                          </div>
                          
                          <div className="mt-3">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium">Progress</span>
                              <span className="text-sm text-gray-600">{goal.progress}%</span>
                            </div>
                            <Progress value={goal.progress} className="h-2" />
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline" className="border-blue-200 hover:bg-blue-50">
                            <FaEye className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" className="border-green-200 hover:bg-green-50">
                            <FaEdit className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default PerformanceTracking;
