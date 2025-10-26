import mongoose from 'mongoose';
import OrderModel from '../models/order.model.js';
import ProductModel from '../models/product.model.js';
import ShopModel from '../models/shop.model.js';
import { cascadeOrderNotifications } from '../services/notification.service.js';
import { assignOrderToPartner } from '../services/deliveryPartner.service.js';
import { publishDomainEvent } from '../services/analytics.service.js';

const buildPasalCascade = async (shop) => {
  if (!shop.location?.coordinates) {
    return { nearestPasals: [], backupPasals: [] };
  }

  const [lng, lat] = shop.location.coordinates;

  const neighbors = await ShopModel.aggregate([
    {
      $geoNear: {
        near: { type: 'Point', coordinates: [lng, lat] },
        distanceField: 'distanceInMeters',
        query: { _id: { $ne: shop._id } },
        spherical: true,
      },
    },
    { $limit: 6 },
    {
      $project: {
        ownerId: 1,
        name: 1,
        distanceInMeters: 1,
        deliveryEnabled: 1,
      },
    },
  ]);

  const nearest = neighbors.slice(0, 3).map((entry) => ({
    _id: entry._id,
    ownerId: entry.ownerId,
    distanceInMeters: entry.distanceInMeters,
    deliveryEnabled: entry.deliveryEnabled,
  }));

  const backups = neighbors.slice(3).map((entry) => ({
    _id: entry._id,
    ownerId: entry.ownerId,
    distanceInMeters: entry.distanceInMeters,
    deliveryEnabled: entry.deliveryEnabled,
  }));

  return { nearestPasals: nearest, backupPasals: backups };
};

const createOrderController = async (req, res) => {
  const buyerId = req.user.id;
  const { shopId, items, deliveryType, trialPreference = null } = req.body;

  if (!mongoose.Types.ObjectId.isValid(shopId)) {
    return res.status(400).json({ message: 'Invalid shop ID' });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'At least one item is required' });
  }

  const shop = await ShopModel.findById(shopId);

  if (!shop) {
    return res.status(404).json({ message: 'Shop not found' });
  }

  const productIds = items.map((item) => item.productId);

  const products = await ProductModel.find({
    _id: { $in: productIds },
    shopId,
  }).lean();

  if (products.length !== items.length) {
    return res.status(400).json({ message: 'One or more products are invalid for this shop' });
  }

  const orderItems = items.map((item) => {
    const product = products.find((p) => p._id.toString() === item.productId);

    return {
      productId: product._id,
      quantity: item.quantity,
      price: product.price,
    };
  });

  const order = await OrderModel.create({
    buyerId,
    shopId,
    items: orderItems,
    deliveryType,
    trialPreference,
    status: 'pending',
  });

  const { nearestPasals, backupPasals } = await buildPasalCascade(shop);
  await cascadeOrderNotifications({ order, nearestPasals, backupPasals });
  await publishDomainEvent({
    type: 'order.created',
    userId: buyerId,
    payload: {
      orderId: order._id,
      shopId: shop._id,
      deliveryType,
      items: orderItems,
    },
  });

  return res.status(201).json({
    message: 'Order created successfully',
    order,
  });
};

const getUserOrdersController = async (req, res) => {
  const buyerId = req.user.id;

  const orders = await OrderModel.find({ buyerId })
    .populate('shopId', 'name')
    .populate('items.productId', 'name price')
    .sort({ createdAt: -1 });

  return res.json({ orders });
};

const updateOrderStatusController = async (req, res) => {
  const { orderId } = req.params;
  const { status, partnerId } = req.body;

  if (!['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status value' });
  }

  let order;

  if (status === 'in_progress' && partnerId) {
    order = await assignOrderToPartner({ orderId, partnerId });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    await publishDomainEvent({
      type: 'order.assigned',
      userId: req.user.id,
      payload: { orderId, partnerId },
    });
  } else if (status === 'in_progress' && !partnerId) {
    return res.status(400).json({ message: 'partnerId is required when setting status to in_progress' });
  } else {
    order = await OrderModel.findByIdAndUpdate(
      orderId,
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    await publishDomainEvent({
      type: 'order.status_changed',
      userId: req.user.id,
      payload: { orderId, status },
    });
  }

  return res.json({
    message: 'Order status updated',
    order,
  });
};

export { createOrderController, getUserOrdersController, updateOrderStatusController };
