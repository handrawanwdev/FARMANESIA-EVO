import crypto from "crypto";
import path from "path";
import multer, { FileFilterCallback, StorageEngine } from "multer";
import { Request } from "express";

// ==============================
// ⚙️ Konstanta konfigurasi upload
// ==============================
export const MAX_IMAGE_FILE_SIZE_MB = 1;     // Limit avatar 1 MB
export const MAX_INCOME_FILE_SIZE_MB = 1.5;  // Limit income upload 1.5 MB
export const MAX_EXPENSE_FILE_SIZE_MB = 1.5; // Limit expense upload 1.5 MB

const ALLOWED_MIME_TYPES = [
  "image/png",
  "image/jpg",
  "image/jpeg",
  "image/webp",
  "application/pdf"
];

// ==============================
// 🧩 Filter MIME Type
// ==============================
function buildFileFilter() {
  return (
    req: Request,
    file: Express.Multer.File,
    callback: FileFilterCallback
  ) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return callback(
        new Error("File : Only images or PDF are allowed") as any,
        false
      );
    }
    callback(null, true);
  };
}

// ==============================
// 🗂️ Storage Engine Generator
// ==============================
function buildStorage(prefix: string): StorageEngine {
  return multer.diskStorage({
    destination: (_req, _file, cb) => {
      const basePath = path.join(__dirname, "..", "uploaded");
      cb(null, basePath);
    },
    filename: (_req, file, cb) => {
      const ext = file.originalname.split(".").pop() || "jpg";
      const randomHex = crypto.randomBytes(16).toString("hex");
      const mimetypeHash = crypto.createHash("md5").update(file.mimetype).digest("hex");
      const prefixHash = crypto.createHash("md5").update(`${prefix}_${randomHex}`).digest("hex");
      cb(null, `${prefixHash}-${mimetypeHash}.${ext}`);
    },
  });
}

// ==============================
// 📸 Upload Middleware
// ==============================
const upload_image = multer({
  storage: buildStorage("avatar"),
  fileFilter: buildFileFilter(),
  limits: { fileSize: MAX_IMAGE_FILE_SIZE_MB * 1024 * 1024 },
});

const income_upload = multer({
  storage: buildStorage("income"),
  fileFilter: buildFileFilter(),
  limits: { fileSize: MAX_INCOME_FILE_SIZE_MB * 1024 * 1024 },
});

const expense_upload = multer({
  storage: buildStorage("expense"),
  fileFilter: buildFileFilter(),
  limits: { fileSize: MAX_EXPENSE_FILE_SIZE_MB * 1024 * 1024 },
});

export { upload_image, income_upload, expense_upload };
