import { Router } from 'express';
import { body, query } from 'express-validator';
import {
  registerShopController,
  getNearbyShopsController,
} from '../controllers/shop.controller.js';
import authenticate from '../middleware/auth.middleware.js';
import validateRequest from '../middleware/validation.middleware.js';

const router = Router();

router.post(
  '/register',
  authenticate,
  [
    body('name').trim().notEmpty().withMessage('Shop name is required'),
    body('location.lat')
      .notEmpty()
      .withMessage('Latitude is required')
      .isFloat({ min: -90, max: 90 })
      .withMessage('Latitude must be valid'),
    body('location.lng')
      .notEmpty()
      .withMessage('Longitude is required')
      .isFloat({ min: -180, max: 180 })
      .withMessage('Longitude must be valid'),
    body('deliveryEnabled').optional().isBoolean(),
    body('deliveryRadius').optional().isFloat({ min: 0 }),
    body('shopType')
      .optional()
      .isIn(['products', 'services', 'hybrid'])
      .withMessage('Invalid shop type'),
    body('services').optional().isArray(),
  ],
  validateRequest,
  registerShopController
);

router.get(
  '/nearby',
  [
    query('lat')
      .notEmpty()
      .withMessage('Latitude is required')
      .isFloat({ min: -90, max: 90 })
      .withMessage('Latitude must be valid'),
    query('lng')
      .notEmpty()
      .withMessage('Longitude is required')
      .isFloat({ min: -180, max: 180 })
      .withMessage('Longitude must be valid'),
    query('radius')
      .optional()
      .isFloat({ min: 0.5, max: 50 })
      .withMessage('Radius must be between 0.5km and 50km'),
  ],
  validateRequest,
  getNearbyShopsController
);

export default router;
