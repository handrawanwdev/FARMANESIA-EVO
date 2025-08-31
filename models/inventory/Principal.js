const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Principal = sequelize.define('Principal', {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false,
      defaultValue: () => `P${Date.now().toString().slice(-3).padStart(3, '0')}`
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [2, 100]
      }
    },
    code: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
        len: [2, 20],
        isAlphanumeric: true
      }
    },
    country: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [2, 50]
      }
    },
    contactPerson: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        len: [0, 100]
      }
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        isEmail: true
      }
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        len: [0, 20]
      }
    },
    website: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        isUrl: true
      }
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      allowNull: false,
      defaultValue: 'active'
    },
    categories: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: []
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    establishedYear: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 1800,
        max: new Date().getFullYear()
      }
    },
    certifications: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: []
    }
  }, {
    tableName: 'principals',
    timestamps: true,
    indexes: [
      {
        fields: ['code'],
        unique: true
      },
      {
        fields: ['name']
      },
      {
        fields: ['status']
      },
      {
        fields: ['country']
      }
    ],
    hooks: {
      beforeCreate: (principal) => {
        if (!principal.id) {
          principal.id = `P${Date.now().toString().slice(-3).padStart(3, '0')}`;
        }
        principal.code = principal.code.toUpperCase();
      },
      beforeUpdate: (principal) => {
        if (principal.code) {
          principal.code = principal.code.toUpperCase();
        }
      }
    }
  });

  // Associations
  Principal.associate = (models) => {
    // Principal has many products
    Principal.hasMany(models.Product, {
      foreignKey: 'principalId',
      as: 'products'
    });

    // Principal has many supplier relationships (many-to-many through SupplierPrincipal)
    Principal.belongsToMany(models.Supplier, {
      through: 'SupplierPrincipal',
      foreignKey: 'principalId',
      otherKey: 'supplierId',
      as: 'suppliers'
    });
  };

  return Principal;
};
