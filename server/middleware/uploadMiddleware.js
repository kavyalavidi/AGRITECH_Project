import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const UPLOADS_ROOT = path.resolve(__dirname, '../uploads');
export const PRODUCT_UPLOADS_DIR = path.join(UPLOADS_ROOT, 'products');
export const LAND_UPLOADS_DIR = path.join(UPLOADS_ROOT, 'lands');

fs.mkdirSync(PRODUCT_UPLOADS_DIR, { recursive: true });
fs.mkdirSync(LAND_UPLOADS_DIR, { recursive: true });

const ALLOWED_MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function createDiskStorage(targetDir, prefix) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, targetDir);
    },
    filename: (_req, file, cb) => {
      const ext = ALLOWED_MIME_TO_EXT[file.mimetype] || '.jpg';
      const uniqueSuffix = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
      cb(null, `${prefix}-${uniqueSuffix}${ext}`);
    },
  });
}

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const isValidMime = Object.prototype.hasOwnProperty.call(
    ALLOWED_MIME_TO_EXT,
    file.mimetype
  );
  const isValidExt = ALLOWED_EXTENSIONS.has(ext);

  if (!isValidMime || !isValidExt) {
    const err = new multer.MulterError('LIMIT_UNEXPECTED_FILE', file.fieldname);
    err.message =
      'Only JPG, JPEG, PNG, and WEBP image files are allowed.';
    return cb(err);
  }

  return cb(null, true);
}

function formatMulterUploadError(err, res) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'Image file size must not exceed 5 MB.',
      });
    }

    if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: err.message || 'Too many or unexpected image files uploaded.',
      });
    }

    return res.status(400).json({
      success: false,
      message: err.message || 'Invalid image upload.',
    });
  }

  return res.status(400).json({
    success: false,
    message: 'Failed to process uploaded image.',
  });
}

const uploadSingleProductImage = multer({
  storage: createDiskStorage(PRODUCT_UPLOADS_DIR, 'product'),
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
}).single('image');

const uploadLandImages = multer({
  storage: createDiskStorage(LAND_UPLOADS_DIR, 'land'),
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 5,
  },
}).fields([
  { name: 'images', maxCount: 5 },
  { name: 'image', maxCount: 1 },
]);

/**
 * Middleware that handles single product image upload (field name: "image")
 * and converts Multer validation errors into clean 400 JSON responses.
 */
export function handleProductImageUpload(req, res, next) {
  uploadSingleProductImage(req, res, (err) => {
    if (!err) {
      return next();
    }
    return formatMulterUploadError(err, res);
  });
}

/**
 * Middleware that handles up to 5 land photograph uploads (field "images" or single "image").
 */
export function handleLandImageUpload(req, res, next) {
  uploadLandImages(req, res, (err) => {
    if (!err) {
      const multi = req.files?.images || [];
      const single = req.files?.image || [];
      req.uploadedLandFiles = [...multi, ...single].slice(0, 5);
      return next();
    }
    return formatMulterUploadError(err, res);
  });
}

function deleteLocalImageInDir(imagePath, publicPrefix, targetDir) {
  if (!imagePath || !imagePath.startsWith(publicPrefix)) {
    return;
  }

  const filename = path.basename(imagePath);
  const resolvedPath = path.resolve(targetDir, filename);

  if (!resolvedPath.startsWith(targetDir)) {
    return;
  }

  if (fs.existsSync(resolvedPath)) {
    fs.unlinkSync(resolvedPath);
  }
}

/**
 * Safely deletes a locally uploaded product image if it exists inside PRODUCT_UPLOADS_DIR.
 */
export function deleteLocalProductImage(imagePath) {
  deleteLocalImageInDir(imagePath, '/uploads/products/', PRODUCT_UPLOADS_DIR);
}

/**
 * Safely deletes a locally uploaded land image if it exists inside LAND_UPLOADS_DIR.
 */
export function deleteLocalLandImage(imagePath) {
  deleteLocalImageInDir(imagePath, '/uploads/lands/', LAND_UPLOADS_DIR);
}
