import crypto from "crypto";
import path from "path";
import multer, { FileFilterCallback, StorageEngine } from "multer";
import { Request } from "express";

const ALLOWED_MIME_TYPES = [
  "image/png",
  "image/jpg",
  "image/jpeg",
  "image/webp",
];

export function buildFileFilter() {
  return (
    _req: Request,
    file: Express.Multer.File,
    callback: FileFilterCallback
  ) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return callback(new Error("File: Only images are allowed") as any, false);
    }
    return callback(null, true);
  };
}

export function buildStorage(prefix: string): StorageEngine {
  return multer.diskStorage({
    destination: (
      _req: Request,
      _file: Express.Multer.File,
      cb: (error: Error | null, destination: string) => void
    ) => {
      const basePath = path.join(__dirname, "..", "uploaded");
      cb(null, basePath);
    },
    filename: (
      _req: Request,
      file: Express.Multer.File,
      cb: (error: Error | null, filename: string) => void
    ) => {
      const ext = path.extname(file.originalname) || ".jpg";
      const randomHex = crypto.randomBytes(16).toString("hex");

      const mimetypeHash = crypto
        .createHash("md5")
        .update(file.mimetype)
        .digest("hex");

      const prefixHash = crypto
        .createHash("md5")
        .update(`${prefix}_${randomHex}`)
        .digest("hex");

      const filename = `${prefixHash}-${mimetypeHash}${ext}`;
      cb(null, filename);
    },
  });
}

export const uploadImage = multer({
  storage: buildStorage("avatar"),
  fileFilter: buildFileFilter(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});
