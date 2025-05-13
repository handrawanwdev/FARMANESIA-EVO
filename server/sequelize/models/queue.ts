import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from './index';

export interface QueueAttributes {
  id: string;
  patientId: string;
  clinicType: string; // poli-umum, poli-gigi, poli-spesialis, lab, radiologi
  queueNumber: number;
  status: 'waiting' | 'in_service' | 'done' | 'cancelled';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface QueueCreationAttributes extends Optional<QueueAttributes, 'id' | 'queueNumber' | 'status'> {}

import Patient from './patient';

class Queue extends Model<QueueAttributes, QueueCreationAttributes> implements QueueAttributes {
  public id!: string;
  public patientId!: string;
  public clinicType!: string;
  public queueNumber!: number;
  public status!: 'waiting' | 'in_service' | 'done' | 'cancelled';
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  // Association
  public Patient?: typeof Patient;
}

Queue.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  patientId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  clinicType: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  queueNumber: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
  status: {
    type: DataTypes.ENUM('waiting', 'in_service', 'done', 'cancelled'),
    allowNull: false,
    defaultValue: 'waiting',
  },
}, {
  sequelize,
  modelName: 'Queue',
  tableName: 'queues',
});

// Association: Queue belongsTo Patient
Queue.belongsTo(Patient, { foreignKey: 'patientId', as: 'Patient' });

export default Queue;
