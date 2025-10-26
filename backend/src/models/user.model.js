import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema(
  {
    line1: { type: String, trim: true },
    line2: { type: String, trim: true },
    city: { type: String, trim: true },
    latitude: { type: Number, min: -90, max: 90 },
    longitude: { type: Number, min: -180, max: 180 },
  },
  { _id: false }
);

const preferencesSchema = new mongoose.Schema(
  {
    categories: {
      type: [String],
      default: [],
    },
  },
  { _id: false }
);

const sellerDetailsSchema = new mongoose.Schema(
  {
    shopName: { type: String, trim: true },
    businessRegistrationNumber: { type: String, trim: true },
    deliveryRadius: { type: Number, min: 0, max: 50 },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    fullName: { type: String, trim: true },
    avatarUrl: { type: String, trim: true },
    address: { type: addressSchema, default: undefined },
    preferences: { type: preferencesSchema, default: undefined },
    sellerDetails: { type: sellerDetailsSchema, default: undefined },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    mobile: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userType: {
      type: String,
      enum: ['buyer', 'seller', 'delivery'],
      default: 'buyer',
    },
    profile: {
      type: profileSchema,
      default: undefined,
    },
    isProfileComplete: {
      type: Boolean,
      default: false,
    },
    lastProfileCompletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const UserModel = mongoose.model('User', userSchema);

export default UserModel;
