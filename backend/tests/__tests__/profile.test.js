import testServer from '../utils/testServer.js';
import UserModel from '../../src/models/user.model.js';
import OtpModel from '../../src/models/otp.model.js';

const MOBILE = '+9779800000022';

const authenticate = async () => {
  await testServer().post('/auth/send-otp').send({ mobile: MOBILE });
  const otpRecord = await OtpModel.findOne({ mobile: MOBILE });
  const verifyResponse = await testServer()
    .post('/auth/verify-otp')
    .send({ mobile: MOBILE, otp: otpRecord.code });

  return verifyResponse.body.token;
};

describe('Profile completion API', () => {
  test('rejects seller profile without seller details', async () => {
    const token = await authenticate();

    const response = await testServer()
      .post('/auth/update-profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        userType: 'seller',
        profile: {
          fullName: 'Test Seller',
        },
      });

    expect(response.status).toBe(422);
    expect(response.body.errors.some((err) => err.message.includes('Seller details are required'))).toBe(true);
  });

  test('completes profile for buyer with structured data', async () => {
    const token = await authenticate();

    const response = await testServer()
      .post('/auth/update-profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        userType: 'buyer',
        profile: {
          fullName: 'Buyer User',
          address: {
            line1: 'Street 123',
            city: 'Kathmandu',
            latitude: 27.7172,
            longitude: 85.324,
          },
          preferences: {
            categories: ['Clothing', 'Services'],
          },
        },
      });

    expect(response.status).toBe(200);
    expect(response.body.user.isProfileComplete).toBe(true);
    expect(response.body.user.profile.address.city).toBe('Kathmandu');

    const user = await UserModel.findOne({ mobile: MOBILE });
    expect(user.isProfileComplete).toBe(true);
    expect(user.profile.preferences.categories).toContain('Clothing');
    expect(user.lastProfileCompletedAt).toBeInstanceOf(Date);
  });
});
