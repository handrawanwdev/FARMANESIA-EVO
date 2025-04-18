import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './useAuth';

interface BranchInfo {
  name: string;
  type: string;
  address: string;
}

export function useBranchInfo(branchId?: string) {
  const { user } = useAuth();
  const [branchInfo, setBranchInfo] = useState<BranchInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBranchInfo = async () => {
      if (!user) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        // Use either the provided branchId or the user's branchId from context
        const targetBranchId = branchId || user.branchId;
        
        const response = await axios.get('/api/branch/info', {
          params: { branchId: targetBranchId }
        });
        
        if (response.data && response.data.success) {
          setBranchInfo(response.data.branchInfo);
        } else {
          // If the API doesn't return success, use a default branch name
          setBranchInfo({
            name: 'FARMAX',
            type: 'Apotek & Retail Farmasi',
            address: 'Lokasi belum diatur'
          });
        }
      } catch (err) {
        console.error('Error fetching branch info:', err);
        setError('Failed to load branch information');
        // Set default values on error
        setBranchInfo({
          name: 'FARMAX',
          type: 'Apotek & Retail Farmasi',
          address: 'Lokasi belum diatur'
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchBranchInfo();
  }, [user, branchId]);

  return { branchInfo, isLoading, error };
}

export default useBranchInfo;
