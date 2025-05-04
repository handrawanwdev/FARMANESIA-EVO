import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { SequelizeAttendanceAdapter } from '../../../../server/sequelize/adapters/attendance-adapter';
import models from '../../../../server/sequelize/models';

/**
 * Attendance bridge handler
 * Fully migrated to use Sequelize implementation
 */
export function createAttendanceAdapter() {
  // Always use Sequelize adapter
  console.log('[Schedule Attendance API] Menggunakan Sequelize Adapter');
  return new SequelizeAttendanceAdapter(models);
}

export async function attendanceBridgeHandler(
  req: NextApiRequest,
  res: NextApiResponse,
  handler: (adapter: SequelizeAttendanceAdapter, req: NextApiRequest, res: NextApiResponse) => Promise<void>
) {
  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const adapter = createAttendanceAdapter();
    await handler(adapter, req, res);
  } catch (error) {
    console.error("Error in attendanceBridgeHandler:", error);
    return res.status(500).json({ 
      message: 'Internal Server Error', 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
}

export default attendanceBridgeHandler;
