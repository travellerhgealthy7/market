import { Router } from 'express';
import { body } from 'express-validator';
import { submitRatingController } from '../controllers/rating.controller.js';
import authenticate from '../middleware/auth.middleware.js';
import validateRequest from '../middleware/validation.middleware.js';

const router = Router();

router.post(
  '/',
  authenticate,
  [
    body('targetType')
      .isIn(['shop', 'product'])
      .withMessage('targetType must be shop or product'),
    body('targetId').notEmpty().withMessage('targetId is required'),
    body('score')
      .isInt({ min: 1, max: 5 })
      .withMessage('score must be between 1 and 5'),
    body('comment').optional().isString(),
    body('photos').optional().isArray(),
  ],
  validateRequest,
  submitRatingController
);

export default router;
