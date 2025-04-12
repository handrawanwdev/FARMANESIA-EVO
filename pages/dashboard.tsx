import React from "react";
import type { NextPage } from "next";
import FarmanesiaDashboardLayout from "@/components/layouts/farmanesia-dashboard-layout";
import DashboardPage from "@/modules/dashboard/module-dashboard";

const Dashboard: NextPage = () => {
  return (
    <FarmanesiaDashboardLayout title="Dashboard">
      {/* Hero section with gradient background */}
      <div className="relative min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 h-64 w-64 bg-gradient-to-bl from-amber-500/20 to-orange-400/20 rounded-full blur-3xl -z-0"></div>
        <div className="absolute bottom-0 left-0 h-64 w-64 bg-gradient-to-tr from-orange-600/20 to-amber-500/20 rounded-full blur-3xl -z-0"></div>
        
        {/* Main content */}
        <div className="relative z-10 px-4 py-8 max-w-7xl mx-auto">
          <div className="mb-12">
            <h1 className="text-4xl font-bold text-orange-800 mb-4">Pharmacy Dashboard</h1>
            <p className="text-lg text-orange-600 max-w-2xl">
              Manage your pharmacy operations with our comprehensive dashboard
            </p>
          </div>
          
          <DashboardPage />
        </div>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default Dashboard;
