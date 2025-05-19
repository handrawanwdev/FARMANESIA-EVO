import { Op, WhereOptions, Transaction } from 'sequelize';
import { sequelize } from '../models';
import ShiftModel from '../models/shift';
import { IShiftAttributes, IShiftModel } from '../types/shift';
import logger from '@/server/monitoring/logger';

// Type assertion for the model
const Shift = ShiftModel as unknown as IShiftModel;

// Mock data for fallback
const mockShifts: IShiftAttributes[] = [
  {
    id: 'mock-shift-1',
    startTime: new Date(),
    endTime: null,
    startingCash: 1000000,
    endingCash: null,
    status: 'OPEN',
    notes: 'Shift pagi',
    userId: 'mock-user-1',
    approvedById: null,
    approvedAt: null,
    tenantId: 'mock-tenant-1',
    branchId: 'mock-branch-1',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

/**
 * Get current active shift for a user
 */
export const getCurrentShift = async (userId: string, tenantId: string): Promise<IShiftAttributes | null> => {
  try {
    const shift = await (Shift as unknown as IShiftModel).findOne({
      where: {
        userId,
        tenantId,
        status: 'OPEN',
        endTime: null,
      },
      order: [['startTime', 'DESC']],
    });

    return shift?.get({ plain: true }) || null;
  } catch (error) {
    logger.error('Error getting current shift', { error, userId, tenantId });
    // Return mock data in development
    if (process.env.NODE_ENV === 'development') {
      return mockShifts[0];
    }
    throw error;
  }
};

/**
 * Start a new shift
 */
export const startShift = async (
  shiftData: Omit<IShiftAttributes, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>
): Promise<IShiftAttributes> => {
  try {
    const shift = await (Shift as unknown as IShiftModel).create(shiftData);
    return shift.get({ plain: true });
  } catch (error) {
    logger.error('Error starting shift', { error, shiftData });
    throw error;
  }
};

/**
 * Close a shift
 */
export const closeShift = async (
  shiftId: string,
  updateData: {
    endTime: Date;
    endingCash: number;
    notes?: string;
    approvedById?: string;
  },
  tenantId: string
): Promise<IShiftAttributes> => {
  const transaction = await sequelize.transaction();
  
  try {
    const shift = await (Shift as unknown as IShiftModel).findOne({
      where: { id: shiftId, tenantId },
      transaction,
    });

    if (!shift) {
      throw new Error('Shift not found');
    }

    if (shift.status === 'CLOSED') {
      throw new Error('Shift is already closed');
    }

    const updatedShift = await shift.update(
      {
        ...updateData,
        status: 'CLOSED',
        approvedAt: updateData.approvedById ? new Date() : null,
      },
      { transaction }
    );

    await transaction?.commit();
    return updatedShift.get({ plain: true });
  } catch (error) {
    await transaction?.rollback();
    logger.error('Error closing shift', { error, shiftId, updateData });
    throw error;
  }
};

/**
 * Get shift by ID
 */
export const getShiftById = async (id: string, tenantId: string): Promise<IShiftAttributes | null> => {
  try {
    const shift = await (Shift as unknown as IShiftModel).findOne({
      where: { id, tenantId },
    });
    return shift?.get({ plain: true }) || null;
  } catch (error) {
    logger.error('Error getting shift by ID', { error, id, tenantId });
    throw error;
  }
};
