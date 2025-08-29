import { Sequelize, QueryTypes } from 'sequelize';
import logger from '@/lib/logger';

interface TaxTransaction {
  id: string;
  transactionId: string;
  taxType: 'PPN_OUTPUT' | 'PPN_INPUT' | 'PPH21' | 'PPH23' | 'PPH_BADAN';
  sourceModule: 'POS' | 'INVENTORY' | 'FINANCE' | 'HR';
  sourceTransactionId?: string;
  description: string;
  baseAmount: number;
  taxRate: number;
  taxAmount: number;
  invoiceNumber?: string;
  customerSupplier?: string;
  transactionDate: string;
  period: string;
  status: 'DRAFT' | 'POSTED' | 'PAID' | 'CANCELLED';
  journalEntryId?: string;
  branchId?: string;
  tenantId?: string;
  metadata?: any;
  createdBy?: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

interface TaxEmployee {
  id: string;
  employeeId: string;
  name: string;
  position: string;
  department: string;
  grossSalary: number;
  allowances: number;
  deductions: number;
  taxableIncome: number;
  pph21Amount: number;
  netSalary: number;
  maritalStatus: 'Belum Menikah' | 'Menikah';
  dependents: number;
  ptkp: number;
  npwp?: string;
  startDate: string;
  endDate?: string;
  status: 'Active' | 'Inactive' | 'Terminated';
  branchId?: string;
  tenantId?: string;
  metadata?: any;
  createdBy?: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  taxType?: string;
  sourceModule?: string;
  status?: string;
  period?: string;
  startDate?: string;
  endDate?: string;
  department?: string;
  employeeId?: string;
  branchId?: string;
  tenantId?: string;
}

class TaxAdapter {
  private sequelize: Sequelize | null = null;
  private logger = logger;

  constructor(sequelize?: Sequelize) {
    this.sequelize = sequelize || null;
  }

  // Tax Transactions Methods
  async getTaxTransactions(params: QueryParams = {}): Promise<{
    transactions: TaxTransaction[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const timeoutId = setTimeout(() => {
      throw new Error('Database query timeout');
    }, 10000);

    try {
      if (!this.sequelize) {
        throw new Error('Database connection not available');
      }

      const {
        page = 1,
        limit = 10,
        search = '',
        taxType,
        sourceModule,
        status,
        period,
        startDate,
        endDate,
        branchId,
        tenantId
      } = params;

      let whereClause = '';
      const replacements: any = {};

      // Build WHERE clause
      const conditions: string[] = [];
      
      if (search) {
        conditions.push(`(description ILIKE :search OR invoice_number ILIKE :search OR customer_supplier ILIKE :search)`);
        replacements.search = `%${search}%`;
      }
      
      if (taxType && taxType !== 'all') {
        conditions.push('tax_type = :taxType');
        replacements.taxType = taxType;
      }
      
      if (sourceModule && sourceModule !== 'all') {
        conditions.push('source_module = :sourceModule');
        replacements.sourceModule = sourceModule;
      }
      
      if (status && status !== 'all') {
        conditions.push('status = :status');
        replacements.status = status;
      }
      
      if (period) {
        conditions.push('period = :period');
        replacements.period = period;
      }
      
      if (startDate && endDate) {
        conditions.push('transaction_date BETWEEN :startDate AND :endDate');
        replacements.startDate = startDate;
        replacements.endDate = endDate;
      }
      
      if (branchId) {
        conditions.push('branch_id = :branchId');
        replacements.branchId = branchId;
      }
      
      if (tenantId) {
        conditions.push('tenant_id = :tenantId');
        replacements.tenantId = tenantId;
      }

      if (conditions.length > 0) {
        whereClause = `WHERE ${conditions.join(' AND ')}`;
      }

      // Count query
      const countQuery = `
        SELECT COUNT(*) as total
        FROM tax_transactions
        ${whereClause}
        AND deleted_at IS NULL
      `;

      const countResult = await this.sequelize.query(countQuery, {
        type: QueryTypes.SELECT,
        replacements
      });

      const total = parseInt((countResult[0] as any).total) || 0;
      const totalPages = Math.ceil(total / limit);
      const offset = (page - 1) * limit;

      // Data query
      const dataQuery = `
        SELECT *
        FROM tax_transactions
        ${whereClause}
        AND deleted_at IS NULL
        ORDER BY transaction_date DESC, created_at DESC
        LIMIT :limit OFFSET :offset
      `;

      replacements.limit = limit;
      replacements.offset = offset;

      const transactions = await this.sequelize.query(dataQuery, {
        type: QueryTypes.SELECT,
        replacements
      }) as TaxTransaction[];

      clearTimeout(timeoutId);

      this.logger.info(`Retrieved ${transactions.length} tax transactions from database`);

      return {
        transactions,
        total,
        page,
        limit,
        totalPages
      };

    } catch (error) {
      clearTimeout(timeoutId);
      this.logger.error('Error fetching tax transactions:', { error });
      throw error;
    }
  }

  async createTaxTransaction(data: Partial<TaxTransaction>): Promise<TaxTransaction> {
    const timeoutId = setTimeout(() => {
      throw new Error('Database query timeout');
    }, 5000);

    try {
      if (!this.sequelize) {
        throw new Error('Database connection not available');
      }

      const transactionId = data.transactionId || `${data.taxType}-${Date.now()}`;
      const currentDate = new Date().toISOString();
      
      // Set period if not provided
      const transactionDate = data.transactionDate || new Date().toISOString().split('T')[0];
      const date = new Date(transactionDate);
      const period = data.period || `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

      const insertQuery = `
        INSERT INTO tax_transactions (
          id, transaction_id, tax_type, source_module, source_transaction_id,
          description, base_amount, tax_rate, tax_amount, invoice_number,
          customer_supplier, transaction_date, period, status, journal_entry_id,
          branch_id, tenant_id, metadata, created_by, updated_by, created_at, updated_at
        ) VALUES (
          gen_random_uuid(), :transactionId, :taxType, :sourceModule, :sourceTransactionId,
          :description, :baseAmount, :taxRate, :taxAmount, :invoiceNumber,
          :customerSupplier, :transactionDate, :period, :status, :journalEntryId,
          :branchId, :tenantId, :metadata, :createdBy, :updatedBy, :createdAt, :updatedAt
        )
        RETURNING *
      `;

      const result = await this.sequelize.query(insertQuery, {
        type: QueryTypes.INSERT,
        replacements: {
          transactionId,
          taxType: data.taxType,
          sourceModule: data.sourceModule,
          sourceTransactionId: data.sourceTransactionId || null,
          description: data.description,
          baseAmount: data.baseAmount || 0,
          taxRate: data.taxRate || 0,
          taxAmount: data.taxAmount || 0,
          invoiceNumber: data.invoiceNumber || null,
          customerSupplier: data.customerSupplier || null,
          transactionDate,
          period,
          status: data.status || 'DRAFT',
          journalEntryId: data.journalEntryId || null,
          branchId: data.branchId || null,
          tenantId: data.tenantId || null,
          metadata: data.metadata ? JSON.stringify(data.metadata) : null,
          createdBy: data.createdBy || null,
          updatedBy: data.updatedBy || null,
          createdAt: currentDate,
          updatedAt: currentDate
        }
      });

      clearTimeout(timeoutId);

      this.logger.info(`Created tax transaction: ${transactionId}`);

      return (result[0] as unknown) as TaxTransaction;

    } catch (error) {
      clearTimeout(timeoutId);
      this.logger.error('Error creating tax transaction:', { error });
      throw error;
    }
  }

  // Tax Employees Methods
  async getTaxEmployees(params: QueryParams = {}): Promise<{
    employees: TaxEmployee[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const timeoutId = setTimeout(() => {
      throw new Error('Database query timeout');
    }, 10000);

    try {
      if (!this.sequelize) {
        throw new Error('Database connection not available');
      }

      const {
        page = 1,
        limit = 10,
        search = '',
        department,
        status = 'Active',
        employeeId,
        branchId,
        tenantId
      } = params;

      let whereClause = '';
      const replacements: any = {};

      // Build WHERE clause
      const conditions: string[] = [];
      
      if (search) {
        conditions.push(`(name ILIKE :search OR employee_id ILIKE :search OR position ILIKE :search)`);
        replacements.search = `%${search}%`;
      }
      
      if (employeeId) {
        conditions.push('employee_id = :employeeId');
        replacements.employeeId = employeeId;
      }
      
      if (department && department !== 'all') {
        conditions.push('department = :department');
        replacements.department = department;
      }
      
      if (status && status !== 'all') {
        conditions.push('status = :status');
        replacements.status = status;
      }
      
      if (branchId) {
        conditions.push('branch_id = :branchId');
        replacements.branchId = branchId;
      }
      
      if (tenantId) {
        conditions.push('tenant_id = :tenantId');
        replacements.tenantId = tenantId;
      }

      if (conditions.length > 0) {
        whereClause = `WHERE ${conditions.join(' AND ')}`;
      }

      // Count query
      const countQuery = `
        SELECT COUNT(*) as total
        FROM tax_employees
        ${whereClause}
        AND deleted_at IS NULL
      `;

      const countResult = await this.sequelize.query(countQuery, {
        type: QueryTypes.SELECT,
        replacements
      });

      const total = parseInt((countResult[0] as any).total) || 0;
      const totalPages = Math.ceil(total / limit);
      const offset = (page - 1) * limit;

      // Data query
      const dataQuery = `
        SELECT *
        FROM tax_employees
        ${whereClause}
        AND deleted_at IS NULL
        ORDER BY name ASC, created_at DESC
        LIMIT :limit OFFSET :offset
      `;

      replacements.limit = limit;
      replacements.offset = offset;

      const employees = await this.sequelize.query(dataQuery, {
        type: QueryTypes.SELECT,
        replacements
      }) as TaxEmployee[];

      clearTimeout(timeoutId);

      this.logger.info(`Retrieved ${employees.length} tax employees from database`);

      return {
        employees,
        total,
        page,
        limit,
        totalPages
      };

    } catch (error) {
      clearTimeout(timeoutId);
      this.logger.error('Error fetching tax employees:', { error });
      throw error;
    }
  }

  async createTaxEmployee(data: Partial<TaxEmployee>): Promise<TaxEmployee> {
    const timeoutId = setTimeout(() => {
      throw new Error('Database query timeout');
    }, 5000);

    try {
      if (!this.sequelize) {
        throw new Error('Database connection not available');
      }

      const currentDate = new Date().toISOString();
      
      // Calculate tax values
      const grossSalary = data.grossSalary || 0;
      const allowances = data.allowances || 0;
      const deductions = data.deductions || 0;
      const taxableIncome = grossSalary + allowances - deductions;
      
      const maritalStatus = data.maritalStatus || 'Belum Menikah';
      const dependents = data.dependents || 0;
      const basePTKP = maritalStatus === 'Menikah' ? 58500000 : 54000000;
      const ptkp = basePTKP + (dependents * 4500000);
      
      const annualTaxableIncome = Math.max(0, (taxableIncome * 12) - ptkp);
      let annualTax = 0;
      
      // Progressive tax calculation
      if (annualTaxableIncome <= 60000000) {
        annualTax = annualTaxableIncome * 0.05;
      } else if (annualTaxableIncome <= 250000000) {
        annualTax = 3000000 + (annualTaxableIncome - 60000000) * 0.15;
      } else if (annualTaxableIncome <= 500000000) {
        annualTax = 31500000 + (annualTaxableIncome - 250000000) * 0.25;
      } else {
        annualTax = 94000000 + (annualTaxableIncome - 500000000) * 0.30;
      }
      
      const pph21Amount = Math.floor(annualTax / 12);
      const netSalary = taxableIncome - pph21Amount;

      const insertQuery = `
        INSERT INTO tax_employees (
          id, employee_id, name, position, department, gross_salary, allowances,
          deductions, taxable_income, pph21_amount, net_salary, marital_status,
          dependents, ptkp, npwp, start_date, end_date, status, branch_id,
          tenant_id, metadata, created_by, updated_by, created_at, updated_at
        ) VALUES (
          gen_random_uuid(), :employeeId, :name, :position, :department, :grossSalary, :allowances,
          :deductions, :taxableIncome, :pph21Amount, :netSalary, :maritalStatus,
          :dependents, :ptkp, :npwp, :startDate, :endDate, :status, :branchId,
          :tenantId, :metadata, :createdBy, :updatedBy, :createdAt, :updatedAt
        )
        RETURNING *
      `;

      const result = await this.sequelize.query(insertQuery, {
        type: QueryTypes.INSERT,
        replacements: {
          employeeId: data.employeeId,
          name: data.name,
          position: data.position,
          department: data.department,
          grossSalary,
          allowances,
          deductions,
          taxableIncome,
          pph21Amount,
          netSalary,
          maritalStatus,
          dependents,
          ptkp,
          npwp: data.npwp || null,
          startDate: data.startDate || new Date().toISOString().split('T')[0],
          endDate: data.endDate || null,
          status: data.status || 'Active',
          branchId: data.branchId || null,
          tenantId: data.tenantId || null,
          metadata: data.metadata ? JSON.stringify(data.metadata) : null,
          createdBy: data.createdBy || null,
          updatedBy: data.updatedBy || null,
          createdAt: currentDate,
          updatedAt: currentDate
        }
      });

      clearTimeout(timeoutId);

      this.logger.info(`Created tax employee: ${data.employeeId}`);

      return (result[0] as unknown) as TaxEmployee;

    } catch (error) {
      clearTimeout(timeoutId);
      this.logger.error('Error creating tax employee:', { error });
      throw error;
    }
  }

  // Summary Methods
  async getPPNSummary(period?: string): Promise<any> {
    const timeoutId = setTimeout(() => {
      throw new Error('Database query timeout');
    }, 5000);

    try {
      if (!this.sequelize) {
        throw new Error('Database connection not available');
      }

      let whereClause = '';
      const replacements: any = {};

      if (period) {
        whereClause = 'WHERE period = :period AND';
        replacements.period = period;
      } else {
        whereClause = 'WHERE';
      }

      const query = `
        SELECT 
          tax_type,
          SUM(tax_amount) as total_amount,
          COUNT(*) as transaction_count
        FROM tax_transactions
        ${whereClause} tax_type IN ('PPN_OUTPUT', 'PPN_INPUT')
        AND status = 'POSTED'
        AND deleted_at IS NULL
        GROUP BY tax_type
      `;

      const result = await this.sequelize.query(query, {
        type: QueryTypes.SELECT,
        replacements
      });

      const summary = {
        inputVAT: 0,
        outputVAT: 0,
        netVAT: 0,
        inputTransactions: 0,
        outputTransactions: 0
      };

      (result as any[]).forEach(row => {
        if (row.tax_type === 'PPN_INPUT') {
          summary.inputVAT = parseFloat(row.total_amount) || 0;
          summary.inputTransactions = parseInt(row.transaction_count) || 0;
        } else if (row.tax_type === 'PPN_OUTPUT') {
          summary.outputVAT = parseFloat(row.total_amount) || 0;
          summary.outputTransactions = parseInt(row.transaction_count) || 0;
        }
      });

      summary.netVAT = summary.outputVAT - summary.inputVAT;

      clearTimeout(timeoutId);

      this.logger.info('Retrieved PPN summary from database');

      return summary;

    } catch (error) {
      clearTimeout(timeoutId);
      this.logger.error('Error fetching PPN summary:', { error });
      throw error;
    }
  }

  async getPPh21Summary(period?: string): Promise<any> {
    const timeoutId = setTimeout(() => {
      throw new Error('Database query timeout');
    }, 5000);

    try {
      if (!this.sequelize) {
        throw new Error('Database connection not available');
      }

      let whereClause = '';
      const replacements: any = {};

      if (period) {
        whereClause = 'WHERE period = :period AND';
        replacements.period = period;
      } else {
        whereClause = 'WHERE';
      }

      const query = `
        SELECT 
          COUNT(*) as total_employees,
          SUM(gross_salary) as total_gross_salary,
          SUM(taxable_income) as total_taxable_income,
          SUM(pph21_amount) as total_pph21,
          AVG(pph21_amount) as average_pph21
        FROM tax_employees
        ${whereClause} status = 'Active'
        AND deleted_at IS NULL
      `;

      const result = await this.sequelize.query(query, {
        type: QueryTypes.SELECT,
        replacements
      });

      clearTimeout(timeoutId);

      this.logger.info('Retrieved PPh21 summary from database');

      return result[0] || {};

    } catch (error) {
      clearTimeout(timeoutId);
      this.logger.error('Error fetching PPh21 summary:', { error });
      throw error;
    }
  }
}

export default TaxAdapter;
