import { Router } from 'express';
import {
  getDashboardStats,
  getUsers,
  addUser,
  getStores,
  addStore,
} from '../controllers/admin.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';
import { validateBody } from '../middleware/validate.js';
import { adminAddUserSchema, addStoreSchema } from '../validators/schemas.js';

const router = Router();

// Protect all admin routes with JWT and ADMIN role
router.use(authenticate, requireRole('ADMIN'));

router.get('/stats', getDashboardStats);
router.get('/users', getUsers);
router.post('/users', validateBody(adminAddUserSchema), addUser);
router.get('/stores', getStores);
router.post('/stores', validateBody(addStoreSchema), addStore);

export default router;
