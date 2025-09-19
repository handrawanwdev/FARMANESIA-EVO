import { Request, Response } from "express";
import { BusinessInfoService } from "./bussinessInfo.service";
import { validate as uuidValidate } from "uuid";

export class BusinessInfoController {
  private service = new BusinessInfoService();

  create = async (req: Request, res: Response) => {
    try {
      const result = await this.service.create(req.body);
      res.status(201).json(result);
    } catch (err) {
      res.status(500).json({ error: "Internal Server Error" });
    }
  };

  findAll = async (req: Request, res: Response) => {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      const result = await this.service.findAll(page, limit);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: "Internal Server Error" });
    }
  };

  findById = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      if (!uuidValidate(id)) {
        return res.status(400).json({ error: "Invalid UUID" });
      }

      const result = await this.service.findById(id);
      if (!result) return res.status(404).json({ error: "Not Found" });
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: "Internal Server Error" });
    }
  };

  update = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      if (!uuidValidate(id)) {
        return res.status(400).json({ error: "Invalid UUID" });
      }

      const result = await this.service.update(id, req.body);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: "Internal Server Error" });
    }
  };

  delete = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      if (!uuidValidate(id)) {
        return res.status(400).json({ error: "Invalid UUID" });
      }

      await this.service.delete(id);
      res.status(204).send();
    } catch (err) {
      res.status(500).json({ error: "Internal Server Error" });
    }
  };
}
