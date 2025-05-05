import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '@/lib/db';

// Definisi tipe notifikasi
export type NotificationType = 'billing' | 'inventory' | 'finance' | 'purchasing' | 'system' | 'approvals' | 'other';
export type NotificationPriority = 'low' | 'medium' | 'high';
export type NotificationStatus = 'unread' | 'read' | 'archived';

// Interface untuk atribut Notification
interface NotificationAttributes {
  id: string;
  userId: string;
  tenantId: string;
  type: NotificationType;
  subType?: string;
  title: string;
  message: string;
  status: NotificationStatus;
  createdAt: Date;
  readAt?: Date;
  url?: string;
  priority: NotificationPriority;
  actionRequired?: boolean;
  expiresAt?: Date;
  relatedEntityId?: string;
  relatedEntityType?: string;
  icon?: string;
}

// Interface untuk creation attributes (optional fields ketika membuat baru)
interface NotificationCreationAttributes extends Optional<NotificationAttributes, 
  'id' | 'createdAt' | 'readAt' | 'subType' | 'url' | 'actionRequired' | 'expiresAt' | 'relatedEntityId' | 'relatedEntityType' | 'icon'> {}

// Model Notification
class Notification extends Model<NotificationAttributes, NotificationCreationAttributes> implements NotificationAttributes {
  public id!: string;
  public userId!: string;
  public tenantId!: string;
  public type!: NotificationType;
  public subType?: string;
  public title!: string;
  public message!: string;
  public status!: NotificationStatus;
  public createdAt!: Date;
  public readAt?: Date;
  public url?: string;
  public priority!: NotificationPriority;
  public actionRequired?: boolean;
  public expiresAt?: Date;
  public relatedEntityId?: string;
  public relatedEntityType?: string;
  public icon?: string;

  // Helper method untuk mendapatkan warna berdasarkan prioritas - mengikuti skema red-orange
  getColorByPriority(): string {
    switch (this.priority) {
      case 'high':
        return '#ef4444'; // red-500
      case 'medium':
        return '#f97316'; // orange-500
      case 'low':
        return '#fb923c'; // orange-400
      default:
        return '#f97316'; // Default orange
    }
  }

  // Konversi ke format yang digunakan frontend
  toFrontendFormat() {
    return {
      id: this.id,
      type: this.type,
      subType: this.subType,
      title: this.title,
      message: this.message,
      status: this.status,
      createdAt: this.createdAt.toISOString(),
      readAt: this.readAt ? this.readAt.toISOString() : undefined,
      url: this.url,
      priority: this.priority,
      actionRequired: this.actionRequired,
      colorCode: this.getColorByPriority(),
      icon: this.icon
    };
  }
}

// Inisialisasi model
Notification.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'user_id'
  },
  tenantId: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'tenant_id'
  },
  type: {
    type: DataTypes.ENUM('billing', 'inventory', 'finance', 'purchasing', 'system', 'approvals', 'other'),
    allowNull: false
  },
  subType: {
    type: DataTypes.STRING,
    field: 'sub_type'
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('unread', 'read', 'archived'),
    allowNull: false,
    defaultValue: 'unread'
  },
  createdAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'created_at'
  },
  readAt: {
    type: DataTypes.DATE,
    field: 'read_at'
  },
  url: {
    type: DataTypes.STRING
  },
  priority: {
    type: DataTypes.ENUM('low', 'medium', 'high'),
    allowNull: false,
    defaultValue: 'medium'
  },
  actionRequired: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'action_required'
  },
  expiresAt: {
    type: DataTypes.DATE,
    field: 'expires_at'
  },
  relatedEntityId: {
    type: DataTypes.STRING,
    field: 'related_entity_id'
  },
  relatedEntityType: {
    type: DataTypes.STRING,
    field: 'related_entity_type'
  },
  icon: {
    type: DataTypes.STRING
  }
}, {
  sequelize,
  modelName: 'Notification',
  tableName: 'notifications',
  createdAt: false,
  updatedAt: false,
  indexes: [
    {
      name: 'notifications_user_tenant',
      fields: ['user_id', 'tenant_id']
    },
    {
      name: 'notifications_status',
      fields: ['status']
    },
    {
      name: 'notifications_created_at',
      fields: ['created_at']
    }
  ]
});

export default Notification;
