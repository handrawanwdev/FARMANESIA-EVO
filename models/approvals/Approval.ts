import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '@/lib/db';

// Interfaces yang menjelaskan atribut approval
interface ApprovalAttributes {
  id: string;
  type: string;
  name: string;
  submittedBy: string;
  submitterRole: string;
  submittedAt: Date;
  status: 'pending' | 'approved' | 'rejected';
  statusColor?: string;
  urgency?: 'low' | 'medium' | 'high';
  urgencyColor?: string;
  notes?: string;
  summary?: string;
  approvedBy?: string;
  approvedAt?: Date;
  relatedDataId?: string;
  relatedDataType?: string;
  tenantId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface untuk optional fields saat membuat approval baru
interface ApprovalCreationAttributes extends Optional<ApprovalAttributes, 'id' | 'statusColor' | 'urgencyColor' | 'approvedBy' | 'approvedAt' | 'createdAt' | 'updatedAt'> {}

// Model Sequelize untuk Approval
class Approval extends Model<ApprovalAttributes, ApprovalCreationAttributes> implements ApprovalAttributes {
  public id!: string;
  public type!: string;
  public name!: string;
  public submittedBy!: string;
  public submitterRole!: string;
  public submittedAt!: Date;
  public status!: 'pending' | 'approved' | 'rejected';
  public statusColor?: string;
  public urgency?: 'low' | 'medium' | 'high';
  public urgencyColor?: string;
  public notes?: string;
  public summary?: string;
  public approvedBy?: string;
  public approvedAt?: Date;
  public relatedDataId?: string;
  public relatedDataType?: string;
  public tenantId!: string;

  // Timestamps
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Helper method untuk format data ke format frontend
  public toJSON() {
    const values = Object.assign({}, this.get());
    
    // Mengkonversi snake_case ke camelCase jika dibutuhkan
    return {
      ...values,
      submittedBy: values.submittedBy,
      submitterRole: values.submitterRole,
      submittedAt: values.submittedAt,
      statusColor: values.statusColor || this.getStatusColor(),
      urgencyColor: values.urgencyColor || this.getUrgencyColor(),
      approvedBy: values.approvedBy,
      approvedAt: values.approvedAt
    };
  }

  // Helper method untuk mendapatkan warna status berdasarkan status
  private getStatusColor(): string {
    switch (this.status) {
      case 'pending':
        return '#f97316'; // Orange untuk pending
      case 'approved':
        return '#ef4444'; // Red untuk approved
      case 'rejected':
        return '#b91c1c'; // Dark red untuk rejected
      default:
        return '#f97316'; // Default orange
    }
  }

  // Helper method untuk mendapatkan warna urgency
  private getUrgencyColor(): string {
    switch (this.urgency) {
      case 'high':
        return '#ef4444'; // Red untuk high urgency
      case 'medium': 
        return '#f97316'; // Orange untuk medium urgency
      case 'low':
        return '#fb923c'; // Light orange untuk low urgency
      default:
        return '#f97316'; // Default orange
    }
  }
}

// Inisialisasi model
Approval.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => `APP-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    submittedBy: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'submitted_by',
    },
    submitterRole: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'submitter_role',
    },
    submittedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'submitted_at',
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'pending',
    },
    statusColor: {
      type: DataTypes.STRING,
      field: 'status_color',
    },
    urgency: {
      type: DataTypes.ENUM('low', 'medium', 'high'),
      defaultValue: 'medium',
    },
    urgencyColor: {
      type: DataTypes.STRING,
      field: 'urgency_color',
    },
    notes: {
      type: DataTypes.TEXT,
    },
    summary: {
      type: DataTypes.TEXT,
    },
    approvedBy: {
      type: DataTypes.STRING,
      field: 'approved_by',
    },
    approvedAt: {
      type: DataTypes.DATE,
      field: 'approved_at',
    },
    relatedDataId: {
      type: DataTypes.STRING,
      field: 'related_data_id',
    },
    relatedDataType: {
      type: DataTypes.STRING,
      field: 'related_data_type',
    },
    tenantId: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'tenant_id',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'created_at',
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'updated_at',
    },
  },
  {
    sequelize,
    modelName: 'Approval',
    tableName: 'approvals',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        name: 'approvals_tenant_id_index',
        fields: ['tenant_id'],
      },
      {
        name: 'approvals_status_index',
        fields: ['status'],
      },
      {
        name: 'approvals_type_index',
        fields: ['type'],
      },
      {
        name: 'approvals_submitted_at_index',
        fields: ['submitted_at'],
      },
    ],
  }
);

export default Approval;
