import { Router } from 'express';
import {
  answerExpertQuery,
  createExpertQuery,
  getExpertQueries,
  getExpertQueryById,
  getMyExpertQueries,
} from '../controllers/expertQueryController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

// Farmer endpoints
router.post('/', authorizeRoles('farmer'), createExpertQuery);
router.get('/my', authorizeRoles('farmer'), getMyExpertQueries);

// Agricultural Expert endpoints
router.get('/expert', authorizeRoles('expert'), getExpertQueries);
router.patch('/:id/answer', authorizeRoles('expert'), answerExpertQuery);

// Shared read (ownership checked in controller for farmers)
router.get('/:id', authorizeRoles('farmer', 'expert'), getExpertQueryById);

export default router;
