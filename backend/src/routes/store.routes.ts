import { Router } from 'express';
import { getStores, getStoreById } from '../controllers/store.controller.js';
import { optionalAuthenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuthenticate, getStores);
router.get('/:id', optionalAuthenticate, getStoreById);

export default router;
