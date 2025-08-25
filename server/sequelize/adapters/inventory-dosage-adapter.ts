import { v4 as uuidv4 } from 'uuid';
import { getSequelizeConnection } from '../connection';
import { logger } from '../../monitoring';

// Use a default tenant ID for cases where one isn't provided
const DEFAULT_TENANT = 'default-tenant';

// Create a child logger specifically for this adapter
const adapterLogger = logger.child({ 
  component: 'inventory-dosage-adapter',
  service: 'database'
});

// DosageForm types
export interface DosageFormData {
  id?: string;
  name: string;
  description?: string;
  productCount?: number;
  tenantId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Mock data for dosage forms with red-orange color scheme
const mockDosageForms = [
  {
    id: '1',
    name: 'Tablet',
    description: 'Bentuk sediaan padat yang mengandung bahan obat dengan atau tanpa bahan pengisi',
    productCount: 15,
    createdAt: new Date('2025-01-10'),
    updatedAt: new Date('2025-03-15')
  },
  {
    id: '2',
    name: 'Kapsul',
    description: 'Sediaan padat yang terdiri dari obat dalam cangkang keras atau lunak yang dapat larut',
    productCount: 23,
    createdAt: new Date('2025-01-15'),
    updatedAt: new Date('2025-04-10')
  },
  {
    id: '3',
    name: 'Sirup',
    description: 'Sediaan cair yang mengandung sukrosa atau gula lain yang berasa manis',
    productCount: 8,
    createdAt: new Date('2025-02-20'),
    updatedAt: new Date('2025-04-05')
  },
  {
    id: '4',
    name: 'Suspensi',
    description: 'Sediaan cair yang mengandung partikel padat tidak larut yang terdispersi dalam fase cair',
    productCount: 12,
    createdAt: new Date('2025-02-15'),
    updatedAt: new Date('2025-04-18')
  },
  {
    id: '5',
    name: 'Salep',
    description: 'Sediaan setengah padat yang digunakan untuk aplikasi eksternal pada kulit atau selaput lendir',
    productCount: 5,
    createdAt: new Date('2025-03-10'),
    updatedAt: new Date('2025-04-25')
  }
];

/**
 * Get all dosage forms with optional tenant filter
 */
async function getDosageForms(tenantId?: string) {
  const activeTenantId = tenantId || DEFAULT_TENANT;
  adapterLogger.info('Retrieving all dosage forms', { tenantId: activeTenantId });
  
  try {
    // Get the Sequelize connection for this tenant
    const sequelize = await getSequelizeConnection(activeTenantId);
    
    if (!sequelize) {
      adapterLogger.error('Failed to get Sequelize connection', { tenantId: activeTenantId });
      return { dosageForms: mockDosageForms, isMock: true };
    }
    
    const DosageForm = sequelize.models.DosageForm;

    if (!DosageForm) {
      adapterLogger.error('DosageForm model not found in sequelize models');
      return { dosageForms: mockDosageForms, isMock: true };
    }

    // Set timeout promise (5 seconds)
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 5000)
    );

    // Prepare query
    const query: any = {};
    if (activeTenantId) {
      query.tenantId = activeTenantId;
    }

    // Query with timeout
    const dosageForms = await Promise.race<any[]>([
      DosageForm.findAll({
        where: query,
        order: [['updatedAt', 'DESC']],
        raw: true
      }),
      timeoutPromise
    ]);

    adapterLogger.info('Successfully retrieved dosage forms', { 
      count: dosageForms.length,
      tenantId: activeTenantId
    });

    return { dosageForms, isMock: false };
  } catch (error) {
    adapterLogger.error('Error retrieving dosage forms:', error);
    return { dosageForms: mockDosageForms, isMock: true };
  }
}

/**
 * Get a single dosage form by ID
 */
async function getDosageFormById(id: string, tenantId?: string) {
  const activeTenantId = tenantId || DEFAULT_TENANT;
  adapterLogger.info('Retrieving dosage form by ID', { id, tenantId: activeTenantId });
  
  try {
    // Get the Sequelize connection for this tenant
    const sequelize = await getSequelizeConnection(activeTenantId);
    
    if (!sequelize) {
      adapterLogger.error('Failed to get Sequelize connection', { tenantId: activeTenantId, id });
      const mockForm = mockDosageForms.find(form => form.id === id);
      return { dosageForm: mockForm, isMock: true };
    }
    
    const DosageForm = sequelize.models.DosageForm;

    if (!DosageForm) {
      adapterLogger.error('DosageForm model not found in sequelize models');
      const mockForm = mockDosageForms.find(form => form.id === id);
      return { dosageForm: mockForm, isMock: true };
    }

    // Set timeout promise (5 seconds)
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 5000)
    );

    // Prepare query
    const query: any = { id };
    if (activeTenantId) {
      query.tenantId = activeTenantId;
    }

    // Query with timeout
    const dosageForm = await Promise.race<any>([
      DosageForm.findOne({
        where: query,
        raw: true
      }),
      timeoutPromise
    ]);

    if (!dosageForm) {
      adapterLogger.warn('Dosage form not found', { id, tenantId: activeTenantId });
      return { dosageForm: null, isMock: false };
    }

    adapterLogger.info('Successfully retrieved dosage form', { id, tenantId: activeTenantId });
    return { dosageForm, isMock: false };
  } catch (error) {
    adapterLogger.error('Error retrieving dosage form by ID:', error);
    const mockForm = mockDosageForms.find(form => form.id === id);
    return { dosageForm: mockForm, isMock: true };
  }
}

/**
 * Create a new dosage form
 */
async function createDosageForm(data: DosageFormData, tenantId?: string) {
  const activeTenantId = tenantId || DEFAULT_TENANT;
  adapterLogger.info('Creating new dosage form', { name: data.name, tenantId: activeTenantId });
  
  try {
    // Get the Sequelize connection for this tenant
    const sequelize = await getSequelizeConnection(activeTenantId);
    
    if (!sequelize) {
      adapterLogger.error('Failed to get Sequelize connection', { tenantId: activeTenantId });
      const mockData = {
        id: uuidv4(),
        ...data,
        tenantId: activeTenantId,
        productCount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      mockDosageForms.push(mockData as any);
      return { data: mockData, isMock: true };
    }
    
    const DosageForm = sequelize.models.DosageForm;

    if (!DosageForm) {
      adapterLogger.error('DosageForm model not found in sequelize models');
      const mockData = {
        id: uuidv4(),
        ...data,
        tenantId: activeTenantId,
        productCount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      mockDosageForms.push(mockData as any);
      return { data: mockData, isMock: true };
    }

    // Set timeout promise (5 seconds)
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 5000)
    );

    // Add tenant ID to data
    const formData = {
      ...data,
      id: data.id || uuidv4(),
      tenantId: activeTenantId
    };

    // Create with timeout
    const result = await Promise.race<any>([
      DosageForm.create(formData),
      timeoutPromise
    ]);

    adapterLogger.info('Successfully created dosage form', { 
      id: result.id,
      name: result.name,
      tenantId: activeTenantId
    });

    return { data: result.get({ plain: true }), isMock: false };
  } catch (error) {
    adapterLogger.error('Error creating dosage form:', error);
    const mockData = {
      id: uuidv4(),
      ...data,
      tenantId: activeTenantId,
      productCount: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    mockDosageForms.push(mockData as any);
    return { data: mockData, isMock: true };
  }
}

/**
 * Update an existing dosage form
 */
async function updateDosageForm(id: string, data: Partial<DosageFormData>, tenantId?: string) {
  const activeTenantId = tenantId || DEFAULT_TENANT;
  adapterLogger.info('Updating dosage form', { id, tenantId: activeTenantId });
  
  try {
    // Get the Sequelize connection for this tenant
    const sequelize = await getSequelizeConnection(activeTenantId);
    
    if (!sequelize) {
      adapterLogger.error('Failed to get Sequelize connection', { tenantId: activeTenantId, id });
      const index = mockDosageForms.findIndex(form => form.id === id);
      if (index === -1) {
        return { data: null, isMock: true, error: 'Dosage form not found' };
      }

      const updatedForm = {
        ...mockDosageForms[index],
        ...data,
        updatedAt: new Date()
      };
      mockDosageForms[index] = updatedForm;
      return { data: updatedForm, isMock: true };
    }
    
    const DosageForm = sequelize.models.DosageForm;

    if (!DosageForm) {
      adapterLogger.error('DosageForm model not found in sequelize models');
      const index = mockDosageForms.findIndex(form => form.id === id);
      if (index === -1) {
        return { data: null, isMock: true, error: 'Dosage form not found' };
      }

      const updatedForm = {
        ...mockDosageForms[index],
        ...data,
        updatedAt: new Date()
      };
      mockDosageForms[index] = updatedForm;
      return { data: updatedForm, isMock: true };
    }

    // Set timeout promise (5 seconds)
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 5000)
    );

    // Prepare query
    const query: any = { id };
    if (activeTenantId) {
      query.tenantId = activeTenantId;
    }

    // Update with timeout
    const [updateCount, updatedForms] = await Promise.race<[number, any[]]>([
      DosageForm.update(data, {
        where: query,
        returning: true
      }),
      timeoutPromise
    ]);

    if (updateCount === 0) {
      adapterLogger.warn('No dosage form found to update', { id, tenantId: activeTenantId });
      return { data: null, isMock: false, error: 'Dosage form not found' };
    }

    adapterLogger.info('Successfully updated dosage form', { id, tenantId: activeTenantId });
    return { data: updatedForms[0], isMock: false };
  } catch (error) {
    adapterLogger.error('Error updating dosage form:', error);
    const index = mockDosageForms.findIndex(form => form.id === id);
    if (index === -1) {
      return { data: null, isMock: true, error: 'Dosage form not found' };
    }

    const updatedForm = {
      ...mockDosageForms[index],
      ...data,
      updatedAt: new Date()
    };
    mockDosageForms[index] = updatedForm;
    return { data: updatedForm, isMock: true };
  }
}

/**
 * Delete a dosage form
 */
async function deleteDosageForm(id: string, tenantId?: string) {
  const activeTenantId = tenantId || DEFAULT_TENANT;
  adapterLogger.info('Deleting dosage form', { id, tenantId: activeTenantId });
  
  try {
    // Get the Sequelize connection for this tenant
    const sequelize = await getSequelizeConnection(activeTenantId);
    
    if (!sequelize) {
      adapterLogger.error('Failed to get Sequelize connection', { tenantId: activeTenantId, id });
      const index = mockDosageForms.findIndex(form => form.id === id);
      if (index === -1) {
        return { success: false, isMock: true, error: 'Dosage form not found' };
      }

      mockDosageForms.splice(index, 1);
      return { success: true, isMock: true };
    }
    
    const DosageForm = sequelize.models.DosageForm;

    if (!DosageForm) {
      adapterLogger.error('DosageForm model not found in sequelize models');
      const index = mockDosageForms.findIndex(form => form.id === id);
      if (index === -1) {
        return { success: false, isMock: true, error: 'Dosage form not found' };
      }

      mockDosageForms.splice(index, 1);
      return { success: true, isMock: true };
    }

    // Set timeout promise (5 seconds)
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 5000)
    );

    // Prepare query
    const query: any = { id };
    if (activeTenantId) {
      query.tenantId = activeTenantId;
    }

    // Delete with timeout
    const deleteCount = await Promise.race<number>([
      DosageForm.destroy({
        where: query
      }),
      timeoutPromise
    ]);

    if (deleteCount === 0) {
      adapterLogger.warn('No dosage form found to delete', { id, tenantId: activeTenantId });
      return { success: false, isMock: false, error: 'Dosage form not found' };
    }

    adapterLogger.info('Successfully deleted dosage form', { id, tenantId: activeTenantId });
    return { success: true, isMock: false };
  } catch (error) {
    adapterLogger.error('Error deleting dosage form:', error);
    const index = mockDosageForms.findIndex(form => form.id === id);
    if (index === -1) {
      return { success: false, isMock: true, error: 'Dosage form not found' };
    }

    mockDosageForms.splice(index, 1);
    return { success: true, isMock: true };
  }
}

export default {
  getDosageForms,
  getDosageFormById,
  createDosageForm,
  updateDosageForm,
  deleteDosageForm
};
