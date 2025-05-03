import React from 'react';
import { useSession } from 'next-auth/react';
import ModulePos from '../module-pos';
import ShiftValidator from './shift-validator';

/**
 * This wrapper component adds shift validation to the POS module
 * while maintaining compatibility with Next.js
 */
const POSWrapper = ({ children }: { children?: React.ReactNode }) => {
  // Use actual session data instead of hardcoded values
  const { data: session } = useSession();
  
  // Current user info from session
  const currentUser = {
    id: session?.user?.id || '3', // Fallback to default for development
    name: session?.user?.name || 'Budi Santoso', // Fallback to default
    role: session?.user?.role || 'CASHIER' // Fallback to default
  };

  return (
    <ShiftValidator
      userId={currentUser.id}
      userName={currentUser.name}
      role={currentUser.role}
    >
      {children || <ModulePos />}
    </ShiftValidator>
  );
};

export default POSWrapper;
