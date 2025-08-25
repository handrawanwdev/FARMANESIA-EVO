import React from 'react';
import { NextPageWithLayout } from '../_app';
import AdminLayout from '../../components/layouts/AdminLayout';
import ServiceTestCoverageDashboard from '../../components/admin/ServiceTestCoverageDashboard';

const TestCoveragePage: NextPageWithLayout = () => {
  return (
    <div className="container mx-auto py-8">
      <ServiceTestCoverageDashboard />
    </div>
  );
};

TestCoveragePage.getLayout = function getLayout(page) {
  return (
    <AdminLayout 
      title="Service Test Coverage" 
      description="Monitor test coverage and quality metrics for standardized services"
    >
      {page}
    </AdminLayout>
  );
};

export default TestCoveragePage;
