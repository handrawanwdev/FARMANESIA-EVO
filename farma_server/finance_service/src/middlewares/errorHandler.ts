import { Request, Response, NextFunction } from "express";
import multer from "multer";
import {
  MAX_IMAGE_FILE_SIZE_MB,
  MAX_INCOME_FILE_SIZE_MB,
} from "../utils/multer";

import { responseHandler as ResponseHandler } from "../utils/responseHandler";

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      // 🔍 Beda route bisa punya limit beda
      const isIncomeUpload = req.originalUrl.includes("income");
      
      const limitMB = isIncomeUpload
        ? MAX_INCOME_FILE_SIZE_MB
        : MAX_IMAGE_FILE_SIZE_MB;

      return ResponseHandler.bad(
        {},
        res,
        `File size should not exceed ${limitMB} MB`
      );
    }

    return ResponseHandler.bad({}, res, err.message);
  }

  if (err) {
    return ResponseHandler.error(err, res, err.message || "Internal Server Error");
  }

  next();
}
