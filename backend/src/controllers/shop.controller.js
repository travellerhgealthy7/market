import ShopModel from '../models/shop.model.js';

const registerShopController = async (req, res) => {
  const ownerId = req.user.id;
  const {
    name,
    location,
    deliveryEnabled = false,
    deliveryRadius = 0,
    shopType = 'products',
    services = [],
  } = req.body;

  const { lat, lng, address } = location;

  const shop = await ShopModel.create({
    ownerId,
    name,
    location: {
      type: 'Point',
      coordinates: [lng, lat],
      address,
    },
    deliveryEnabled,
    deliveryRadius,
    shopType,
    services,
  });

  return res.status(201).json({
    message: 'Shop registered successfully',
    shop,
  });
};

const getNearbyShopsController = async (req, res) => {
  const { lat, lng, radius = 5 } = req.query;

  const latitude = Number(lat);
  const longitude = Number(lng);
  const radiusKm = Number(radius);

  const shops = await ShopModel.aggregate([
    {
      $geoNear: {
        near: {
          type: 'Point',
          coordinates: [longitude, latitude],
        },
        distanceField: 'distanceInMeters',
        maxDistance: radiusKm * 1000,
        spherical: true,
      },
    },
    { $limit: 50 },
  ]);

  return res.json({ shops });
};

export { registerShopController, getNearbyShopsController };
