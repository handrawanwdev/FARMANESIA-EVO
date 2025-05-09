import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from './index';

export interface PatientAttributes {
  id: string;
  name: string;
  nik: string;
  birthDate: Date;
  gender: 'L' | 'P';
  phone?: string;
  address?: string;
  insuranceType?: string;
  insuranceNumber?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface PatientCreationAttributes extends Optional<PatientAttributes, 'id'> {}

class Patient extends Model<PatientAttributes, PatientCreationAttributes> implements PatientAttributes {
  public id!: string;
  public name!: string;
  public nik!: string;
  public birthDate!: Date;
  public gender!: 'L' | 'P';
  public phone?: string;
  public address?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Patient.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  nik: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  birthDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  gender: {
    type: DataTypes.ENUM('L', 'P'),
    allowNull: false,
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  address: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  insuranceType: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  insuranceNumber: {
    type: DataTypes.STRING,
    allowNull: true,
  },
}, {
  sequelize,
  modelName: 'Patient',
  tableName: 'patients',
});

export default Patient;
