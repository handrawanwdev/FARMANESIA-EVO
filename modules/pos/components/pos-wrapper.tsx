import React from 'react';
import ModulePos from '../module-pos';
import ShiftValidator from './shift-validator';

/**
 * This wrapper component adds shift validation to the POS module
 * while maintaining compatibility with Next.js
 */
const POSWrapper = () => {
  // Current user info - in a real app, this would come from your auth context
  const currentUser = {
    id: '3', // Example user ID - replace with actual user ID from auth
    name: 'Budi Santoso', // Example user name - replace with actual user name
    role: 'Kasir' // Example user role - replace with actual user role
  };

  return (
    <ShiftValidator
      userId={currentUser.id}
      userName={currentUser.name}
      role={currentUser.role}
    >
      <ModulePos />
    </ShiftValidator>
  );
};

export default POSWrapper;
