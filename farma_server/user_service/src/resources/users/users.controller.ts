import { UsersService } from './users.service';
import { Request, Response } from 'express';
import { responseHandler as ResponseHandler } from '../../utils/responseHandler';

export class UsersController {
  private usersService: UsersService;

  constructor() {
    this.usersService = new UsersService();
  }

  // Tambahkan method controller di sini, misalnya:
  async getAllUsers(req: Request, res: Response) {
    try {
      let page = parseInt(req.query.page as string) || 1;
      let limit = parseInt(req.query.limit as string) || 10;

      let payload = await this.usersService.findAll(page, limit);
      
      ResponseHandler.ok(payload, res, 'Users retrieved successfully');
    } catch (error) {
      // Handle error
      console.error('Error retrieving users:', error);
      return ResponseHandler.error({},res, 'An error occurred while retrieving users');
    }
  }

  async getUserById(req: Request, res: Response) {
    try {
      let id = parseInt(req.params.id);

      let payload = await this.usersService.findById(id);
      
      if (!payload) {
        return ResponseHandler.notFound({}, res, 'User not found');
      }

      ResponseHandler.ok(payload, res, 'User retrieved successfully');
    } catch (error) {
      // Handle error
      console.error(`Error retrieving user with id ${req.params.id}:`, error);
      return ResponseHandler.error({},res, 'An error occurred while retrieving the user');
    }
  }

  async getSearchUsers(req: Request, res: Response) {
    try {
      let search = req.query.search;
      let limit = parseInt(req.query.limit as string) || 10;

      let payload = await this.usersService.findByUsers(search as string, limit);
      
      if (!payload) {
        return ResponseHandler.notFound({}, res, 'User not found');
      }

      ResponseHandler.ok(payload, res, 'User retrieved successfully');
    } catch (error: any) {
      // Handle error
      console.error(`Error retrieving user `, error);
      return ResponseHandler.error({},res, error.message || 'An error occurred while retrieving the user');
    }
  }

}
