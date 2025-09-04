import { Request, Response } from "express";
import { DrugRegulationService } from "./drugRegulation.service";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class DrugRegulationController {
  private service = new DrugRegulationService();

  async create(req: Request, res: Response) {
    try {
      const regulation = await this.service.create(req.body);
      return ResponseHandler.ok(regulation, res, "Drug regulation berhasil dibuat");
    } catch (err) {
      return ResponseHandler.error(err, res);
    }
  }

  async findAll(req: Request, res: Response) {
    const { page = 1, limit = 10, ...filters } = req.query;
    const result = await this.service.findAll(
      filters,
      Number(page),
      Number(limit)
    );
    return ResponseHandler.ok(result, res);
  }

  async findById(req: Request, res: Response) {
    const regulation = await this.service.findById(req.params.id);
    if (!regulation) return ResponseHandler.notFound(null, res, "Drug regulation not found");
    return ResponseHandler.ok(regulation, res);
  }

  async update(req: Request, res: Response) {
    const regulation = await this.service.update(req.params.id, req.body);
    return ResponseHandler.ok(regulation, res, "Drug regulation berhasil diupdate");
  }

  async delete(req: Request, res: Response) {
    await this.service.delete(req.params.id);
    return ResponseHandler.ok({}, res, "Drug regulation berhasil dihapus");
  }
}
