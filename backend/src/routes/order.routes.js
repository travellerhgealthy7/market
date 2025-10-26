import { Router } from 'express';
import { body } from 'express-validator';
import {
  createOrderController,
  getUserOrdersController,
  updateOrderStatusController,
} from '../controllers/order.controller.js';
import authenticate from '../middleware/auth.middleware.js';
import validateRequest from '../middleware/validation.middleware.js';

const router = Router();

router.post(
  '/',
  authenticate,
  [
    body('shopId').notEmpty().withMessage('Shop ID is required'),
    body('deliveryType')
      .isIn(['home_delivery', 'shop_trial'])
      .withMessage('Invalid delivery type'),
    body('trialPreference')
      .optional({ nullable: true })
      .isIn(['virtual', 'home', 'shop', null])
      .withMessage('Invalid trial preference'),
    body('items')
      .isArray({ min: 1 })
      .withMessage('At least one order item is required'),
    body('items.*.productId')
      .notEmpty()
      .withMessage('Product ID is required for each item'),
    body('items.*.quantity')
      .isInt({ min: 1 })
      .withMessage('Quantity must be at least 1'),
  ],
  validateRequest,
  createOrderController
);

router.get('/', authenticate, getUserOrdersController);

router.patch(
  '/:orderId/status',
  authenticate,
  [
    body('status')
      .isIn(['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'])
      .withMessage('Invalid status value'),
    body('partnerId')
      .optional({ nullable: true })
      .isString()
      .withMessage('partnerId must be a string'),
  ],
  validateRequest,
  updateOrderStatusController
);

export default router;
