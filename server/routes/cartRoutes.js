import { Router } from 'express';
import {
  addToCart,
  clearCart,
  getCart,
  removeFromCart,
  updateCartItemQuantity,
} from '../controllers/cartController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { BUYER_ROLES } from '../utils/roles.js';

const router = Router();

// Buyer cart functionality is strictly restricted to authenticated buyer roles.
router.use(protect, authorizeRoles(...BUYER_ROLES));

router.get('/', getCart);
router.post('/', addToCart);
router.put('/:productId', updateCartItemQuantity);
router.delete('/:productId', removeFromCart);
router.delete('/', clearCart);

export default router;
