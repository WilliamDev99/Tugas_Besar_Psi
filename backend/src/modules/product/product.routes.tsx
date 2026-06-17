import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { ProductController } from './product.controller';
import { validateRequest } from '../../middleware/validate.middleware';
import { authenticateJWT } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { createProductSchema, updateProductSchema, productQuerySchema } from './product.dto';
import { Role } from '@prisma/client';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './uploads');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only images (.jpg, .jpeg, .png, .webp) are allowed!'));
  },
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
});

const router = Router();
const controller = new ProductController();

router.get('/', authenticateJWT, requireRole([Role.ADMIN, Role.KASIR]), validateRequest(productQuerySchema), controller.getAll);
router.get('/:id', authenticateJWT, requireRole([Role.ADMIN, Role.KASIR]), controller.getById);

// Admin and Manager can create, update and delete products
router.post(
  '/',
  authenticateJWT,
  requireRole([Role.ADMIN]),
  upload.single('image'),
  validateRequest(createProductSchema),
  controller.create
);

router.put(
  '/:id',
  authenticateJWT,
  requireRole([Role.ADMIN]),
  upload.single('image'),
  validateRequest(updateProductSchema),
  controller.update
);

router.delete(
  '/:id',
  authenticateJWT,
  requireRole([Role.ADMIN]),
  controller.delete
);

export default router;
