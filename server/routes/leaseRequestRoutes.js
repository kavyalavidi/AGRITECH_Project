import { Router } from 'express';
import {
  createLeaseRequest,
  getLandownerLeaseRequests,
  getMyLeaseRequests,
  updateLeaseRequestStatus,
} from '../controllers/leaseRequestController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

// Farmer routes
router.post('/', authorizeRoles('farmer'), createLeaseRequest);
router.get('/my', authorizeRoles('farmer'), getMyLeaseRequests);

// Landowner routes
router.get('/landowner', authorizeRoles('landowner'), getLandownerLeaseRequests);
router.patch(
  '/:id/status',
  authorizeRoles('landowner'),
  updateLeaseRequestStatus
);

export default router;
