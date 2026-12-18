import { Router } from 'express';
import {
  createFarmerProfile,
  getFarmerProfile,
  updateFarmerProfile,
} from '../controllers/farmerProfileController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = Router();

// All farmer profile endpoints require a logged-in user with the 'farmer' role.
router.use(protect, authorizeRoles('farmer'));

router.post('/profile', createFarmerProfile);
router.get('/profile', getFarmerProfile);
router.put('/profile', updateFarmerProfile);

export default router;
