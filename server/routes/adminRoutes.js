import { Router } from 'express';
import {
  createAdminAgriInfo,
  deleteAdminAgriInfo,
  deleteAdminProduct,
  getAdminAgriInfo,
  getAdminDashboardStats,
  getAdminExpertQueries,
  getAdminLands,
  getAdminOrders,
  getAdminProducts,
  getAdminUsers,
  updateAdminAgriInfo,
  updateAdminAgriInfoStatus,
  updateAdminLandStatus,
  updateAdminOrderStatus,
  updateAdminProductStatus,
  updateAdminUserStatus,
} from '../controllers/adminController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = Router();

// Strictly restricted to authenticated administrators
router.use(protect, authorizeRoles('admin'));

router.get('/stats', getAdminDashboardStats);

router.get('/users', getAdminUsers);
router.patch('/users/:id/status', updateAdminUserStatus);

router.get('/products', getAdminProducts);
router.patch('/products/:id/status', updateAdminProductStatus);
router.delete('/products/:id', deleteAdminProduct);

router.get('/lands', getAdminLands);
router.patch('/lands/:id/status', updateAdminLandStatus);

router.get('/orders', getAdminOrders);
router.patch('/orders/:id/status', updateAdminOrderStatus);

router.get('/expert-queries', getAdminExpertQueries);

router.get('/agri-info', getAdminAgriInfo);
router.post('/agri-info', createAdminAgriInfo);
router.put('/agri-info/:id', updateAdminAgriInfo);
router.patch('/agri-info/:id/status', updateAdminAgriInfoStatus);
router.delete('/agri-info/:id', deleteAdminAgriInfo);

export default router;
