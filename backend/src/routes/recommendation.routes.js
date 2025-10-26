import { Router } from 'express';
import authenticate from '../middleware/auth.middleware.js';
import { getUserRecommendationsController } from '../controllers/recommendation.controller.js';

const router = Router();

router.get('/', authenticate, getUserRecommendationsController);

export default router;
