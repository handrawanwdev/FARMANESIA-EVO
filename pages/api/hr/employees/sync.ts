import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

// Import Sequelize models
const Employee = require('../../../../models/Employee');
const EmployeeEducation = require('../../../../models/EmployeeEducation');
const EmployeeWorkExperience = require('../../../../models/EmployeeWorkExperience');
const EmployeeCertification = require('../../../../models/EmployeeCertification');
const EmployeeSkill = require('../../../../models/EmployeeSkill');
const User = require('../../../../models/User');

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Check authentication
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Check admin role
  if (session.user?.role !== 'ADMIN' && session.user?.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ error: 'Forbidden - Admin access required' });
  }

  if (req.method === 'POST') {
    const { employeeId, action } = req.body;

    if (!employeeId || !action) {
      return res.status(400).json({ 
        success: false,
        error: 'Missing employeeId or action' 
      });
    }

    try {
      const employee = await Employee.findByPk(employeeId, {
        include: [{ model: User, as: 'user' }]
      });

      if (!employee) {
        return res.status(404).json({
          success: false,
          error: 'Employee not found'
        });
      }

      switch (action) {
        case 'create_user':
          if (employee.user) {
            return res.status(400).json({
              success: false,
              error: 'Employee already has a user account'
            });
          }

          // Create user account from employee data
          const newUser = await User.create({
            name: employee.name,
            email: employee.email,
            password: 'temp123456', // Temporary password
            role: mapEmployeeRoleToUserRole(employee.role),
            workLocation: employee.workLocation,
            status: employee.status === 'ACTIVE' ? 'active' : 'inactive'
          });

          // Link employee to user
          await employee.update({ userId: newUser.id });

          return res.status(201).json({
            success: true,
            data: { employee, user: newUser },
            message: 'User account created and linked successfully',
            tempPassword: 'temp123456'
          });

        case 'sync_roles':
          if (!employee.user) {
            return res.status(400).json({
              success: false,
              error: 'Employee has no user account to sync'
            });
          }

          const userRole = mapEmployeeRoleToUserRole(employee.role);
          await employee.user.update({ role: userRole });

          return res.status(200).json({
            success: true,
            data: { 
              employeeRole: employee.role,
              userRole: userRole
            },
            message: 'Roles synchronized successfully'
          });

        case 'sync_data':
          if (!employee.user) {
            return res.status(400).json({
              success: false,
              error: 'Employee has no user account to sync'
            });
          }

          await employee.user.update({
            name: employee.name,
            email: employee.email,
            workLocation: employee.workLocation,
            status: employee.status === 'ACTIVE' ? 'active' : 'inactive'
          });

          return res.status(200).json({
            success: true,
            data: { employee, user: employee.user },
            message: 'Data synchronized successfully'
          });

        default:
          return res.status(400).json({
            success: false,
            error: 'Invalid action'
          });
      }
    } catch (error: any) {
      console.error('Employee-User sync error:', error);
      return res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  }

  if (req.method === 'GET') {
    try {
      // Get employees without user accounts
      const employeesWithoutUsers = await Employee.findAll({
        where: { userId: null },
        attributes: ['id', 'employeeId', 'name', 'email', 'role', 'department', 'status']
      });

      // Get employees with mismatched roles
      const employeesWithUsers = await Employee.findAll({
        where: { userId: { [Employee.sequelize.Op.ne]: null } },
        include: [{ model: User, as: 'user' }]
      });

      const roleMismatches = employeesWithUsers.filter((emp: any) => 
        emp.user && mapEmployeeRoleToUserRole(emp.role) !== emp.user.role
      );

      return res.status(200).json({
        success: true,
        data: {
          employeesWithoutUsers,
          roleMismatches: roleMismatches.map((emp: any) => ({
            id: emp.id,
            name: emp.name,
            employeeRole: emp.role,
            userRole: emp.user.role,
            expectedUserRole: mapEmployeeRoleToUserRole(emp.role)
          }))
        }
      });
    } catch (error: any) {
      console.error('Sync status error:', error);
      return res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

function mapEmployeeRoleToUserRole(employeeRole: string): string {
  const roleMapping: { [key: string]: string } = {
    'ADMIN': 'ADMIN',
    'DOCTOR': 'DOCTOR',
    'NURSE': 'USER',
    'PHARMACIST': 'PHARMACIST',
    'CASHIER': 'CASHIER',
    'INVENTORY_MANAGER': 'MANAGER',
    'RECEPTIONIST': 'USER'
  };

  return roleMapping[employeeRole] || 'USER';
}
