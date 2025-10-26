import { Router } from 'express';
import { body } from 'express-validator';
import authenticate from '../middleware/auth.middleware.js';
import validateRequest from '../middleware/validation.middleware.js';
import { logInteractionController, logInteractionBatchController } from '../controllers/interaction.controller.js';

const router = Router();

router.post(
  '/',
  authenticate,
  [
    body('eventType').trim().notEmpty().withMessage('eventType is required'),
    body('metadata').optional({ nullable: true }).isObject().withMessage('metadata must be an object'),
    body('occurredAt').optional().isISO8601().withMessage('occurredAt must be an ISO8601 timestamp'),
    body('sessionId').optional().isString().withMessage('sessionId must be a string'),
  ],
  validateRequest,
  logInteractionController
);

router.post(
  '/batch',
  authenticate,
  [
    body('events').isArray({ min: 1 }).withMessage('events must be a non-empty array'),
    body('events.*.eventType')
      .trim()
      .notEmpty()
      .withMessage('eventType is required for each event'),
  ],
  validateRequest,
  logInteractionBatchController
);

export default router;
