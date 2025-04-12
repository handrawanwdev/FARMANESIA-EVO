import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Define subscription plan limits
export interface SubscriptionPlanLimits {
  maxBranches: number;
  maxUsers: number;
  maxStorage: number; // in GB
  name: string;
  id: string;
}

// Subscription plans data with limits
export const SUBSCRIPTION_PLANS: Record<string, SubscriptionPlanLimits> = {
  basic: {
    id: 'basic',
    name: 'Basic',
    maxBranches: 1, // Only 1 branch for basic plan
    maxUsers: 5,
    maxStorage: 5,
  },
  premium: {
    id: 'premium',
    name: 'Premium',
    maxBranches: 5, // Up to 5 branches
    maxUsers: 20,
    maxStorage: 10,
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    maxBranches: Infinity, // Unlimited branches
    maxUsers: Infinity,
    maxStorage: 100,
  }
};

// Current subscription state
interface SubscriptionState {
  currentPlan: string;
  currentUsage: {
    branches: number;
    users: number;
    storage: number;
    // other usage metrics
  };
  isExceedingLimit: (resourceType: 'branches' | 'users' | 'storage') => boolean;
  willExceedLimit: (resourceType: 'branches' | 'users' | 'storage', additionalAmount?: number) => boolean;
  getLimitForResource: (resourceType: 'branches' | 'users' | 'storage') => number;
  getPlanName: () => string;
}

// Create context with default values
const SubscriptionContext = createContext<SubscriptionState | undefined>(undefined);

// Provider component
export const SubscriptionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Default to premium plan for now (can be fetched from API in a real app)
  const [currentPlan, setCurrentPlan] = useState('premium');
  
  // Current usage (would normally be fetched from backend)
  const [currentUsage, setCurrentUsage] = useState({
    branches: 3, // Currently using 3 branches
    users: 12,
    storage: 5.2,
  });
  
  // Get plan limits based on current subscription
  const getPlanLimits = () => SUBSCRIPTION_PLANS[currentPlan] || SUBSCRIPTION_PLANS.basic;
  
  // Check if current usage is exceeding plan limits
  const isExceedingLimit = (resourceType: 'branches' | 'users' | 'storage'): boolean => {
    const limits = getPlanLimits();
    
    // Type-safe way to check if exceeding limit
    if (resourceType === 'branches') {
      return currentUsage[resourceType] > limits.maxBranches;
    } else if (resourceType === 'users') {
      return currentUsage[resourceType] > limits.maxUsers;
    } else { // storage
      return currentUsage[resourceType] > limits.maxStorage;
    }
  };
  
  // Check if adding resources would exceed limits
  const willExceedLimit = (
    resourceType: 'branches' | 'users' | 'storage',
    additionalAmount: number = 1
  ): boolean => {
    const limits = getPlanLimits();
    let maxValue: number;
    
    // Type-safe way to access the corresponding limit property
    if (resourceType === 'branches') {
      maxValue = limits.maxBranches;
    } else if (resourceType === 'users') {
      maxValue = limits.maxUsers;
    } else { // storage
      maxValue = limits.maxStorage;
    }
    
    return (currentUsage[resourceType] + additionalAmount) > maxValue;
  };
  
  // Get the limit for a specific resource
  const getLimitForResource = (resourceType: 'branches' | 'users' | 'storage'): number => {
    const limits = getPlanLimits();
    
    // Type-safe way to get the limit
    if (resourceType === 'branches') {
      return limits.maxBranches;
    } else if (resourceType === 'users') {
      return limits.maxUsers;
    } else { // storage
      return limits.maxStorage;
    }
  };
  
  // Get current plan name
  const getPlanName = (): string => {
    return getPlanLimits().name;
  };
  
  // In a real app, you would fetch the current subscription data from an API here
  useEffect(() => {
    // Simulate API fetch
    // This would be replaced with actual API call
    const fetchSubscription = async () => {
      // Mocking data that would come from API
      // setCurrentPlan('premium');
      // setCurrentUsage({
      //   branches: 3,
      //   users: 12,
      //   storage: 5.2,
      // });
    };
    
    fetchSubscription();
  }, []);
  
  const value: SubscriptionState = {
    currentPlan,
    currentUsage,
    isExceedingLimit,
    willExceedLimit,
    getLimitForResource,
    getPlanName,
  };
  
  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
};

// Custom hook for using subscription context
export const useSubscription = (): SubscriptionState => {
  const context = useContext(SubscriptionContext);
  if (context === undefined) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
};
