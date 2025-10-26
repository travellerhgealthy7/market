import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  registerDeliveryPartnerController,
  updateDeliveryPartnerStatusController,
  listDeliveryPartnersController,
  assignDeliveryOrderController,
} from '../controllers/deliveryPartner.controller.js';
import authenticate from '../middleware/auth.middleware.js';
import validateRequest from '../middleware/validation.middleware.js';

const router = Router();

router.post(
  '/register',
  authenticate,
  [
    body('userId').notEmpty().withMessage('userId is required'),
    body('name').notEmpty().withMessage('name is required'),
    body('contact').optional().isObject(),
  ],
  validateRequest,
  registerDeliveryPartnerController
);

router.patch(
  '/:partnerId/status',
  authenticate,
  [
    param('partnerId').notEmpty().withMessage('partnerId is required'),
    body('status')
      .isIn(['pending', 'active', 'inactive'])
      .withMessage('Invalid status value'),
  ],
  validateRequest,
  updateDeliveryPartnerStatusController
);

router.get('/', authenticate, listDeliveryPartnersController);

router.post(
  '/assign',
  authenticate,
  [
    body('orderId').notEmpty().withMessage('orderId is required'),
    body('partnerId').notEmpty().withMessage('partnerId is required'),
  ],
  validateRequest,
  assignDeliveryOrderController
);

export default router;
