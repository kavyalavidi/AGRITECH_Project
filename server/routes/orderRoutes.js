import { Router } from 'express';
import {
  cancelMyOrder,
  createOrderFromCart,
  getMyOrderById,
  getMyOrders,
} from '../controllers/orderController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { BUYER_ROLES } from '../utils/roles.js';

const router = Router();

router.use(protect, authorizeRoles(...BUYER_ROLES));

router.post('/', createOrderFromCart);
router.get('/my', getMyOrders);
router.get('/:id', getMyOrderById);
router.patch('/:id/cancel', cancelMyOrder);

export default router;
