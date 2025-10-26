import testServer from '../utils/testServer.js';
import OtpModel from '../../src/models/otp.model.js';
import UserModel from '../../src/models/user.model.js';

const MOBILE_NUMBER = '+9779800000000';

describe('Auth API', () => {
  test('send-otp should create OTP record and return dev preview', async () => {
    const response = await testServer()
      .post('/auth/send-otp')
      .send({ mobile: MOBILE_NUMBER });

    expect(response.status).toBe(200);
    expect(response.body.message).toContain('OTP sent');
    expect(response.body.devPreview).toHaveLength(6);

    const otpCount = await OtpModel.countDocuments({ mobile: MOBILE_NUMBER });
    expect(otpCount).toBe(1);
  });

  test('verify-otp should validate OTP and return JWT', async () => {
    await testServer().post('/auth/send-otp').send({ mobile: MOBILE_NUMBER });
    const otpRecord = await OtpModel.findOne({ mobile: MOBILE_NUMBER });

    const response = await testServer()
      .post('/auth/verify-otp')
      .send({ mobile: MOBILE_NUMBER, otp: otpRecord.code });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeDefined();
    expect(response.body.user.mobile).toBe(MOBILE_NUMBER);

    const user = await UserModel.findOne({ mobile: MOBILE_NUMBER });
    expect(user).not.toBeNull();
  });
});
