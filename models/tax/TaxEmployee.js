const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const TaxEmployee = sequelize.define('TaxEmployee', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    employeeId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      comment: 'Employee identifier'
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Employee full name'
    },
    position: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Employee position/job title'
    },
    department: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Employee department'
    },
    grossSalary: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      comment: 'Monthly gross salary'
    },
    allowances: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      comment: 'Monthly allowances'
    },
    deductions: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      comment: 'Monthly deductions'
    },
    taxableIncome: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      comment: 'Monthly taxable income'
    },
    pph21Amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      comment: 'Monthly PPh21 amount'
    },
    netSalary: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      comment: 'Monthly net salary after tax'
    },
    maritalStatus: {
      type: DataTypes.ENUM('Belum Menikah', 'Menikah'),
      allowNull: false,
      defaultValue: 'Belum Menikah',
      comment: 'Marital status for PTKP calculation'
    },
    dependents: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: 'Number of dependents for PTKP calculation'
    },
    ptkp: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      comment: 'Annual PTKP (Penghasilan Tidak Kena Pajak)'
    },
    npwp: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Employee NPWP number'
    },
    startDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      comment: 'Employment start date'
    },
    endDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      comment: 'Employment end date'
    },
    status: {
      type: DataTypes.ENUM('Active', 'Inactive', 'Terminated'),
      allowNull: false,
      defaultValue: 'Active',
      comment: 'Employee status'
    },
    branchId: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Branch identifier'
    },
    tenantId: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Tenant identifier for multi-tenancy'
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Additional employee metadata'
    },
    createdBy: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'User who created the record'
    },
    updatedBy: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'User who last updated the record'
    }
  }, {
    tableName: 'tax_employees',
    timestamps: true,
    paranoid: true, // Soft delete
    indexes: [
      {
        fields: ['employeeId']
      },
      {
        fields: ['department']
      },
      {
        fields: ['status']
      },
      {
        fields: ['branchId']
      },
      {
        fields: ['tenantId']
      },
      {
        fields: ['maritalStatus']
      }
    ],
    hooks: {
      beforeSave: (employee, options) => {
        // Calculate taxable income
        employee.taxableIncome = parseFloat(employee.grossSalary) + 
                                parseFloat(employee.allowances) - 
                                parseFloat(employee.deductions);
        
        // Calculate PTKP
        const basePTKP = employee.maritalStatus === 'Menikah' ? 58500000 : 54000000;
        employee.ptkp = basePTKP + (employee.dependents * 4500000);
        
        // Calculate annual taxable income
        const annualTaxableIncome = Math.max(0, (employee.taxableIncome * 12) - employee.ptkp);
        
        // Calculate PPh21 using progressive rates
        let annualTax = 0;
        if (annualTaxableIncome <= 60000000) {
          annualTax = annualTaxableIncome * 0.05;
        } else if (annualTaxableIncome <= 250000000) {
          annualTax = 3000000 + (annualTaxableIncome - 60000000) * 0.15;
        } else if (annualTaxableIncome <= 500000000) {
          annualTax = 31500000 + (annualTaxableIncome - 250000000) * 0.25;
        } else {
          annualTax = 94000000 + (annualTaxableIncome - 500000000) * 0.30;
        }
        
        employee.pph21Amount = Math.floor(annualTax / 12);
        employee.netSalary = employee.taxableIncome - employee.pph21Amount;
      }
    }
  });

  // Class methods
  TaxEmployee.associate = function(models) {
    // Define associations here if needed
    // Example: TaxEmployee.hasMany(models.TaxTransaction, { foreignKey: 'employeeId' });
  };

  // Instance methods
  TaxEmployee.prototype.calculatePPh21 = function() {
    const annualTaxableIncome = Math.max(0, (this.taxableIncome * 12) - this.ptkp);
    
    let annualTax = 0;
    if (annualTaxableIncome <= 60000000) {
      annualTax = annualTaxableIncome * 0.05;
    } else if (annualTaxableIncome <= 250000000) {
      annualTax = 3000000 + (annualTaxableIncome - 60000000) * 0.15;
    } else if (annualTaxableIncome <= 500000000) {
      annualTax = 31500000 + (annualTaxableIncome - 250000000) * 0.25;
    } else {
      annualTax = 94000000 + (annualTaxableIncome - 500000000) * 0.30;
    }
    
    return Math.floor(annualTax / 12);
  };

  TaxEmployee.prototype.getTaxBracket = function() {
    const annualTaxableIncome = Math.max(0, (this.taxableIncome * 12) - this.ptkp);
    
    if (annualTaxableIncome <= 60000000) {
      return { bracket: 1, rate: 5, description: 'Sampai dengan Rp 60.000.000' };
    } else if (annualTaxableIncome <= 250000000) {
      return { bracket: 2, rate: 15, description: 'Di atas Rp 60.000.000 s.d. Rp 250.000.000' };
    } else if (annualTaxableIncome <= 500000000) {
      return { bracket: 3, rate: 25, description: 'Di atas Rp 250.000.000 s.d. Rp 500.000.000' };
    } else {
      return { bracket: 4, rate: 30, description: 'Di atas Rp 500.000.000' };
    }
  };

  TaxEmployee.prototype.getFormattedSalary = function() {
    return {
      grossSalary: new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(this.grossSalary),
      allowances: new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(this.allowances),
      deductions: new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(this.deductions),
      taxableIncome: new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(this.taxableIncome),
      pph21Amount: new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(this.pph21Amount),
      netSalary: new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(this.netSalary)
    };
  };

  // Static methods
  TaxEmployee.getPPh21Summary = async function(period = null) {
    const whereClause = { status: 'Active' };
    
    const summary = await this.findAll({
      where: whereClause,
      attributes: [
        [sequelize.fn('COUNT', sequelize.col('id')), 'totalEmployees'],
        [sequelize.fn('SUM', sequelize.col('grossSalary')), 'totalGrossSalary'],
        [sequelize.fn('SUM', sequelize.col('taxableIncome')), 'totalTaxableIncome'],
        [sequelize.fn('SUM', sequelize.col('pph21Amount')), 'totalPPh21'],
        [sequelize.fn('AVG', sequelize.col('pph21Amount')), 'averagePPh21']
      ]
    });

    return summary[0] || {};
  };

  TaxEmployee.getByDepartment = async function() {
    const departmentSummary = await this.findAll({
      where: { status: 'Active' },
      attributes: [
        'department',
        [sequelize.fn('COUNT', sequelize.col('id')), 'employeeCount'],
        [sequelize.fn('SUM', sequelize.col('grossSalary')), 'totalGrossSalary'],
        [sequelize.fn('SUM', sequelize.col('pph21Amount')), 'totalPPh21']
      ],
      group: ['department']
    });

    return departmentSummary;
  };

  TaxEmployee.getTaxBracketDistribution = async function() {
    const employees = await this.findAll({
      where: { status: 'Active' },
      attributes: ['taxableIncome', 'ptkp']
    });

    const distribution = {
      bracket1: 0, // 5%
      bracket2: 0, // 15%
      bracket3: 0, // 25%
      bracket4: 0  // 30%
    };

    employees.forEach(emp => {
      const annualTaxableIncome = Math.max(0, (emp.taxableIncome * 12) - emp.ptkp);
      
      if (annualTaxableIncome <= 60000000) {
        distribution.bracket1++;
      } else if (annualTaxableIncome <= 250000000) {
        distribution.bracket2++;
      } else if (annualTaxableIncome <= 500000000) {
        distribution.bracket3++;
      } else {
        distribution.bracket4++;
      }
    });

    return distribution;
  };

  return TaxEmployee;
};
