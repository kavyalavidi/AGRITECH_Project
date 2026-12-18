import { Router } from 'express';
import {
  getAgriInfoById,
  getAgriInfoItems,
  getCropRecommendations,
} from '../controllers/agriInfoController.js';

const router = Router();

router.get('/', getAgriInfoItems);
router.get('/recommendations', getCropRecommendations);
router.get('/:id', getAgriInfoById);

export default router;
