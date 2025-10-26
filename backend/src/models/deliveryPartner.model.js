import mongoose from 'mongoose';

const deliveryPartnerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'active', 'inactive'],
      default: 'pending',
    },
    serviceAreas: {
      type: [
        {
          type: {
            type: String,
            enum: ['Polygon'],
            required: true,
          },
          coordinates: {
            type: [[[Number]]],
            required: true,
          },
        },
      ],
      default: [],
    },
    contact: {
      phone: String,
      email: String,
    },
  },
  {
    timestamps: true,
  }
);

deliveryPartnerSchema.index({ 'serviceAreas': '2dsphere' });

const DeliveryPartnerModel = mongoose.model('DeliveryPartner', deliveryPartnerSchema);

export default DeliveryPartnerModel;
