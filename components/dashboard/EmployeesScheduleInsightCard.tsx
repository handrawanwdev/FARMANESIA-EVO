import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { FaUsers, FaCalendarAlt, FaUserCheck, FaUserTimes, FaMedal } from 'react-icons/fa';
import { Badge } from '@/components/ui/badge';

interface EmployeesScheduleInsightCardProps {
  employeesData: {
    totalEmployees: number;
    attendance: {
      present: number;
      absent: number;
      leave: number;
      percentage: number;
    };
    departmentDistribution: {
      department: string;
      count: number;
      percentage: number;
    }[];
    topPerformers: {
      employeeId: string;
      name: string;
      department: string;
      performance: number;
    }[];
  };
  scheduleData: {
    todayAppointments: number;
    upcomingAppointments: number;
    completedAppointments: number;
    cancellationRate: number;
    appointmentsByDay: {
      day: string;
      count: number;
    }[];
  };
  isLoading: boolean;
}

export const EmployeesScheduleInsightCard: React.FC<EmployeesScheduleInsightCardProps> = ({ 
  employeesData, 
  scheduleData, 
  isLoading 
}) => {
  // Colors for pie chart
  const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#d97706', '#84cc16', '#6366f1'];

  // Custom render for performance bars
  const renderPerformanceBar = (performance: number) => {
    let color = 'bg-green-500';
    if (performance < 70) color = 'bg-red-500';
    else if (performance < 85) color = 'bg-amber-500';
    
    return (
      <div className="w-full bg-gray-200 h-2 rounded-full">
        <div 
          className={`h-full rounded-full ${color}`}
          style={{ width: `${performance}%` }}
        ></div>
      </div>
    );
  };

  return (
    <Card className="border-red-100 shadow-sm">
      <CardHeader className="pb-2 border-b border-red-100/30">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-xl font-bold flex items-center">
              <FaUsers className="mr-2 text-red-600" />
              SDM & Jadwal
            </CardTitle>
            <CardDescription>Analisis karyawan dan jadwal apotek</CardDescription>
          </div>
          <div className="flex items-center space-x-1">
            <Badge className="bg-gradient-to-r from-red-600 to-orange-500">
              <FaCalendarAlt className="mr-1" />
              {scheduleData.todayAppointments} Jadwal Hari Ini
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        {isLoading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-20 bg-gray-200 rounded mb-4"></div>
            <div className="h-64 bg-gray-100 rounded"></div>
          </div>
        ) : (!employeesData || !scheduleData) ? (
          <div className="text-center py-8 px-4">
            <div className="text-xl font-medium text-gray-700 mb-2">Data karyawan & jadwal belum tersedia</div>
            <p className="text-gray-600 mb-4">Belum ada data karyawan atau jadwal yang tersedia untuk ditampilkan.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gradient-to-br from-red-50 to-orange-50 p-4 rounded-lg">
                <div className="text-gray-600 text-sm mb-1">Total Karyawan</div>
                <div className="text-red-700 font-bold text-xl">{employeesData.totalEmployees}</div>
                <div className="text-sm text-gray-500">Aktif</div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-orange-50 p-4 rounded-lg">
                <div className="text-gray-600 text-sm mb-1">Kehadiran</div>
                <div className="text-red-700 font-bold text-xl">{employeesData.attendance.percentage}%</div>
                <div className="text-sm text-gray-500">{employeesData.attendance.present} hadir</div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-orange-50 p-4 rounded-lg">
                <div className="text-gray-600 text-sm mb-1">Jadwal Hari Ini</div>
                <div className="text-red-700 font-bold text-xl">{scheduleData.todayAppointments}</div>
                <div className="text-sm text-gray-500">{scheduleData.completedAppointments} selesai</div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-orange-50 p-4 rounded-lg">
                <div className="text-gray-600 text-sm mb-1">Jadwal Mendatang</div>
                <div className="text-red-700 font-bold text-xl">{scheduleData.upcomingAppointments}</div>
                <div className="text-sm text-gray-500">{scheduleData.cancellationRate}% pembatalan</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <div className="text-gray-700 mb-2 font-medium">Distribusi Departemen</div>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={employeesData.departmentDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        fill="#8884d8"
                        paddingAngle={2}
                        dataKey="count"
                        nameKey="department"
                        label={({ department, percentage }) => `${department}: ${percentage}%`}
                        labelLine={false}
                      >
                        {employeesData.departmentDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Legend layout="vertical" verticalAlign="middle" align="right" />
                      <Tooltip 
                        formatter={(value: number, name: string, props: any) => {
                          const percentage = props.payload.percentage;
                          return [`${value} karyawan (${percentage}%)`, name];
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              
              <div>
                <div className="text-gray-700 mb-2 font-medium">Jadwal per Hari</div>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={scheduleData.appointmentsByDay}
                      margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                      <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip 
                        formatter={(value: number) => [`${value} jadwal`, "Jumlah"]}
                        labelFormatter={(label) => `Hari: ${label}`}
                      />
                      <Bar 
                        dataKey="count" 
                        name="Jadwal" 
                        fill="#ef4444"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="text-gray-700 mb-2 font-medium flex items-center">
                  <FaMedal className="mr-1 text-amber-500" />
                  Karyawan dengan Performa Terbaik
                </div>
                <div className="space-y-3">
                  {employeesData.topPerformers.map((employee) => (
                    <div 
                      key={employee.employeeId}
                      className="p-3 border border-red-100 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      <div className="flex justify-between items-center mb-2">
                        <div className="font-medium">{employee.name}</div>
                        <div className="text-gray-500 text-sm">{employee.department}</div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-full">
                          {renderPerformanceBar(employee.performance)}
                        </div>
                        <div className="text-sm font-medium">{employee.performance}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <div className="text-gray-700 mb-2 font-medium flex items-center">
                  <FaUserCheck className="mr-1 text-green-500" />
                  Status Kehadiran Hari Ini
                </div>
                <div className="p-4 border border-red-100 rounded-lg bg-gradient-to-br from-red-50 to-orange-50">
                  <div className="grid grid-cols-3 gap-4 text-center mb-4">
                    <div>
                      <div className="text-2xl font-bold text-green-600">{employeesData.attendance.present}</div>
                      <div className="text-sm text-gray-600">Hadir</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-red-600">{employeesData.attendance.absent}</div>
                      <div className="text-sm text-gray-600">Tidak Hadir</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-amber-600">{employeesData.attendance.leave}</div>
                      <div className="text-sm text-gray-600">Cuti</div>
                    </div>
                  </div>
                  
                  <div className="w-full bg-white h-3 rounded-full overflow-hidden">
                    <div className="flex h-full">
                      <div 
                        className="bg-green-500 h-full" 
                        style={{ width: `${(employeesData.attendance.present / employeesData.totalEmployees) * 100}%` }}
                      ></div>
                      <div 
                        className="bg-amber-500 h-full" 
                        style={{ width: `${(employeesData.attendance.leave / employeesData.totalEmployees) * 100}%` }}
                      ></div>
                      <div 
                        className="bg-red-500 h-full" 
                        style={{ width: `${(employeesData.attendance.absent / employeesData.totalEmployees) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="mt-4 text-center text-sm text-gray-600">
                    Total Karyawan: {employeesData.totalEmployees} | Persentase Kehadiran: {employeesData.attendance.percentage}%
                  </div>
                </div>
                
                <div className="mt-4 p-4 border border-red-100 rounded-lg">
                  <div className="text-gray-700 mb-2 font-medium flex items-center">
                    <FaCalendarAlt className="mr-1 text-red-600" />
                    Status Jadwal Hari Ini
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="text-center px-3 py-2 bg-red-50 rounded-lg">
                      <div className="text-xl font-bold text-red-600">{scheduleData.todayAppointments}</div>
                      <div className="text-xs text-gray-600">Total</div>
                    </div>
                    <div className="text-center px-3 py-2 bg-green-50 rounded-lg">
                      <div className="text-xl font-bold text-green-600">{scheduleData.completedAppointments}</div>
                      <div className="text-xs text-gray-600">Selesai</div>
                    </div>
                    <div className="text-center px-3 py-2 bg-amber-50 rounded-lg">
                      <div className="text-xl font-bold text-amber-600">
                        {scheduleData.todayAppointments - scheduleData.completedAppointments}
                      </div>
                      <div className="text-xs text-gray-600">Pending</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default EmployeesScheduleInsightCard;
