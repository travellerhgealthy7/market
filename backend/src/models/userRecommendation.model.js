import mongoose from 'mongoose';

const shopScoreSchema = new mongoose.Schema(
  {
    shopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shop',
      required: true,
    },
    score: {
      type: Number,
      default: 0,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { _id: false }
);

const userRecommendationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    shopScores: {
      type: [shopScoreSchema],
      default: [],
    },
    lastComputedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const UserRecommendationModel = mongoose.model('UserRecommendation', userRecommendationSchema);

export default UserRecommendationModel;
