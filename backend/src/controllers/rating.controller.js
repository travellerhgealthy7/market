import mongoose from 'mongoose';
import RatingModel from '../models/rating.model.js';
import ShopModel from '../models/shop.model.js';
import ProductModel from '../models/product.model.js';
import { publishDomainEvent } from '../services/analytics.service.js';

const updateAggregateRatings = async ({ targetType, targetId }) => {
  const [stats] = await RatingModel.aggregate([
    {
      $match: {
        targetType,
        targetId: new mongoose.Types.ObjectId(targetId),
      },
    },
    {
      $group: {
        _id: null,
        average: { $avg: '$score' },
        count: { $sum: 1 },
      },
    },
  ]);

  const average = stats ? Number(stats.average.toFixed(2)) : 0;
  const count = stats ? stats.count : 0;

  if (targetType === 'shop') {
    await ShopModel.findByIdAndUpdate(targetId, {
      'ratings.average': average,
      'ratings.count': count,
    });
  } else if (targetType === 'product') {
    await ProductModel.findByIdAndUpdate(targetId, {
      'individualRatings.average': average,
      'individualRatings.count': count,
    });
  }
};

const submitRatingController = async (req, res) => {
  const userId = req.user.id;
  const { targetType, targetId, score, comment, photos = [] } = req.body;

  if (!mongoose.Types.ObjectId.isValid(targetId)) {
    return res.status(400).json({ message: 'Invalid target ID' });
  }

  if (targetType === 'shop') {
    const shopExists = await ShopModel.exists({ _id: targetId });
    if (!shopExists) {
      return res.status(404).json({ message: 'Shop not found' });
    }
  } else if (targetType === 'product') {
    const productExists = await ProductModel.exists({ _id: targetId });
    if (!productExists) {
      return res.status(404).json({ message: 'Product not found' });
    }
  }

  const rating = await RatingModel.findOneAndUpdate(
    { userId, targetType, targetId },
    {
      userId,
      targetType,
      targetId,
      score,
      comment,
      photos,
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );

  await updateAggregateRatings({ targetType, targetId });

  await publishDomainEvent({
    type: 'rating.submit',
    userId,
    payload: {
      targetType,
      targetId,
      score,
    },
  });

  return res.status(201).json({
    message: 'Rating submitted successfully',
    rating,
  });
};

export { submitRatingController };
