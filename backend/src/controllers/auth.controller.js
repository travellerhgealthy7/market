import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import OtpModel from '../models/otp.model.js';
import UserModel from '../models/user.model.js';

const generateOtp = () => crypto.randomInt(100000, 999999).toString();

const sendOtpController = async (req, res) => {
  const { mobile } = req.body;

  if (!mobile) {
    return res.status(400).json({ message: 'Mobile number is required' });
  }

  const now = Date.now();
  const existingOtp = await OtpModel.findOne({ mobile }).sort({ createdAt: -1 });

  if (
    existingOtp &&
    existingOtp.lastSentAt &&
    now - existingOtp.lastSentAt.getTime() < env.otpResendIntervalSeconds * 1000
  ) {
    const retryAfter = Math.ceil(
      (env.otpResendIntervalSeconds * 1000 - (now - existingOtp.lastSentAt.getTime())) / 1000
    );
    return res.status(429).json({
      message: 'OTP recently sent. Please wait before requesting another.',
      retryAfter,
    });
  }

  const code = generateOtp();
  const expiresAt = new Date(now + env.otpExpiryMinutes * 60 * 1000);

  await OtpModel.create({ mobile, code, expiresAt, lastSentAt: new Date(now) });

  // TODO: integrate with SMS provider

  return res.json({
    message: 'OTP sent successfully to mobile number',
    devPreview: env.nodeEnv !== 'production' ? code : undefined,
  });
};

const verifyOtpController = async (req, res) => {
  const { mobile, otp } = req.body;

  if (!mobile || !otp) {
    return res.status(400).json({ message: 'Mobile number and OTP are required' });
  }

  const otpRecord = await OtpModel.findOne({ mobile }).sort({ createdAt: -1 });

  if (!otpRecord) {
    return res.status(400).json({ message: 'No OTP request found for this mobile number' });
  }

  if (otpRecord.expiresAt.getTime() < Date.now()) {
    return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
  }

  if (otpRecord.code !== otp) {
    otpRecord.attemptCount += 1;
    await otpRecord.save();
    return res.status(400).json({ message: 'Invalid OTP provided' });
  }

  await OtpModel.deleteMany({ mobile });

  const user = await UserModel.findOneAndUpdate(
    { mobile },
    { $setOnInsert: { mobile } },
    { upsert: true, new: true }
  );

  const token = jwt.sign({ id: user._id, mobile: user.mobile }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

  return res.json({
    message: 'OTP verified successfully',
    token,
    user: {
      id: user._id,
      mobile: user.mobile,
      userType: user.userType,
      isProfileComplete: user.isProfileComplete,
    },
  });
};

const updateProfileController = async (req, res) => {
  const { user } = req;
  const { userType, profile } = req.body;

  if (!userType || !profile) {
    return res
      .status(400)
      .json({ message: 'User type and profile data are required' });
  }

  const updatedUser = await UserModel.findByIdAndUpdate(
    user.id,
    {
      userType,
      profile,
      isProfileComplete: true,
      lastProfileCompletedAt: new Date(),
    },
    { new: true }
  );

  if (!updatedUser) {
    return res.status(404).json({ message: 'User not found' });
  }

  return res.json({
    message: 'Profile updated successfully',
    user: {
      id: updatedUser._id,
      mobile: updatedUser.mobile,
      userType: updatedUser.userType,
      profile: updatedUser.profile,
      isProfileComplete: updatedUser.isProfileComplete,
      lastProfileCompletedAt: updatedUser.lastProfileCompletedAt,
    },
  });
};

export { sendOtpController, verifyOtpController, updateProfileController };
