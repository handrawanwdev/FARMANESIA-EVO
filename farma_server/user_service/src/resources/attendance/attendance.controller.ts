// controllers/attendance.controller.ts
import { Request, Response } from 'express';
import { AttendanceService } from './attendance.service';

import {
  responseHandler as ResponseHandler,
} from '../../utils/responseHandler';

export class AttendanceController {

  private service = new AttendanceService();

  async create(req: Request, res: Response) {
    try {
      const record = await this.service.create(req.body);
      ResponseHandler.ok(record, res, 'Attendance created successfully');
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(error, res, error.message || 'Failed to create attendance');
    }
  }

  async createAbsent(req: Request, res: Response) {
    try {
      const record = await this.service.createAbsent(req.body);
      ResponseHandler.ok(record, res, 'Attendance marked as absent successfully');
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(error, res, error.message || 'Failed to mark attendance as absent');
    }
  }

  async getAll(req: Request, res: Response) {
    try {
      const { page, limit } = req.query;
      const records = await this.service.findAll(Number(page), Number(limit));
      ResponseHandler.ok(records, res, 'Attendance records retrieved successfully');
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(error, res, error.message || 'Failed to retrieve attendance records');
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const record = await this.service.getById(req.params.id);
      ResponseHandler.ok(record, res, 'Attendance record retrieved successfully');
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(error, res, error.message || 'Failed to retrieve attendance record');
    }
  }

  async update(req: Request, res: Response) {
    try {
      const record = await this.service.update(req.params.id, req.body);
      ResponseHandler.ok(record, res, 'Attendance record updated successfully');
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(error, res, error.message || 'Failed to update attendance record');
    }
  }

  async delete(req: Request, res: Response) {
    try {
      await this.service.delete(req.params.id);
      ResponseHandler.ok(null, res, 'Attendance record deleted successfully');
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(error, res, error.message || 'Failed to delete attendance record');
    }
  }

}