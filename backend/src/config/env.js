import { config } from 'dotenv';

config();

const requiredVars = ['MONGODB_URI', 'JWT_SECRET'];

const missingVars = requiredVars.filter((key) => !process.env[key]);

if (missingVars.length > 0) {
  // eslint-disable-next-line no-console
  console.warn(
    `Missing environment variables: ${missingVars.join(', ')}. Using fallback values for development.`
  );
}

const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: process.env.PORT ? Number(process.env.PORT) : 4000,
  mongoUri: process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/shopease',
  jwtSecret: process.env.JWT_SECRET ?? 'dev-jwt-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  otpExpiryMinutes: process.env.OTP_EXPIRY_MINUTES
    ? Number(process.env.OTP_EXPIRY_MINUTES)
    : 5,
  otpResendIntervalSeconds: process.env.OTP_RESEND_INTERVAL_SECONDS
    ? Number(process.env.OTP_RESEND_INTERVAL_SECONDS)
    : 60,
  kafkaBrokers: process.env.KAFKA_BROKERS ?? 'localhost:9092',
  kafkaClientId: process.env.KAFKA_CLIENT_ID ?? 'shopease-backend',
  analyticsTopic: process.env.KAFKA_ANALYTICS_TOPIC ?? 'shopease.analytics.events',
  recommendationEventWeights: process.env.RECOMMENDATION_EVENT_WEIGHTS
    ? JSON.parse(process.env.RECOMMENDATION_EVENT_WEIGHTS)
    : undefined,
};

export default env;
