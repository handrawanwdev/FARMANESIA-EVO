import { Sequelize, Op } from 'sequelize';
import logger from '@/lib/logger';

export interface SupplierFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  city?: string;
  province?: string;
}

export interface SupplierData {
  id?: string;
  name: string;
  code: string;
  contactPerson?: string;
  email?: string;
  phone: string;
  address?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  taxId?: string;
  status: 'active' | 'inactive';
  paymentTerms?: string;
  bankName?: string;
  bankAccount?: string;
  notes?: string;
  rating?: number;
  categories?: string[];
}

export interface PrincipalFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  country?: string;
}

export interface PrincipalData {
  id?: string;
  name: string;
  code: string;
  country: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  website?: string;
  status: 'active' | 'inactive';
  categories?: string[];
  description?: string;
  establishedYear?: number;
  certifications?: string[];
}

export class SupplierAdapter {
  private sequelize: Sequelize;
  private childLogger: any;

  constructor(sequelize: Sequelize) {
    this.sequelize = sequelize;
    this.childLogger = { 
      child: (meta: any) => ({ 
        info: (msg: string, data?: any) => console.log(`[INFO] ${msg}`, data),
        error: (msg: string, data?: any) => console.error(`[ERROR] ${msg}`, data)
      }),
      info: (msg: string, data?: any) => console.log(`[INFO] ${msg}`, data),
      error: (msg: string, data?: any) => console.error(`[ERROR] ${msg}`, data)
    };
  }

  // Supplier methods
  async getSuppliers(filters: SupplierFilters) {
    const operationLogger = this.childLogger.child({ operation: 'getSuppliers', filters });
    
    try {
      operationLogger.info('Starting supplier query with filters');
      
      const page = Math.max(1, filters.page || 1);
      const limit = Math.min(100, Math.max(1, filters.limit || 10));
      const offset = (page - 1) * limit;

      const whereClause: any = {};

      // Search filter
      if (filters.search) {
        whereClause[Op.or] = [
          { name: { [Op.iLike]: `%${filters.search}%` } },
          { code: { [Op.iLike]: `%${filters.search}%` } },
          { contactPerson: { [Op.iLike]: `%${filters.search}%` } }
        ];
      }

      // Status filter
      if (filters.status) {
        whereClause.status = filters.status;
      }

      // Location filters
      if (filters.city) {
        whereClause.city = { [Op.iLike]: `%${filters.city}%` };
      }
      if (filters.province) {
        whereClause.province = { [Op.iLike]: `%${filters.province}%` };
      }

      const { count, rows } = await this.sequelize.models.Supplier.findAndCountAll({
        where: whereClause,
        limit,
        offset,
        order: [['name', 'ASC']],
        attributes: {
          exclude: ['bankAccount'] // Exclude sensitive data
        }
      });

      const totalPages = Math.ceil(count / limit);

      operationLogger.info('Supplier query completed', { 
        count, 
        page, 
        totalPages,
        hasResults: rows.length > 0 
      });

      return {
        suppliers: rows,
        pagination: {
          total: count,
          page,
          limit,
          totalPages
        }
      };
    } catch (error) {
      operationLogger.error('Error in getSuppliers', { error: (error as Error).message });
      throw error;
    }
  }

  async createSupplier(supplierData: SupplierData) {
    const operationLogger = this.childLogger.child({ operation: 'createSupplier' });
    
    try {
      operationLogger.info('Creating new supplier', { name: supplierData.name, code: supplierData.code });

      const supplier = await this.sequelize.models.Supplier.create(supplierData as any);
      
      operationLogger.info('Supplier created successfully', { id: (supplier as any).id });
      return supplier;
    } catch (error) {
      operationLogger.error('Error creating supplier', { error: (error as Error).message });
      throw error;
    }
  }

  async updateSupplier(id: string, supplierData: Partial<SupplierData>) {
    const operationLogger = this.childLogger.child({ operation: 'updateSupplier', id });
    
    try {
      operationLogger.info('Updating supplier');

      const [updatedRowsCount] = await this.sequelize.models.Supplier.update(
        supplierData,
        { where: { id } }
      );

      if (updatedRowsCount === 0) {
        throw new Error('Supplier not found');
      }

      const updatedSupplier = await this.sequelize.models.Supplier.findByPk(id);
      
      operationLogger.info('Supplier updated successfully');
      return updatedSupplier;
    } catch (error) {
      operationLogger.error('Error updating supplier', { error: (error as Error).message });
      throw error;
    }
  }

  async deleteSupplier(id: string) {
    const operationLogger = this.childLogger.child({ operation: 'deleteSupplier', id });
    
    try {
      operationLogger.info('Deleting supplier');

      const deletedRowsCount = await this.sequelize.models.Supplier.destroy({
        where: { id }
      });

      if (deletedRowsCount === 0) {
        throw new Error('Supplier not found');
      }

      operationLogger.info('Supplier deleted successfully');
      return { success: true };
    } catch (error) {
      operationLogger.error('Error deleting supplier', { error: (error as Error).message });
      throw error;
    }
  }

  // Principal methods
  async getPrincipals(filters: PrincipalFilters) {
    const operationLogger = this.childLogger.child({ operation: 'getPrincipals', filters });
    
    try {
      operationLogger.info('Starting principal query with filters');
      
      const page = Math.max(1, filters.page || 1);
      const limit = Math.min(100, Math.max(1, filters.limit || 10));
      const offset = (page - 1) * limit;

      const whereClause: any = {};

      // Search filter
      if (filters.search) {
        whereClause[Op.or] = [
          { name: { [Op.iLike]: `%${filters.search}%` } },
          { code: { [Op.iLike]: `%${filters.search}%` } },
          { country: { [Op.iLike]: `%${filters.search}%` } }
        ];
      }

      // Status filter
      if (filters.status) {
        whereClause.status = filters.status;
      }

      // Country filter
      if (filters.country) {
        whereClause.country = { [Op.iLike]: `%${filters.country}%` };
      }

      const { count, rows } = await this.sequelize.models.Principal.findAndCountAll({
        where: whereClause,
        limit,
        offset,
        order: [['name', 'ASC']]
      });

      const totalPages = Math.ceil(count / limit);

      operationLogger.info('Principal query completed', { 
        count, 
        page, 
        totalPages,
        hasResults: rows.length > 0 
      });

      return {
        principals: rows,
        pagination: {
          total: count,
          page,
          limit,
          totalPages
        }
      };
    } catch (error) {
      operationLogger.error('Error in getPrincipals', { error: (error as Error).message });
      throw error;
    }
  }

  async createPrincipal(principalData: PrincipalData) {
    const operationLogger = this.childLogger.child({ operation: 'createPrincipal' });
    
    try {
      operationLogger.info('Creating new principal', { name: principalData.name, code: principalData.code });

      const principal = await this.sequelize.models.Principal.create(principalData as any);
      
      operationLogger.info('Principal created successfully', { id: (principal as any).id });
      return principal;
    } catch (error) {
      operationLogger.error('Error creating principal', { error: (error as Error).message });
      throw error;
    }
  }

  async updatePrincipal(id: string, principalData: Partial<PrincipalData>) {
    const operationLogger = this.childLogger.child({ operation: 'updatePrincipal', id });
    
    try {
      operationLogger.info('Updating principal');

      const [updatedRowsCount] = await this.sequelize.models.Principal.update(
        principalData,
        { where: { id } }
      );

      if (updatedRowsCount === 0) {
        throw new Error('Principal not found');
      }

      const updatedPrincipal = await this.sequelize.models.Principal.findByPk(id);
      
      operationLogger.info('Principal updated successfully');
      return updatedPrincipal;
    } catch (error) {
      operationLogger.error('Error updating principal', { error: (error as Error).message });
      throw error;
    }
  }

  async deletePrincipal(id: string) {
    const operationLogger = this.childLogger.child({ operation: 'deletePrincipal', id });
    
    try {
      operationLogger.info('Deleting principal');

      const deletedRowsCount = await this.sequelize.models.Principal.destroy({
        where: { id }
      });

      if (deletedRowsCount === 0) {
        throw new Error('Principal not found');
      }

      operationLogger.info('Principal deleted successfully');
      return { success: true };
    } catch (error) {
      operationLogger.error('Error deleting principal', { error: (error as Error).message });
      throw error;
    }
  }

  // Pricelist methods
  async getPricelists(filters: any) {
    const operationLogger = this.childLogger.child({ operation: 'getPricelists', filters });
    
    try {
      operationLogger.info('Starting pricelist query with filters');
      
      const page = Math.max(1, filters.page || 1);
      const limit = Math.min(100, Math.max(1, filters.limit || 10));
      const offset = (page - 1) * limit;

      const whereClause: any = {};

      // Search filter
      if (filters.search) {
        whereClause[Op.or] = [
          { sku: { [Op.iLike]: `%${filters.search}%` } },
          { '$supplier.name$': { [Op.iLike]: `%${filters.search}%` } },
          { '$product.name$': { [Op.iLike]: `%${filters.search}%` } }
        ];
      }

      // Status filter
      if (filters.status) {
        whereClause.status = filters.status;
      }

      // Supplier filter
      if (filters.supplierId) {
        whereClause.supplierId = filters.supplierId;
      }

      const { count, rows } = await this.sequelize.models.Pricelist.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: this.sequelize.models.Supplier,
            as: 'supplier',
            attributes: ['id', 'name', 'code']
          },
          {
            model: this.sequelize.models.Product,
            as: 'product',
            attributes: ['id', 'name', 'sku']
          }
        ],
        limit,
        offset,
        order: [['validFrom', 'DESC']]
      });

      const totalPages = Math.ceil(count / limit);

      operationLogger.info('Pricelist query completed', { 
        count, 
        page, 
        totalPages,
        hasResults: rows.length > 0 
      });

      return {
        pricelists: rows,
        pagination: {
          total: count,
          page,
          limit,
          totalPages
        }
      };
    } catch (error) {
      operationLogger.error('Error in getPricelists', { error: (error as Error).message });
      throw error;
    }
  }

  async createPricelist(pricelistData: any) {
    const operationLogger = this.childLogger.child({ operation: 'createPricelist' });
    
    try {
      operationLogger.info('Creating new pricelist item');

      const pricelist = await this.sequelize.models.Pricelist.create(pricelistData as any);
      
      operationLogger.info('Pricelist item created successfully', { id: (pricelist as any).id });
      return pricelist;
    } catch (error) {
      operationLogger.error('Error creating pricelist', { error: (error as Error).message });
      throw error;
    }
  }
}
