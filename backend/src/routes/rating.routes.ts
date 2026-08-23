import { Router } from 'express';
import { submitOrUpdateRating, getMyRatings } from '../controllers/rating.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { submitRatingSchema } from '../validators/schemas.js';

const router = Router();

router.post('/submit', authenticate, validateBody(submitRatingSchema), submitOrUpdateRating);
router.get('/my-ratings', authenticate, getMyRatings);

export default router;
