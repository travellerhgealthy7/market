import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  createProductController,
  getShopProductsController,
} from '../controllers/product.controller.js';
import authenticate from '../middleware/auth.middleware.js';
import validateRequest from '../middleware/validation.middleware.js';

const router = Router();

router.post(
  '/',
  authenticate,
  [
    body('shopId').notEmpty().withMessage('Shop ID is required'),
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('category').trim().notEmpty().withMessage('Category is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be positive'),
    body('images').optional().isArray(),
    body('trialAvailable').optional().isBoolean(),
    body('trialType')
      .optional({ nullable: true })
      .isIn(['virtual', 'home', 'shop', null])
      .withMessage('Invalid trial type'),
  ],
  validateRequest,
  createProductController
);

router.get(
  '/shop/:shopId',
  [param('shopId').notEmpty().withMessage('Shop ID is required')],
  validateRequest,
  getShopProductsController
);

export default router;
