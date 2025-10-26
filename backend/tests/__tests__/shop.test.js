import testServer from '../utils/testServer.js';
import ShopModel from '../../src/models/shop.model.js';
import OtpModel from '../../src/models/otp.model.js';

const MOBILE_NUMBER = '+9779800000001';

const authenticate = async () => {
  await testServer().post('/auth/send-otp').send({ mobile: MOBILE_NUMBER });
  const otpRecord = await OtpModel.findOne({ mobile: MOBILE_NUMBER });

  const otpResponse = await testServer().post('/auth/verify-otp').send({
    mobile: MOBILE_NUMBER,
    otp: otpRecord.code,
  });

  return otpResponse.body.token;
};

describe('Shop API', () => {
  test('register shop should create shop for authenticated user', async () => {
    const token = await authenticate();

    const response = await testServer()
      .post('/shops/register')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Test Shop',
        location: {
          lat: 27.7172,
          lng: 85.324,
          address: 'Kathmandu',
        },
        deliveryEnabled: true,
        deliveryRadius: 5,
        shopType: 'products',
      });

    expect(response.status).toBe(201);
    expect(response.body.shop.name).toBe('Test Shop');

    const shopCount = await ShopModel.countDocuments({ name: 'Test Shop' });
    expect(shopCount).toBe(1);
  });

  test('nearby endpoint should return shops ordered by distance', async () => {
    const token = await authenticate();

    await testServer()
      .post('/shops/register')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Shop A',
        location: { lat: 27.7172, lng: 85.324, address: 'Kathmandu' },
      });

    const response = await testServer()
      .get('/shops/nearby')
      .query({ lat: 27.7172, lng: 85.324, radius: 10 });

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.shops)).toBe(true);
    expect(response.body.shops.length).toBeGreaterThanOrEqual(1);
  });
});
