import { Model, Optional } from 'sequelize';

export interface IShiftAttributes {
  id: string;
  startTime: Date;
  endTime: Date | null;
  startingCash: number;
  endingCash: number | null;
  status: 'OPEN' | 'CLOSED' | 'PENDING_APPROVAL';
  notes: string | null;
  userId: string;
  approvedById: string | null;
  approvedAt: Date | null;
  tenantId: string;
  branchId: string | null;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

export interface IShiftCreationAttributes extends Optional<IShiftAttributes, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'> {}

export interface IShiftInstance
  extends Model<IShiftAttributes, IShiftCreationAttributes>,
    IShiftAttributes {
  // Instance methods can be defined here
}

export type IShiftModel = typeof Model & {
  new (): IShiftInstance;
  associate?: (models: any) => void;
};
