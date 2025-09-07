import { Request, Response } from "express";
import { RackService } from "./rack.service";
import {
  responseHandler as ResponseHandler,
} from "../../utils/responseHandler";

export class RackController {
  private rackService = new RackService();

  async getAll(req: Request, res: Response) {
    const { page, limit } = req.query;
    const data = await this.rackService.getAll(Number(page), Number(limit));
    ResponseHandler.ok(data, res);
  }

  async getById(req: Request, res: Response) {
    const { id } = req.params;
    const data = await this.rackService.getById(id);
    if (!data) return ResponseHandler.notFound("Rack not found", res);
    ResponseHandler.ok(data, res);
  }

  async create(req: Request, res: Response) {
    const created = await this.rackService.create(req.body);
    ResponseHandler.created(created, res);
  }

  async update(req: Request, res: Response) {
    const { id } = req.params;
    const updated = await this.rackService.update(id, req.body);
    if (!updated) return ResponseHandler.notFound("Rack not found", res);
    ResponseHandler.ok(updated, res);
  }

  async delete(req: Request, res: Response) {
    const { id } = req.params;
    const deleted = await this.rackService.delete(id);
    if (!deleted) return ResponseHandler.notFound("Rack not found", res);
    ResponseHandler.ok(deleted, res);
  }
}
