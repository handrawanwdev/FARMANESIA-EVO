import { useState } from 'react';
import { UserWithRole } from '../types';

export const useAuth = () => {
  const [user, setUser] = useState<UserWithRole | null>(null);

  const login = async (credentials: { username: string; password: string }) => {
    // TODO: Implement login logic
    const mockUser: UserWithRole = {
      id: '1',
      username: credentials.username,
      name: 'Test User',
      role: 'PHARMACIST'
    };
    setUser(mockUser);
    return mockUser;
  };

  const logout = () => {
    setUser(null);
  };

  return { user, login, logout };
};
