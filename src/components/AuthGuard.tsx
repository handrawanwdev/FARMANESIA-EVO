import { useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { UserWithRole } from '../types';

export const AuthGuard = ({ children, requiredRole }: { 
  children: React.ReactNode,
  requiredRole?: UserWithRole['role'] 
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else if (requiredRole && user.role !== requiredRole) {
      navigate('/unauthorized');
    }
  }, [user, requiredRole, navigate]);

  if (!user || (requiredRole && user.role !== requiredRole)) {
    return <div>Loading...</div>;
  }

  return <>{children}</>;
};
