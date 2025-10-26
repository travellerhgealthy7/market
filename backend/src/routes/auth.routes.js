import { Router } from 'express';
import { body } from 'express-validator';
import {
  sendOtpController,
  verifyOtpController,
  updateProfileController,
} from '../controllers/auth.controller.js';
import authenticate from '../middleware/auth.middleware.js';
import validateRequest from '../middleware/validation.middleware.js';

const router = Router();

router.post(
  '/send-otp',
  [
    body('mobile')
      .trim()
      .notEmpty()
      .withMessage('Mobile number is required')
      .isLength({ min: 6, max: 20 })
      .withMessage('Mobile number length is invalid'),
  ],
  validateRequest,
  sendOtpController
);

router.post(
  '/verify-otp',
  [
    body('mobile')
      .trim()
      .notEmpty()
      .withMessage('Mobile number is required'),
    body('otp')
      .trim()
      .notEmpty()
      .withMessage('OTP is required')
      .isLength({ min: 4, max: 6 })
      .withMessage('OTP length is invalid'),
  ],
  validateRequest,
  verifyOtpController
);

router.post(
  '/update-profile',
  authenticate,
  [
    body('userType')
      .trim()
      .isIn(['buyer', 'seller', 'delivery'])
      .withMessage('User type is invalid'),
    body('profile').notEmpty().withMessage('Profile data is required'),
    body('profile.fullName')
      .trim()
      .notEmpty()
      .withMessage('Full name is required'),
    body('profile.avatarUrl')
      .optional({ nullable: true })
      .isString()
      .withMessage('Avatar URL must be a string'),
    body('profile.address')
      .optional({ nullable: true })
      .isObject()
      .withMessage('Address must be an object'),
    body('profile.address.latitude')
      .optional({ nullable: true })
      .isFloat({ min: -90, max: 90 })
      .withMessage('Latitude must be between -90 and 90'),
    body('profile.address.longitude')
      .optional({ nullable: true })
      .isFloat({ min: -180, max: 180 })
      .withMessage('Longitude must be between -180 and 180'),
    body('profile.preferences')
      .optional({ nullable: true })
      .isObject()
      .withMessage('Preferences must be an object'),
    body('profile.preferences.categories')
      .optional({ nullable: true })
      .isArray()
      .withMessage('Preference categories must be an array'),
    body('profile.preferences.categories.*')
      .optional({ nullable: true })
      .isString()
      .withMessage('Each preference category must be a string'),
    body('profile.sellerDetails')
      .optional({ nullable: true })
      .isObject()
      .withMessage('Seller details must be an object'),
    body('profile.sellerDetails.shopName')
      .optional({ nullable: true })
      .isString()
      .withMessage('Shop name must be a string'),
    body('profile.sellerDetails.businessRegistrationNumber')
      .optional({ nullable: true })
      .isString()
      .withMessage('Business registration number must be a string'),
    body('profile.sellerDetails.deliveryRadius')
      .optional({ nullable: true })
      .isFloat({ min: 0, max: 50 })
      .withMessage('Delivery radius must be between 0 and 50 km'),
    body('profile.sellerDetails')
      .custom((value, { req }) => {
        if (req.body.userType === 'seller') {
          if (!value) {
            throw new Error('Seller details are required for seller accounts');
          }
          if (!value.shopName) {
            throw new Error('Shop name is required for sellers');
          }
        }
        return true;
      }),
  ],
  validateRequest,
  updateProfileController
);

export default router;
