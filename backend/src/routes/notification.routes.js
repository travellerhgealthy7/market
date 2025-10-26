import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  createNotificationController,
  getUserNotificationsController,
  markNotificationReadController,
  escalateNotificationController,
  updateNotificationStatusController,
} from '../controllers/notification.controller.js';
import authenticate from '../middleware/auth.middleware.js';
import validateRequest from '../middleware/validation.middleware.js';

const router = Router();

router.post(
  '/',
  authenticate,
  [
    body('userId').notEmpty().withMessage('userId is required'),
    body('type').notEmpty().withMessage('type is required'),
    body('message').notEmpty().withMessage('message is required'),
  ],
  validateRequest,
  createNotificationController
);

router.get(
  '/user/:userId',
  authenticate,
  [param('userId').notEmpty().withMessage('userId is required')],
  validateRequest,
  getUserNotificationsController
);

router.patch(
  '/:notificationId/read',
  authenticate,
  [param('notificationId').notEmpty().withMessage('notificationId is required')],
  validateRequest,
  markNotificationReadController
);

router.post(
  '/escalate',
  authenticate,
  [
    body('eventType').trim().notEmpty().withMessage('eventType is required'),
    body('metadata').isObject().withMessage('metadata is required'),
  ],
  validateRequest,
  escalateNotificationController
);

router.patch(
  '/:notificationId/status',
  authenticate,
  [
    param('notificationId').notEmpty().withMessage('notificationId is required'),
    body('status')
      .isIn(['pending', 'delivered', 'acknowledged', 'declined'])
      .withMessage('Invalid status value'),
  ],
  validateRequest,
  updateNotificationStatusController
);

export default router;
