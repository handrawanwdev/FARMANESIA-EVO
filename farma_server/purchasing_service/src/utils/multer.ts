import crypto from "crypto";
import path from "path";
import multer, { FileFilterCallback, StorageEngine } from "multer";
import { Request } from "express";

// const MAX_FILE_SIZE_KB = 10240/2; // 5 MB
const ALLOWED_MIME_TYPES = ["image/png", "image/jpg", "image/jpeg", "image/webp"];

function buildFileFilter() {
  return (
    req: Request,
    file: Express.Multer.File,
    callback: FileFilterCallback
  ) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      // Cast to any to bypass strict TS
      return callback(
        new Error("File : Only images are allowed") as any,
        false
      );
    }
    callback(null, true);
  };
}

function buildStorage(prefix: string): StorageEngine {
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
      const ext = file.originalname.split(".").pop() || "jpg";
      const randomHex = crypto.randomBytes(16).toString("hex");
      const mimetype = crypto
        .createHash("md5")
        .update(file.mimetype)
        .digest("hex");
      const hash = crypto
        .createHash("md5")
        .update(`${prefix}_${randomHex}`)
        .digest("hex");
      cb(null, `${hash}-${mimetype}.${ext}`);
    },
  });
}

const upload_image = multer({
  storage: buildStorage("avatar"),
  fileFilter: buildFileFilter(),
  limits: { fileSize: 10240 * 1024 },
});

export default {
  upload_image,
  buildFileFilter,
  buildStorage,
};
