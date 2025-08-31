import React from 'react';
import Head from 'next/head';
import Layout from '@/components/shared/layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Building, Settings, Activity } from 'lucide-react';

export default function AdminDashboard() {
  const stats = [
    {
      title: 'Total Users',
      value: '156',
      description: 'Active system users',
      icon: Users,
      color: 'text-blue-600'
    },
    {
      title: 'Locations',
      value: '8',
      description: 'Pharmacy & clinic locations',
      icon: Building,
      color: 'text-green-600'
    },
    {
      title: 'System Health',
      value: '98.5%',
      description: 'Uptime this month',
      icon: Activity,
      color: 'text-orange-600'
    },
    {
      title: 'Configurations',
      value: '24',
      description: 'Active system configs',
      icon: Settings,
      color: 'text-purple-600'
    }
  ];

  return (
    <>
      <Head>
        <title>Admin Dashboard | FARMANESIA-EVO</title>
      </Head>

      <Layout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600 mt-1">Kelola sistem dan pengguna FARMANESIA-EVO</p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => {
              const IconComponent = stat.icon;
              return (
                <Card key={index} className="border-red-100">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      {stat.title}
                    </CardTitle>
                    <IconComponent className={`h-4 w-4 ${stat.color}`} />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                    <p className="text-xs text-gray-500 mt-1">
                      {stat.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-red-100">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">User Management</CardTitle>
                <CardDescription>Kelola pengguna dan hak akses sistem</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium">Active Users</span>
                  <span className="text-sm text-gray-600">156 users</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium">Pending Approvals</span>
                  <span className="text-sm text-red-600">3 pending</span>
                </div>
                <button className="w-full bg-gradient-to-r from-red-600 to-orange-500 text-white py-2 px-4 rounded-lg hover:from-red-700 hover:to-orange-600 transition-colors">
                  Manage Users
                </button>
              </CardContent>
            </Card>

            <Card className="border-red-100">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">System Settings</CardTitle>
                <CardDescription>Konfigurasi sistem dan integrasi</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium">Database Status</span>
                  <span className="text-sm text-green-600">Connected</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium">API Health</span>
                  <span className="text-sm text-green-600">All services up</span>
                </div>
                <button className="w-full bg-gradient-to-r from-red-600 to-orange-500 text-white py-2 px-4 rounded-lg hover:from-red-700 hover:to-orange-600 transition-colors">
                  System Settings
                </button>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card className="border-red-100">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Recent System Activity</CardTitle>
              <CardDescription>Aktivitas terbaru dalam sistem</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium">User login: apoteker@farmanesia.com</p>
                    <p className="text-xs text-gray-500">2 minutes ago</p>
                  </div>
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Success</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium">Inventory sync completed</p>
                    <p className="text-xs text-gray-500">5 minutes ago</p>
                  </div>
                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Info</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium">Database backup completed</p>
                    <p className="text-xs text-gray-500">1 hour ago</p>
                  </div>
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Success</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </Layout>
    </>
  );
}
