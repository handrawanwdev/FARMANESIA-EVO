'use strict';

module.exports = (sequelize, DataTypes) => {
  const PartnerApplication = sequelize.define('PartnerApplication', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    businessName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    businessType: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isIn: [['apotek_independen', 'apotek_jaringan', 'klinik', 'rumah_sakit', 'distributor']]
      }
    },
    businessAddress: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    businessPhone: {
      type: DataTypes.STRING,
      allowNull: false
    },
    businessEmail: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isEmail: true
      }
    },
    city: {
      type: DataTypes.STRING,
      allowNull: false
    },
    province: {
      type: DataTypes.STRING,
      allowNull: false
    },
    postalCode: {
      type: DataTypes.STRING
    },
    ownerName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    ownerPhone: {
      type: DataTypes.STRING,
      allowNull: false
    },
    ownerEmail: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isEmail: true
      }
    },
    businessLicenseNumber: {
      type: DataTypes.STRING,
      allowNull: false
    },
    businessLicenseDoc: {
      type: DataTypes.STRING
    },
    pharmacistName: {
      type: DataTypes.STRING
    },
    pharmacistLicense: {
      type: DataTypes.STRING
    },
    pharmacistLicenseDoc: {
      type: DataTypes.STRING
    },
    taxId: {
      type: DataTypes.STRING
    },
    taxIdDoc: {
      type: DataTypes.STRING
    },
    additionalDocs: {
      type: DataTypes.JSONB,
      defaultValue: []
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'reviewing', 'approved', 'rejected']]
      }
    },
    submissionDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    reviewDate: {
      type: DataTypes.DATE
    },
    reviewedBy: {
      type: DataTypes.STRING
    },
    approvalNotes: {
      type: DataTypes.TEXT
    },
    partnerId: {
      type: DataTypes.UUID,
      references: {
        model: 'partners',
        key: 'id'
      }
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'partner_applications',
    timestamps: true
  });

  PartnerApplication.associate = (models) => {
    // Relasi dengan Partner
    PartnerApplication.belongsTo(models.Partner, {
      foreignKey: 'partnerId',
      as: 'partner'
    });
  };

  return PartnerApplication;
};
