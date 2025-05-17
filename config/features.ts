// Feature flags for enabling/disabling optional features
export const features = {
  // Core features (always enabled)
  pos: true,
  inventory: true,
  schedule: true,
  customers: true,
  purchasing: true,
  
  // Optional features (can be toggled)
  clinic: {
    enabled: false,
    name: 'Clinic Management',
    description: 'Comprehensive clinic management system',
  },
  pharmacy: {
    enabled: false,
    name: 'Pharmacy Installation',
    description: 'Advanced pharmacy installation features',
  },
} as const;

export type FeatureName = keyof typeof features;

export function isFeatureEnabled(feature: FeatureName): boolean {
  const featureConfig = features[feature];
  return typeof featureConfig === 'boolean' 
    ? featureConfig 
    : featureConfig?.enabled ?? false;
}

// Helper functions for specific features
export const isClinicEnabled = () => isFeatureEnabled('clinic');
export const isPharmacyEnabled = () => isFeatureEnabled('pharmacy');
