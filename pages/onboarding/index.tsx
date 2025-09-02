import React, { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import { Loader2 } from 'lucide-react';

export default function OnboardingIndex() {
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === 'loading') return;

    // Check if user is authenticated
    if (!session) {
      router.push('/auth/login');
      return;
    }

    // Client-side only checks
    if (typeof window === 'undefined') return;

    // Check onboarding completion status
    const onboardingCompleted = localStorage.getItem('onboardingCompleted');
    if (onboardingCompleted === 'true') {
      router.push('/dashboard');
      return;
    }

    // Check current onboarding step
    const registrationData = sessionStorage.getItem('registrationData');
    const otpVerified = localStorage.getItem('otpVerified');
    const businessRegistered = localStorage.getItem('businessRegistered');
    const tourCompleted = localStorage.getItem('tourCompleted');

    if (!registrationData) {
      // Start with free trial registration
      router.push('/');
    } else if (!otpVerified) {
      // Continue with OTP verification
      router.push('/onboarding/verify-otp');
    } else if (!businessRegistered) {
      // Continue with business registration
      router.push('/onboarding/business-registration');
    } else if (!tourCompleted) {
      // Continue with quick tour
      router.push('/onboarding/quick-tour');
    } else {
      // Go to knowledge center
      router.push('/onboarding/knowledge-center');
    }
  }, [session, status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-orange-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading onboarding...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500 mx-auto mb-4" />
        <p className="text-gray-600">Redirecting...</p>
      </div>
    </div>
  );
}
