import { useState, useEffect, useCallback } from 'react';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  completedAt?: string;
  points: number;
  badge?: string;
}

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  earned: boolean;
  earnedAt?: string;
  criteria: string;
}

interface OnboardingProgress {
  userId: string;
  steps: OnboardingStep[];
  badges: Badge[];
  totalPoints: number;
  completionPercentage: number;
  completedAt?: string;
}

export function useOnboardingProgress() {
  const [progress, setProgress] = useState<OnboardingProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newBadges, setNewBadges] = useState<Badge[]>([]);

  // Load progress from API
  const loadProgress = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/onboarding/progress');
      const result = await response.json();

      if (result.success) {
        setProgress(result.data);
        setError(null);
      } else {
        setError(result.error || 'Failed to load progress');
      }
    } catch (err) {
      console.error('Error loading onboarding progress:', err);
      setError('Failed to load progress');
    } finally {
      setLoading(false);
    }
  }, []);

  // Complete a step
  const completeStep = useCallback(async (stepId: string) => {
    try {
      const response = await fetch('/api/onboarding/progress', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ stepId }),
      });

      const result = await response.json();

      if (result.success) {
        setProgress(result.data);
        
        // Show new badge notifications
        if (result.newBadges && result.newBadges.length > 0) {
          setNewBadges(result.newBadges);
        }
        
        return { success: true, newBadges: result.newBadges || [] };
      } else {
        setError(result.error || 'Failed to complete step');
        return { success: false, error: result.error };
      }
    } catch (err) {
      console.error('Error completing step:', err);
      setError('Failed to complete step');
      return { success: false, error: 'Failed to complete step' };
    }
  }, []);

  // Update progress (bulk update)
  const updateProgress = useCallback(async (steps: OnboardingStep[], badges: Badge[]) => {
    try {
      const response = await fetch('/api/onboarding/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ steps, badges }),
      });

      const result = await response.json();

      if (result.success) {
        setProgress(result.data);
        return { success: true };
      } else {
        setError(result.error || 'Failed to update progress');
        return { success: false, error: result.error };
      }
    } catch (err) {
      console.error('Error updating progress:', err);
      setError('Failed to update progress');
      return { success: false, error: 'Failed to update progress' };
    }
  }, []);

  // Check if step is completed
  const isStepCompleted = useCallback((stepId: string) => {
    if (!progress) return false;
    return progress.steps.some(step => step.id === stepId && step.completed);
  }, [progress]);

  // Get current step
  const getCurrentStep = useCallback(() => {
    if (!progress) return null;
    return progress.steps.find(step => !step.completed) || null;
  }, [progress]);

  // Get earned badges
  const getEarnedBadges = useCallback(() => {
    if (!progress) return [];
    return progress.badges.filter(badge => badge.earned);
  }, [progress]);

  // Clear new badge notifications
  const clearNewBadges = useCallback(() => {
    setNewBadges([]);
  }, []);

  // Initialize progress on mount
  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  return {
    progress,
    loading,
    error,
    newBadges,
    completeStep,
    updateProgress,
    isStepCompleted,
    getCurrentStep,
    getEarnedBadges,
    clearNewBadges,
    reload: loadProgress
  };
}
