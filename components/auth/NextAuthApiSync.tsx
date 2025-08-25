import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { ApiService } from '@/services/api-service';
import { toast } from 'react-hot-toast';

/**
 * Component that synchronizes NextAuth session with our ApiService
 * This ensures the ApiService always has the correct auth token from NextAuth
 */
export function NextAuthApiSync() {
  const { data: session, status } = useSession();
  
  useEffect(() => {
    const apiService = ApiService.getInstance();
    
    if (status === 'loading') {
      // Session is loading, do nothing yet
      return;
    }
    
    if (session?.user) {
      console.log('NextAuth session available:', { user: session.user });
      
      // Get the session token from multiple possible sources
      // First try the JWT in the session directly
      let sessionToken = null;
      
      // 1. Try to get from session object if available
      if ((session as any).accessToken) {
        sessionToken = (session as any).accessToken;
        console.log('Using accessToken from session object');
      }
      
      // 2. Try to get from cookies (local dev environment or when using cookie session strategy)
      if (!sessionToken) {
        // Try both possible cookie names that NextAuth might use
        sessionToken = document.cookie
          .split('; ')
          .find(row => row.startsWith('next-auth.session-token=') || row.startsWith('__Secure-next-auth.session-token='))
          ?.split('=')[1];
          
        if (sessionToken) {
          console.log('Using session token from cookies');
        }
      }
      
      // 3. If we have an authToken in the user object (custom implementation)
      if (!sessionToken && (session.user as any).authToken) {
        sessionToken = (session.user as any).authToken;
        console.log('Using authToken from user object');
      }
      
      // If we found a session token, set it in the ApiService
      if (sessionToken) {
        console.log('Setting API token from NextAuth session');
        apiService.setToken(sessionToken);
        // Show a toast notification for debugging
        toast.success('Authentication token synchronized', { 
          id: 'auth-sync',
          duration: 2000
        });
      } else {
        console.warn('No NextAuth session token found in session or cookies');
        toast.error('Failed to sync authentication token', {
          id: 'auth-sync-error',
          duration: 3000
        });
      }
    } else {
      // No session, clear the token in ApiService
      console.log('Clearing API token as no NextAuth session exists');
      apiService.clearToken();
    }
  }, [session, status]);
  
  // This component doesn't render anything
  return null;
}

export default NextAuthApiSync;
