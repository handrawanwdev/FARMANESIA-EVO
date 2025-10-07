import { Request, Response, NextFunction } from "express";
import multer from "multer";

export function multerErrorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof multer.MulterError) {
    // ✅ Tangani error khusus dari multer
    switch (err.code) {
      case "LIMIT_FILE_SIZE":
        return res.status(400).json({
          error: "Ukuran file terlalu besar. Maksimal 10MB.",
        });
      case "LIMIT_UNEXPECTED_FILE":
        return res.status(400).json({
          error: "Terlalu banyak file yang diupload atau field tidak sesuai.",
        });
      default:
        return res.status(400).json({ error: `Upload error: ${err.message}` });
    }
  }

  // ✅ Tangani error umum (non-multer)
  if (err) {
    console.error("🔥 Server Error:", err);
    return res.status(500).json({ error: err.message || "Internal Server Error" });
  }

  next();
}
