import { Op, Model } from 'sequelize';
import { isFeatureEnabled } from '@/config/features';
import logger from '@/server/monitoring/logger';
import { ApiError } from '@/lib/errors';

// Import models with proper typing
import SubscriptionPackage from '@/server/sequelize/models/subscription-package';
import SubscriptionFeature from '@/server/sequelize/models/subscription-feature';
import Tenant from '@/server/sequelize/models/tenant';

// Define model types
type SubscriptionModel = typeof SubscriptionPackage & {
  features?: SubscriptionFeature[];
};

type TenantModel = typeof Tenant & {
  subscription?: SubscriptionModel;
};

export class ClinicSubscriptionService {
  private static instance: ClinicSubscriptionService;
  private featuresCache: Map<string, boolean> = new Map();
  private cacheExpiry = 5 * 60 * 1000; // 5 minutes cache
  private lastCacheUpdate = 0;

  private constructor() {}

  public static getInstance(): ClinicSubscriptionService {
    if (!ClinicSubscriptionService.instance) {
      ClinicSubscriptionService.instance = new ClinicSubscriptionService();
    }
    return ClinicSubscriptionService.instance;
  }

  public async hasClinicAccess(tenantId: string): Promise<boolean> {
    try {
      // Check if clinic feature is enabled in config
      if (!isFeatureEnabled('clinic')) {
        return false;
      }

      // Check cache first
      const cacheKey = `clinic_access_${tenantId}`;
      const now = Date.now();
      
      // Invalidate cache if expired
      if (now - this.lastCacheUpdate > this.cacheExpiry) {
        this.featuresCache.clear();
        this.lastCacheUpdate = now;
      } else if (this.featuresCache.has(cacheKey)) {
        return this.featuresCache.get(cacheKey) as boolean;
      }

      // Check subscription in database
      const hasAccess = await this.checkSubscriptionAccess(tenantId);
      
      // Update cache
      this.featuresCache.set(cacheKey, hasAccess);
      
      return hasAccess;
    } catch (error) {
      logger.error('Error checking clinic subscription access:', error);
      return false;
    }
  }

  private async checkSubscriptionAccess(tenantId: string): Promise<boolean> {
    try {
      const tenant = await Tenant.findOne({
        where: { id: tenantId },
        include: [
          {
            model: SubscriptionPackage,
            as: 'subscription',
            include: [
              {
                model: SubscriptionFeature,
                as: 'features',
                where: {
                  name: 'clinic_billing',
                  isActive: true,
                },
                required: true,
              },
            ],
          },
        ],
      }) as unknown as TenantModel;

      return !!tenant?.subscription;
    } catch (error) {
      logger.error('Error checking subscription access:', error);
      return false;
    }
  }

  public async getClinicFeatures(tenantId: string): Promise<{
    hasBilling: boolean;
    hasPatientManagement: boolean;
    hasAppointments: boolean;
  }> {
    const hasAccess = await this.hasClinicAccess(tenantId);
    
    if (!hasAccess) {
      return {
        hasBilling: false,
        hasPatientManagement: false,
        hasAppointments: false,
      };
    }

    try {
      const tenant = await Tenant.findOne({
      where: { id: tenantId },
      include: [
        {
          model: SubscriptionPackage,
          as: 'subscription',
          include: [
            {
              model: SubscriptionFeature,
              as: 'features',
              where: {
                name: {
                  [Op.in]: [
                    'clinic_billing',
                    'clinic_patient_management',
                    'clinic_appointments',
                  ],
                },
                isActive: true,
              },
              required: false,
            },
          ],
        },
      ],
    }) as unknown as TenantModel;

    if (!tenant?.subscription) {
      throw new ApiError('No active subscription found', 403);
    }

    const features = tenant.subscription.features || [];

      const featureNames = new Set(features.map((f: SubscriptionFeature) => f.name));

      return {
        hasBilling: featureNames.has('clinic_billing'),
        hasPatientManagement: featureNames.has('clinic_patient_management'),
        hasAppointments: featureNames.has('clinic_appointments'),
      };
    } catch (error) {
      logger.error('Error getting clinic features:', error);
      return {
        hasBilling: false,
        hasPatientManagement: false,
        hasAppointments: false,
      };
    }
  }
}

export const clinicSubscriptionService = ClinicSubscriptionService.getInstance();
