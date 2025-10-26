import UserRecommendationModel from '../models/userRecommendation.model.js';
import ShopModel from '../models/shop.model.js';

const getUserRecommendationsController = async (req, res) => {
  const { limit = 10 } = req.query;
  const numericLimit = Math.min(Number(limit) || 10, 50);

  const recommendation = await UserRecommendationModel.findOne({ userId: req.user.id }).lean();

  if (!recommendation || recommendation.shopScores.length === 0) {
    return res.json({ recommendations: [] });
  }

  const sortedScores = recommendation.shopScores
    .slice()
    .sort((a, b) => b.score - a.score)
    .slice(0, numericLimit);

  const shopIds = sortedScores.map((entry) => entry.shopId);
  const shops = await ShopModel.find({ _id: { $in: shopIds } })
    .select(['name', 'location', 'deliveryEnabled', 'deliveryRadius', 'ratings'])
    .lean();

  const shopMap = shops.reduce((acc, shop) => {
    acc[shop._id.toString()] = shop;
    return acc;
  }, {});

  const response = sortedScores
    .map((entry) => {
      const shop = shopMap[entry.shopId.toString()];
      if (!shop) {
        return null;
      }

      return {
        shopId: entry.shopId,
        score: entry.score,
        metadata: entry.metadata,
        shop,
      };
    })
    .filter(Boolean);

  return res.json({
    recommendations: response,
    lastComputedAt: recommendation.lastComputedAt,
  });
};

export { getUserRecommendationsController };
