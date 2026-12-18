import { Router } from 'express';
import {
  getMarketplaceProductById,
  getMarketplaceProducts,
} from '../controllers/marketplaceController.js';
import {
  createProduct,
  deleteProduct,
  getFarmerProductById,
  getMyProducts,
  updateProduct,
} from '../controllers/productController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { handleProductImageUpload } from '../middleware/uploadMiddleware.js';

const router = Router();

// Public marketplace routes (Task 6): fetch active products and details
router.get('/', getMarketplaceProducts);
router.get('/public/:id', getMarketplaceProductById);

// Farmer-only product management routes (Task 5)
router.use(protect, authorizeRoles('farmer'));

router.post('/', handleProductImageUpload, createProduct);
router.get('/my', getMyProducts);
router.get('/:id', getFarmerProductById);
router.put('/:id', handleProductImageUpload, updateProduct);
router.delete('/:id', deleteProduct);

export default router;
