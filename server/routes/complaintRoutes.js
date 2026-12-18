import { Router } from 'express';
import {
  createComplaint,
  getAllComplaints,
  getComplaintById,
  getMyComplaints,
  updateComplaintStatus,
} from '../controllers/complaintController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

// Any authenticated user can submit and track their own complaints
router.post('/', createComplaint);
router.get('/my', getMyComplaints);

// Administrator-only complaint management
router.get('/', authorizeRoles('admin'), getAllComplaints);
router.patch('/:id/status', authorizeRoles('admin'), updateComplaintStatus);

// Read single complaint (ownership or admin checked in controller)
router.get('/:id', getComplaintById);

export default router;
