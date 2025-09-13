import { getServerSession } from 'next-auth';
import { authOptions } from '../../pages/api/auth/[...nextauth]';
const db = require('../../models');

export interface EmployeeUserSyncService {
  syncEmployeeWithUser(employeeId: string, userData: any): Promise<any>;
  createUserFromEmployee(employeeData: any): Promise<any>;
  updateEmployeeFromUser(userId: string, userData: any): Promise<any>;
  syncRolesAndPermissions(employeeId: string): Promise<any>;
  getEmployeeByUserId(userId: string): Promise<any>;
  getUserByEmployeeId(employeeId: string): Promise<any>;
}

class EmployeeUserSyncServiceImpl implements EmployeeUserSyncService {
  
  /**
   * Sync employee data with user account
   */
  async syncEmployeeWithUser(employeeId: string, userData: any): Promise<any> {
    try {
      const employee = await db.Employee.findByPk(employeeId, {
        include: [{ model: db.User, as: 'user' }]
      });

      if (!employee) {
        throw new Error('Employee not found');
      }

      // If employee has no user account, create one
      if (!employee.user) {
        const newUser = await this.createUserFromEmployee(employee);
        await employee.update({ userId: newUser.id });
        return { employee, user: newUser, action: 'created' };
      }

      // Update existing user account
      const updatedUser = await employee.user.update({
        name: userData.name || employee.name,
        email: userData.email || employee.email,
        role: this.mapEmployeeRoleToUserRole(employee.role),
        workLocation: employee.workLocation,
        status: employee.status === 'ACTIVE' ? 'active' : 'inactive'
      });

      return { employee, user: updatedUser, action: 'updated' };
    } catch (error) {
      console.error('Error syncing employee with user:', error);
      throw error;
    }
  }

  /**
   * Create user account from employee data
   */
  async createUserFromEmployee(employeeData: any): Promise<any> {
    try {
      const userData = {
        name: employeeData.name,
        email: employeeData.email,
        password: this.generateTemporaryPassword(),
        role: this.mapEmployeeRoleToUserRole(employeeData.role),
        workLocation: employeeData.workLocation,
        status: employeeData.status === 'ACTIVE' ? 'active' : 'inactive'
      };

      const user = await db.User.create(userData);
      return user;
    } catch (error) {
      console.error('Error creating user from employee:', error);
      throw error;
    }
  }

  /**
   * Update employee data from user changes
   */
  async updateEmployeeFromUser(userId: string, userData: any): Promise<any> {
    try {
      const user = await db.User.findByPk(userId, {
        include: [{ model: db.Employee, as: 'employee' }]
      });

      if (!user || !user.employee) {
        throw new Error('User or associated employee not found');
      }

      const updatedEmployee = await user.employee.update({
        name: userData.name || user.name,
        email: userData.email || user.email,
        role: this.mapUserRoleToEmployeeRole(userData.role || user.role),
        workLocation: userData.workLocation || user.workLocation,
        status: userData.status === 'active' ? 'ACTIVE' : 'INACTIVE'
      });

      return { user, employee: updatedEmployee, action: 'updated' };
    } catch (error) {
      console.error('Error updating employee from user:', error);
      throw error;
    }
  }

  /**
   * Sync roles and permissions between employee and user
   */
  async syncRolesAndPermissions(employeeId: string): Promise<any> {
    try {
      const employee = await db.Employee.findByPk(employeeId, {
        include: [{ model: db.User, as: 'user' }]
      });

      if (!employee || !employee.user) {
        throw new Error('Employee or associated user not found');
      }

      const userRole = this.mapEmployeeRoleToUserRole(employee.role);
      
      if (employee.user.role !== userRole) {
        await employee.user.update({ role: userRole });
      }

      return {
        employeeRole: employee.role,
        userRole: userRole,
        synced: true
      };
    } catch (error) {
      console.error('Error syncing roles and permissions:', error);
      throw error;
    }
  }

  /**
   * Get employee by user ID
   */
  async getEmployeeByUserId(userId: string): Promise<any> {
    try {
      const employee = await db.Employee.findOne({
        where: { userId },
        include: [
          { model: db.EmployeeEducation, as: 'education' },
          { model: db.EmployeeWorkExperience, as: 'workExperience' },
          { model: db.EmployeeCertification, as: 'certifications' },
          { model: db.EmployeeSkill, as: 'skills' },
          { model: db.User, as: 'user' }
        ]
      });

      return employee;
    } catch (error) {
      console.error('Error getting employee by user ID:', error);
      throw error;
    }
  }

  /**
   * Get user by employee ID
   */
  async getUserByEmployeeId(employeeId: string): Promise<any> {
    try {
      const employee = await db.Employee.findByPk(employeeId, {
        include: [{ model: db.User, as: 'user' }]
      });

      return employee?.user || null;
    } catch (error) {
      console.error('Error getting user by employee ID:', error);
      throw error;
    }
  }

  /**
   * Map employee role to user role
   */
  private mapEmployeeRoleToUserRole(employeeRole: string): string {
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

  /**
   * Map user role to employee role
   */
  private mapUserRoleToEmployeeRole(userRole: string): string {
    const roleMapping: { [key: string]: string } = {
      'ADMIN': 'ADMIN',
      'SUPER_ADMIN': 'ADMIN',
      'DOCTOR': 'DOCTOR',
      'PHARMACIST': 'PHARMACIST',
      'CASHIER': 'CASHIER',
      'MANAGER': 'INVENTORY_MANAGER',
      'USER': 'RECEPTIONIST'
    };

    return roleMapping[userRole] || 'RECEPTIONIST';
  }

  /**
   * Generate temporary password for new user accounts
   */
  private generateTemporaryPassword(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }
}

// Singleton instance
const employeeUserSyncService = new EmployeeUserSyncServiceImpl();

export default employeeUserSyncService;

// Helper functions for API usage
export async function syncEmployeeUser(employeeId: string, userData: any) {
  return await employeeUserSyncService.syncEmployeeWithUser(employeeId, userData);
}

export async function createUserFromEmployee(employeeData: any) {
  return await employeeUserSyncService.createUserFromEmployee(employeeData);
}

export async function updateEmployeeFromUser(userId: string, userData: any) {
  return await employeeUserSyncService.updateEmployeeFromUser(userId, userData);
}

export async function syncRoles(employeeId: string) {
  return await employeeUserSyncService.syncRolesAndPermissions(employeeId);
}

export async function getEmployeeByUser(userId: string) {
  return await employeeUserSyncService.getEmployeeByUserId(userId);
}

export async function getUserByEmployee(employeeId: string) {
  return await employeeUserSyncService.getUserByEmployeeId(employeeId);
}
