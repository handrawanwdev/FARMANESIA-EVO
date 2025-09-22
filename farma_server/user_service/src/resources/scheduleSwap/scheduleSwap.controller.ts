import { Request, Response } from "express";
import { ScheduleSwapService } from "./scheduleSwap.service";

import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class ScheduleSwapController {
  private service = new ScheduleSwapService();

  create = async (req: Request, res: Response) => {
    try {
      const result = await this.service.createSwap(req.body);
      ResponseHandler.ok(result, res, "Schedule swap request created");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to create schedule swap request"
      );
    }
  };

  getAll = async (_req: Request, res: Response) => {
    try {
      const result = await this.service.getAllSwaps();
      ResponseHandler.ok(result, res, "Schedule swaps retrieved successfully");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to retrieve schedule swaps"
      );
    }
  };

  getById = async (req: Request, res: Response) => {
    try {
      const result = await this.service.getSwapById(req.params.id);
      if (!result) return res.status(404).json({ message: "Not found" });
      ResponseHandler.ok(result, res, "Schedule swap retrieved successfully");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to retrieve schedule swap"
      );
    }
  };

  update = async (req: Request, res: Response) => {
    try {
      const result = await this.service.updateSwap(req.params.id, req.body);
      ResponseHandler.ok(result, res, "Schedule swap updated successfully");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to update schedule swap"
      );
    }
  };

  delete = async (req: Request, res: Response) => {
    try {
      await this.service.deleteSwap(req.params.id);
      ResponseHandler.ok(null, res, "Schedule swap deleted successfully");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to delete schedule swap"
      );
    }
  };

  approve = async (req: Request, res: Response) => {
    try {
      const result = await this.service.approveSwap(req.params.id);
      if (!result) return ResponseHandler.notFound(null, res, "Schedule swap not found");
      if (result.status !== "pending") return ResponseHandler.bad(
        null,
        res,
        "Only pending schedule swaps can be approved"
      );
      ResponseHandler.ok(result, res, "Schedule swap approved successfully");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to approve schedule swap"
      );
    }
  };

  reject = async (req: Request, res: Response) => {
    try {
      const result = await this.service.rejectSwap(req.params.id);
      if (!result) return ResponseHandler.notFound(null, res, "Schedule swap not found");
      if (result.status !== "pending") return ResponseHandler.bad(
        null,
        res,
        "Only pending schedule swaps can be rejected"
      );
      ResponseHandler.ok(result, res, "Schedule swap rejected successfully");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to reject schedule swap"
      );
    }
  };
}
