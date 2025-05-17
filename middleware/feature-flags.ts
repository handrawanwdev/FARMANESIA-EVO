import { NextApiRequest, NextApiResponse } from 'next';
import { isClinicEnabled, isPharmacyEnabled } from '@/config/features';
import { ApiResponse } from '@/types/api';

type FeatureGuardOptions = {
  feature: 'clinic' | 'pharmacy';
  redirectTo?: string;
};

export function withFeatureGuard(
  handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void>,
  options: FeatureGuardOptions
) {
  return async (req: NextApiRequest, res: NextApiResponse<ApiResponse<any>>) => {
    const { feature, redirectTo } = options;
    let isEnabled = false;

    // Check if the requested feature is enabled
    switch (feature) {
      case 'clinic':
        isEnabled = isClinicEnabled();
        break;
      case 'pharmacy':
        isEnabled = isPharmacyEnabled();
        break;
    }

    // If feature is not enabled, return 404 or redirect
    if (!isEnabled) {
      if (redirectTo) {
        return res.redirect(redirectTo);
      }
      return res.status(404).json({
        success: false,
        error: 'Feature not available',
        message: `The ${feature} feature is not enabled on this instance.`,
      });
    }

    // Feature is enabled, proceed with the handler
    return handler(req, res);
  };
}

// Helper functions for specific features
export const withClinic = (handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void>) =>
  withFeatureGuard(handler, { feature: 'clinic' });

export const withPharmacy = (handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void>) =>
  withFeatureGuard(handler, { feature: 'pharmacy' });
