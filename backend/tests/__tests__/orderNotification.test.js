import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import testServer from '../utils/testServer.js';
import env from '../../src/config/env.js';
import UserModel from '../../src/models/user.model.js';
import ShopModel from '../../src/models/shop.model.js';
import ProductModel from '../../src/models/product.model.js';
import NotificationModel from '../../src/models/notification.model.js';
import DeliveryPartnerModel from '../../src/models/deliveryPartner.model.js';

const createAuthToken = async ({ mobile = '+9779811110000', userType = 'buyer' }) => {
  const user = await UserModel.create({ mobile, userType });
  const token = jwt.sign({ id: user._id, mobile: user.mobile }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

  return { user, token };
};

const createShopWithProduct = async ({ ownerMobile, coordinates }) => {
  const owner = await UserModel.create({ mobile: ownerMobile, userType: 'seller' });
  const shop = await ShopModel.create({
    ownerId: owner._id,
    name: `Shop ${ownerMobile}`,
    location: { type: 'Point', coordinates, address: 'Test City' },
    deliveryEnabled: true,
    deliveryRadius: 5,
  });

  const product = await ProductModel.create({
    shopId: shop._id,
    name: `Product ${ownerMobile}`,
    category: 'general',
    price: 100,
  });

  return { owner, shop, product };
};

describe('Order notifications and delivery assignment', () => {
  afterEach(async () => {
    await Promise.all([
      UserModel.deleteMany({}),
      ShopModel.deleteMany({}),
      ProductModel.deleteMany({}),
      NotificationModel.deleteMany({}),
      DeliveryPartnerModel.deleteMany({}),
    ]);
  });

  test('creating an order cascades notifications to nearest pasals', async () => {
    const { user, token } = await createAuthToken({ mobile: '+9779811110001' });

    const { shop, product } = await createShopWithProduct({
      ownerMobile: '+9779822220000',
      coordinates: [85.324, 27.7172],
    });

    await createShopWithProduct({ ownerMobile: '+9779822220001', coordinates: [85.325, 27.7175] });
    await createShopWithProduct({ ownerMobile: '+9779822220002', coordinates: [85.326, 27.7176] });
    await createShopWithProduct({ ownerMobile: '+9779822220003', coordinates: [85.330, 27.7200] });

    const response = await testServer()
      .post('/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        shopId: shop._id.toString(),
        deliveryType: 'home_delivery',
        trialPreference: null,
        items: [
          {
            productId: product._id.toString(),
            quantity: 1,
          },
        ],
      });

    expect(response.status).toBe(201);

    const notifications = await NotificationModel.find({ 'metadata.orderId': response.body.order._id }).sort({ priorityLevel: 1 });
    expect(notifications.length).toBeGreaterThanOrEqual(3);
    expect(notifications[0].priorityLevel).toBe(1);
    expect(notifications[1].priorityLevel).toBe(2);
    expect(notifications[notifications.length - 1].priorityLevel).toBeGreaterThan(notifications[0].priorityLevel);
    expect(notifications[0].metadata.message).toBe('New order available');
  });

  test('updating order status to in_progress assigns delivery partner and notifies them', async () => {
    const { token } = await createAuthToken({ mobile: '+9779811110002' });

    const { shop, product } = await createShopWithProduct({
      ownerMobile: '+9779823330000',
      coordinates: [85.3305, 27.7210],
    });

    const orderResponse = await testServer()
      .post('/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        shopId: shop._id.toString(),
        deliveryType: 'home_delivery',
        items: [
          {
            productId: product._id.toString(),
            quantity: 1,
          },
        ],
      });

    const orderId = orderResponse.body.order._id;

    const partnerUser = await UserModel.create({ mobile: '+9779833330000', userType: 'delivery' });
    const partner = await DeliveryPartnerModel.create({
      userId: partnerUser._id,
      name: 'Fast Delivery',
      status: 'active',
    });

    const statusResponse = await testServer()
      .patch(`/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'in_progress', partnerId: partner._id.toString() });

    expect(statusResponse.status).toBe(200);
    expect(statusResponse.body.order.status).toBe('in_progress');
    expect(statusResponse.body.order.deliveryPartnerId).toBe(partner._id.toString());

    const partnerNotification = await NotificationModel.findOne({
      userId: partner.userId,
      type: 'delivery.assignment',
      'metadata.orderId': new mongoose.Types.ObjectId(orderId),
    });

    expect(partnerNotification).toBeTruthy();
  });

  test('status update to in_progress without partnerId returns validation error', async () => {
    const { token } = await createAuthToken({ mobile: '+9779811110003' });

    const { shop, product } = await createShopWithProduct({
      ownerMobile: '+9779824440000',
      coordinates: [85.3205, 27.7195],
    });

    const orderResponse = await testServer()
      .post('/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        shopId: shop._id.toString(),
        deliveryType: 'home_delivery',
        items: [
          {
            productId: product._id.toString(),
            quantity: 1,
          },
        ],
      });

    const orderId = orderResponse.body.order._id;

    const statusResponse = await testServer()
      .patch(`/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'in_progress' });

    expect(statusResponse.status).toBe(400);
    expect(statusResponse.body.message).toMatch(/partnerId is required/i);
  });
});
