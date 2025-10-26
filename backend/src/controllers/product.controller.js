import ProductModel from '../models/product.model.js';
import ShopModel from '../models/shop.model.js';

const createProductController = async (req, res) => {
  const ownerId = req.user.id;
  const { shopId, name, category, price, images = [], trialAvailable, trialType } = req.body;

  const shop = await ShopModel.findOne({ _id: shopId, ownerId });

  if (!shop) {
    return res.status(403).json({ message: 'You can only add products to your own shop' });
  }

  const product = await ProductModel.create({
    shopId,
    name,
    category,
    price,
    images,
    trialAvailable,
    trialType: trialAvailable ? trialType ?? null : null,
  });

  return res.status(201).json({
    message: 'Product created successfully',
    product,
  });
};

const getShopProductsController = async (req, res) => {
  const { shopId } = req.params;

  const products = await ProductModel.find({ shopId }).sort({ createdAt: -1 });

  return res.json({ products });
};

export { createProductController, getShopProductsController };
