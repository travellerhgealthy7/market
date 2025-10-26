import mongoose from 'mongoose';

const shopSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
      },
      coordinates: {
        type: [Number],
        required: true,
      },
      address: {
        type: String,
        trim: true,
      },
    },
    deliveryEnabled: {
      type: Boolean,
      default: false,
    },
    deliveryRadius: {
      type: Number,
      default: 0,
    },
    shopType: {
      type: String,
      enum: ['products', 'services', 'hybrid'],
      default: 'products',
    },
    ratings: {
      average: {
        type: Number,
        default: 0,
      },
      count: {
        type: Number,
        default: 0,
      },
    },
    services: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

shopSchema.index({ location: '2dsphere' });

const ShopModel = mongoose.model('Shop', shopSchema);

export default ShopModel;
