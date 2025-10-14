import React, { useState, useEffect } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { 
  FaCalendarAlt, FaClock, FaUser, FaUsers, FaChartLine,
  FaClipboardList, FaExclamationTriangle, FaCheckCircle,
  FaBell, FaFilter, FaSearch, FaPlus, FaEye
} from 'react-icons/fa';
import FarmanesiaDashboardLayout from '@/components/layouts/farmanesia-dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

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
}

const HRActivities: NextPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [activities, setActivities] = useState<HRActivity[]>([]);
  const [tasks, setTasks] = useState<HRTask[]>([]);
  const [activeTab, setActiveTab] = useState('activities');
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (status === 'loading') return;
    if (status === 'unauthenticated') {
      router.push('/auth/login');
      return;
    }

    const allowedRoles = ['ADMIN', 'SUPER_ADMIN', 'OWNER', 'PARTNER'];
    if (session?.user?.role && allowedRoles.includes(session.user.role)) {
      setLoading(false);
      loadActivityData();
    } else {
      router.push('/dashboard');
    }
  }, [session, status, router]);

  const loadActivityData = () => {
    const mockActivities: HRActivity[] = [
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
        department: 'Farmasi'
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
        department: 'Customer Service'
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
        department: 'All Departments'
      }
    ];

    const mockTasks: HRTask[] = [
      {
        id: '1',
        title: 'Update Employee Handbook',
        description: 'Revisi handbook karyawan sesuai regulasi terbaru',
        assignee: 'HR Admin',
        priority: 'medium',
        status: 'in_progress',
        dueDate: '2024-12-25',
        category: 'Documentation',
        progress: 65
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
        progress: 0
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
        progress: 90
      }
    ];

    setActivities(mockActivities);
    setTasks(mockTasks);
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'recruitment': return <FaUsers className="text-blue-600" />;
      case 'training': return <FaClipboardList className="text-green-600" />;
      case 'performance': return <FaChartLine className="text-purple-600" />;
      case 'disciplinary': return <FaExclamationTriangle className="text-red-600" />;
      case 'payroll': return <FaClock className="text-yellow-600" />;
      case 'leave': return <FaCalendarAlt className="text-indigo-600" />;
      case 'meeting': return <FaUsers className="text-gray-600" />;
      default: return <FaClipboardList className="text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'in_progress': return <Badge className="bg-blue-100 text-blue-800">In Progress</Badge>;
      case 'completed': return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
      case 'cancelled': return <Badge className="bg-red-100 text-red-800">Cancelled</Badge>;
      default: return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high': return <Badge className="bg-red-100 text-red-800">High</Badge>;
      case 'medium': return <Badge className="bg-yellow-100 text-yellow-800">Medium</Badge>;
      case 'low': return <Badge className="bg-green-100 text-green-800">Low</Badge>;
      default: return <Badge variant="secondary">Normal</Badge>;
    }
  };

  const activityStats = {
    totalActivities: activities.length,
    pendingActivities: activities.filter(a => a.status === 'pending').length,
    inProgressActivities: activities.filter(a => a.status === 'in_progress').length,
    completedActivities: activities.filter(a => a.status === 'completed').length,
    highPriorityTasks: tasks.filter(t => t.priority === 'high').length,
    overdueTasks: tasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'done').length
  };

  if (loading) {
    return (
      <FarmanesiaDashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="animate-spin h-12 w-12 mx-auto border-4 border-red-600 border-t-transparent rounded-full"></div>
            <p className="mt-4 text-gray-700">Loading Activities...</p>
          </div>
        </div>
      </FarmanesiaDashboardLayout>
    );
  }

  return (
    <FarmanesiaDashboardLayout>
      <Head>
        <title>HR Activities | FARMANESIA-EVO</title>
      </Head>

      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <Card className="border-red-100 bg-white shadow-sm">
          <CardContent className="py-6">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0">
              <div>
                <div className="flex items-center">
                  <div className="mr-3 h-8 w-8 rounded-full bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center">
                    <FaClipboardList className="text-white text-sm" />
                  </div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-500 text-transparent bg-clip-text">
                    HR Activities
                  </h1>
                </div>
                <p className="text-gray-600 mt-1 ml-11">
                  Kelola aktivitas dan tugas departemen HR
                </p>
              </div>
              
              <div className="flex space-x-2">
                <Button className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600">
                  <FaPlus className="mr-2 h-4 w-4" />
                  New Activity
                </Button>
                <Button variant="outline" className="border-red-200 hover:bg-red-50">
                  <FaBell className="mr-2 h-4 w-4" />
                  Notifications
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Activity Stats */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <Card className="border-red-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-red-700">{activityStats.totalActivities}</div>
              <div className="text-sm text-gray-600">Total Activities</div>
            </CardContent>
          </Card>
          <Card className="border-yellow-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-yellow-700">{activityStats.pendingActivities}</div>
              <div className="text-sm text-gray-600">Pending</div>
            </CardContent>
          </Card>
          <Card className="border-blue-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-700">{activityStats.inProgressActivities}</div>
              <div className="text-sm text-gray-600">In Progress</div>
            </CardContent>
          </Card>
          <Card className="border-green-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-700">{activityStats.completedActivities}</div>
              <div className="text-sm text-gray-600">Completed</div>
            </CardContent>
          </Card>
          <Card className="border-red-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-red-700">{activityStats.highPriorityTasks}</div>
              <div className="text-sm text-gray-600">High Priority</div>
            </CardContent>
          </Card>
          <Card className="border-orange-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-700">{activityStats.overdueTasks}</div>
              <div className="text-sm text-gray-600">Overdue</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="activities" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-1 md:grid-cols-3 mb-6">
            <TabsTrigger value="activities" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Activities
            </TabsTrigger>
            <TabsTrigger value="tasks" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Tasks
            </TabsTrigger>
            <TabsTrigger value="calendar" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Calendar
            </TabsTrigger>
          </TabsList>

          {/* Activities Tab */}
          <TabsContent value="activities" className="space-y-6">
            <Card className="border-red-100 shadow-sm">
              <CardContent className="py-4">
                <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
                  <div className="flex-1">
                    <div className="relative">
                      <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Cari aktivitas..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 border-red-200 focus:border-red-400"
                      />
                    </div>
                  </div>
                  
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-full md:w-48 border-red-200">
                      <SelectValue placeholder="Semua Tipe" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Tipe</SelectItem>
                      <SelectItem value="recruitment">Recruitment</SelectItem>
                      <SelectItem value="training">Training</SelectItem>
                      <SelectItem value="performance">Performance</SelectItem>
                      <SelectItem value="disciplinary">Disciplinary</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full md:w-48 border-red-200">
                      <SelectValue placeholder="Semua Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card className="border-red-100 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center text-red-700">
                  <FaClipboardList className="mr-2" />
                  Recent Activities ({activities.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {activities.map((activity) => (
                    <div key={activity.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                        <div className="flex items-start space-x-4 flex-1">
                          <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center">
                            {getActivityIcon(activity.type)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <h3 className="font-semibold text-gray-900">{activity.title}</h3>
                              {getStatusBadge(activity.status)}
                              {getPriorityBadge(activity.priority)}
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{activity.description}</p>
                            <div className="text-xs text-gray-500 space-y-1">
                              <div className="flex items-center space-x-4">
                                <span className="flex items-center">
                                  <FaUser className="mr-1 h-3 w-3" />
                                  Assigned: {activity.assignedTo}
                                </span>
                                <span>Department: {activity.department}</span>
                              </div>
                              <div className="flex items-center space-x-4">
                                <span className="flex items-center">
                                  <FaCalendarAlt className="mr-1 h-3 w-3" />
                                  Due: {new Date(activity.dueDate).toLocaleDateString('id-ID')}
                                </span>
                                <span>Created: {new Date(activity.createdDate).toLocaleDateString('id-ID')}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline" className="border-blue-200 hover:bg-blue-50">
                            <FaEye className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tasks Tab */}
          <TabsContent value="tasks" className="space-y-6">
            <Card className="border-red-100 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center text-red-700">
                  <FaClipboardList className="mr-2" />
                  HR Tasks ({tasks.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {tasks.map((task) => (
                    <div key={task.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-gray-900">{task.title}</h3>
                        <div className="flex space-x-2">
                          {getPriorityBadge(task.priority)}
                          <Badge className={
                            task.status === 'done' ? 'bg-green-100 text-green-800' :
                            task.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                            task.status === 'review' ? 'bg-purple-100 text-purple-800' :
                            'bg-gray-100 text-gray-800'
                          }>
                            {task.status.replace('_', ' ').toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{task.description}</p>
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                        <span>Assignee: {task.assignee}</span>
                        <span>Due: {new Date(task.dueDate).toLocaleDateString('id-ID')}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-red-600 to-orange-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${task.progress}%` }}
                        ></div>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">{task.progress}% Complete</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Calendar Tab */}
          <TabsContent value="calendar" className="space-y-6">
            <Card className="border-red-100 shadow-sm">
              <CardContent className="p-8 text-center">
                <FaCalendarAlt className="h-16 w-16 mx-auto text-red-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">HR Calendar</h3>
                <p className="text-gray-600">Fitur kalender HR akan segera tersedia</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default HRActivities;
