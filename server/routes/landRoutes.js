import { Router } from 'express';
import {
  createLand,
  deleteLand,
  getLandownerLandById,
  getMyLands,
  getPublicLandById,
  getPublicLands,
  updateLand,
} from '../controllers/landController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { handleLandImageUpload } from '../middleware/uploadMiddleware.js';

const router = Router();

// Public land leasing marketplace routes
router.get('/', getPublicLands);
router.get('/public/:id', getPublicLandById);

// Landowner-only land management routes
router.use(protect, authorizeRoles('landowner'));

router.post('/', handleLandImageUpload, createLand);
router.get('/my', getMyLands);
router.get('/:id', getLandownerLandById);
router.put('/:id', handleLandImageUpload, updateLand);
router.delete('/:id', deleteLand);

export default router;
