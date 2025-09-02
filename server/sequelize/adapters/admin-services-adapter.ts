import db from '@/models';
import { QueryTypes } from 'sequelize';

// Mock data untuk layanan
const mockServices = [
  {
    id: 'serv_consultation_general',
    name: 'Konsultasi Dokter Umum',
    description: 'Konsultasi dengan dokter umum untuk keluhan kesehatan umum',
    category: 'Konsultasi',
    price: 50000,
    duration: 15,
    isActive: true,
    requiredRole: 'DOCTOR',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_consultation_specialist',
    name: 'Konsultasi Dokter Spesialis',
    description: 'Konsultasi dengan dokter spesialis',
    category: 'Konsultasi',
    price: 150000,
    duration: 30,
    isActive: true,
    requiredRole: 'DOCTOR',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_medical_checkup_basic',
    name: 'Medical Check Up Dasar',
    description: 'Pemeriksaan kesehatan dasar termasuk tekanan darah, gula darah, dan kolesterol',
    category: 'Pemeriksaan',
    price: 200000,
    duration: 60,
    isActive: true,
    requiredRole: 'NURSE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_injection',
    name: 'Suntik / Injeksi',
    description: 'Layanan suntik obat sesuai resep dokter',
    category: 'Tindakan',
    price: 25000,
    duration: 10,
    isActive: true,
    requiredRole: 'NURSE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_wound_care_simple',
    name: 'Perawatan Luka Ringan',
    description: 'Perawatan dan pembersihan luka ringan',
    category: 'Tindakan',
    price: 50000,
    duration: 20,
    isActive: true,
    requiredRole: 'NURSE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_wound_care_complex',
    name: 'Perawatan Luka Kompleks',
    description: 'Perawatan luka yang membutuhkan penanganan khusus',
    category: 'Tindakan',
    price: 100000,
    duration: 30,
    isActive: true,
    requiredRole: 'DOCTOR',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_lab_blood',
    name: 'Tes Darah Lengkap',
    description: 'Pemeriksaan darah lengkap termasuk hemoglobin, sel darah, dan fungsi organ',
    category: 'Laboratorium',
    price: 150000,
    duration: 15,
    isActive: true,
    requiredRole: 'LAB_TECHNICIAN',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_lab_urine',
    name: 'Tes Urin Lengkap',
    description: 'Pemeriksaan urin lengkap',
    category: 'Laboratorium',
    price: 75000,
    duration: 10,
    isActive: true,
    requiredRole: 'LAB_TECHNICIAN',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_delivery',
    name: 'Pengantaran Obat',
    description: 'Layanan pengantaran obat ke alamat pasien',
    category: 'Lainnya',
    price: 15000,
    duration: 0,
    isActive: true,
    requiredRole: 'PHARMACY',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_doctor_fee',
    name: 'Jasa Dokter',
    description: 'Jasa dokter untuk resep dan pengobatan',
    category: 'Administrasi',
    price: 50000,
    duration: 0,
    isActive: true,
    requiredRole: 'DOCTOR',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_admin',
    name: 'Biaya Administrasi',
    description: 'Biaya administrasi untuk pelayanan klinik',
    category: 'Administrasi',
    price: 10000,
    duration: 0,
    isActive: true,
    requiredRole: 'CASHIER',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_telemedicine',
    name: 'Telemedicine',
    description: 'Konsultasi dokter jarak jauh via video call',
    category: 'Konsultasi',
    price: 75000,
    duration: 15,
    isActive: false,
    requiredRole: 'DOCTOR',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

interface ServiceFilters {
  category?: string;
  isActive?: boolean;
  requiredRole?: string;
}

export class AdminServicesAdapter {
  private static instance: AdminServicesAdapter;

  public static getInstance(): AdminServicesAdapter {
    if (!AdminServicesAdapter.instance) {
      AdminServicesAdapter.instance = new AdminServicesAdapter();
    }
    return AdminServicesAdapter.instance;
  }

  /**
   * Get all services with optional filtering
   */
  async getServices(filters: ServiceFilters = {}, tenantId?: string): Promise<any> {
    try {
      console.log('[admin-services] Fetching services', { tenantId, filters });

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Database operation timeout')), 10000);
      });

      // Try to get services from database using raw SQL
      const queryPromise = db.sequelize.query(`
        SELECT 
          id, name, description, category, price, duration, 
          "isActive", "requiredRole", "createdAt", "updatedAt"
        FROM services 
        WHERE 1=1
        ${filters.category ? `AND category = :category` : ''}
        ${filters.isActive !== undefined ? `AND "isActive" = :isActive` : ''}
        ${filters.requiredRole ? `AND "requiredRole" = :requiredRole` : ''}
        ORDER BY category ASC, name ASC
      `, {
        type: QueryTypes.SELECT,
        replacements: {
          category: filters.category,
          isActive: filters.isActive,
          requiredRole: filters.requiredRole
        }
      });

      const services = await Promise.race([queryPromise, timeoutPromise]);

      console.log('[admin-services] Services fetched successfully', { count: (services as any[]).length });
      return { data: services, isFromMock: false };

    } catch (error: any) {
      console.error('[admin-services] Error fetching services', { error: error.message });
      
      // Fallback to mock data with filtering
      console.log('[admin-services] Using mock services as fallback');
      let filteredServices = mockServices;
      
      if (filters.category) {
        filteredServices = filteredServices.filter(s => s.category === filters.category);
      }
      if (filters.isActive !== undefined) {
        filteredServices = filteredServices.filter(s => s.isActive === filters.isActive);
      }
      if (filters.requiredRole) {
        filteredServices = filteredServices.filter(s => s.requiredRole === filters.requiredRole);
      }
      
      return { data: filteredServices, isFromMock: true };
    }
  }

  /**
   * Get service by ID
   */
  async getServiceById(id: string, tenantId?: string): Promise<any> {
    try {
      console.log('[admin-services] Fetching service by ID', { id, tenantId });

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Database operation timeout')), 10000);
      });

      const queryPromise = db.sequelize.query(`
        SELECT 
          id, name, description, category, price, duration, 
          "isActive", "requiredRole", "createdAt", "updatedAt"
        FROM services 
        WHERE id = :id
        LIMIT 1
      `, {
        type: QueryTypes.SELECT,
        replacements: { id }
      });

      const result = await Promise.race([queryPromise, timeoutPromise]) as any[];
      const service = result[0];

      if (service) {
        console.log('[admin-services] Service found', { id });
        return { data: service, isFromMock: false };
      } else {
        return { data: null, isFromMock: false };
      }

    } catch (error: any) {
      console.error('[admin-services] Error fetching service by ID', { error: error.message, id });
      
      // Fallback to mock data
      const mockService = mockServices.find(s => s.id === id);
      return { data: mockService || null, isFromMock: true };
    }
  }

  /**
   * Create new service
   */
  async createService(serviceData: any, tenantId?: string): Promise<any> {
    try {
      console.log('[admin-services] Creating service', { tenantId, serviceData });

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Database operation timeout')), 10000);
      });

      const queryPromise = db.sequelize.query(`
        INSERT INTO services (
          id, name, description, category, price, duration, 
          "isActive", "requiredRole", "createdAt", "updatedAt"
        ) VALUES (
          :id, :name, :description, :category, :price, :duration,
          :isActive, :requiredRole, NOW(), NOW()
        ) RETURNING *
      `, {
        type: QueryTypes.INSERT,
        replacements: {
          id: `serv_${Date.now()}`,
          name: serviceData.name,
          description: serviceData.description,
          category: serviceData.category,
          price: serviceData.price,
          duration: serviceData.duration,
          isActive: serviceData.isActive,
          requiredRole: serviceData.requiredRole
        }
      });

      const result = await Promise.race([queryPromise, timeoutPromise]);

      console.log('[admin-services] Service created successfully');
      return { data: result, isFromMock: false };

    } catch (error: any) {
      console.error('[admin-services] Error creating service', { error: error.message });
      
      // Fallback to mock creation
      const mockService = {
        id: `serv_${Date.now()}`,
        name: serviceData.name,
        description: serviceData.description,
        category: serviceData.category,
        price: Number(serviceData.price),
        duration: serviceData.duration ? Number(serviceData.duration) : null,
        requiredRole: serviceData.requiredRole,
        isActive: serviceData.isActive !== undefined ? Boolean(serviceData.isActive) : true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      return { data: mockService, isFromMock: true };
    }
  }

  /**
   * Update service
   */
  async updateService(id: string, updateData: any, tenantId?: string): Promise<any> {
    try {
      console.log('[admin-services] Updating service', { id, tenantId, updateData });

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Database operation timeout')), 10000);
      });

      const queryPromise = db.sequelize.query(`
        UPDATE services SET
          name = COALESCE(:name, name),
          description = COALESCE(:description, description),
          category = COALESCE(:category, category),
          price = COALESCE(:price, price),
          duration = COALESCE(:duration, duration),
          "isActive" = COALESCE(:isActive, "isActive"),
          "requiredRole" = COALESCE(:requiredRole, "requiredRole"),
          "updatedAt" = NOW()
        WHERE id = :id
        RETURNING *
      `, {
        type: QueryTypes.UPDATE,
        replacements: {
          id,
          name: updateData.name,
          description: updateData.description,
          category: updateData.category,
          price: updateData.price,
          duration: updateData.duration,
          isActive: updateData.isActive,
          requiredRole: updateData.requiredRole
        }
      });

      const result = await Promise.race([queryPromise, timeoutPromise]);

      console.log('[admin-services] Service updated successfully', { id });
      return { data: result, isFromMock: false };

    } catch (error: any) {
      console.error('[admin-services] Error updating service', { error: error.message, id });
      
      // Fallback to mock update
      const mockService = mockServices.find(s => s.id === id);
      if (mockService) {
        const updatedService = {
          ...mockService,
          ...updateData,
          updatedAt: new Date().toISOString()
        };
        return { data: updatedService, isFromMock: true };
      }
      
      return { data: null, isFromMock: true };
    }
  }

  /**
   * Delete service
   */
  async deleteService(id: string, tenantId?: string): Promise<any> {
    try {
      console.log('[admin-services] Deleting service', { id, tenantId });

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Database operation timeout')), 10000);
      });

      const queryPromise = db.sequelize.query(`
        DELETE FROM services WHERE id = :id
      `, {
        type: QueryTypes.DELETE,
        replacements: { id }
      });

      await Promise.race([queryPromise, timeoutPromise]);

      console.log('[admin-services] Service deleted successfully', { id });
      return { success: true, isFromMock: false };

    } catch (error: any) {
      console.error('[admin-services] Error deleting service', { error: error.message, id });
      
      // Mock deletion success
      return { success: true, isFromMock: true };
    }
  }
}

export const adminServicesAdapter = AdminServicesAdapter.getInstance();
