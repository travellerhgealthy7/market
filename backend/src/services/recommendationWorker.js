import { createConsumer, createProducer } from '../config/kafka.js';
import env from '../config/env.js';
import InteractionModel from '../models/interaction.model.js';
import UserRecommendationModel from '../models/userRecommendation.model.js';

const DEFAULT_EVENT_WEIGHTS = {
  'shop.view': 1,
  'shop.marker_click': 1.5,
  'product.click': 2,
  'product.add_to_cart': 3,
  'order.created': 4,
  'order.completed': 6,
  'order.assigned': 2,
  'rating.submit': 3,
  'notification.acknowledged': 1,
};

const EVENT_WEIGHTS = {
  ...DEFAULT_EVENT_WEIGHTS,
  ...(env.recommendationEventWeights ?? {}),
};

const normalizeScores = (shopScores, limit = 20) => {
  const normalized = shopScores
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => ({ ...entry, score: Number(entry.score.toFixed(2)) }));

  const total = normalized.reduce((acc, item) => acc + item.score, 0);
  if (total === 0) {
    return normalized;
  }

  return normalized.map((item) => ({
    ...item,
    score: Number((item.score / total).toFixed(4)),
  }));
};

const processEvent = async ({ userId, metadata, eventType, occurredAt }) => {
  const shopId = metadata?.shopId;
  if (!shopId) {
    return;
  }

  const weight = EVENT_WEIGHTS[eventType] ?? 0.5;

  const recommendation = await UserRecommendationModel.findOneAndUpdate(
    { userId },
    {
      $setOnInsert: { userId },
      $inc: { 'shopScores.$[shop].score': weight },
      lastComputedAt: occurredAt ?? new Date(),
    },
    {
      upsert: true,
      new: true,
      arrayFilters: [{ 'shop.shopId': shopId }],
    }
  );

  if (!recommendation.shopScores.some((entry) => entry.shopId?.toString() === shopId)) {
    recommendation.shopScores.push({ shopId, score: weight, metadata: { lastEvent: eventType } });
  }

  recommendation.shopScores = normalizeScores(recommendation.shopScores);
  recommendation.lastComputedAt = occurredAt ?? new Date();
  await recommendation.save();
};

const dlqTopic = `${env.analyticsTopic}.dlq`;

const sendToDlq = async (message, error) => {
  const producer = createProducer();
  await producer.connect();
  await producer.send({
    topic: dlqTopic,
    messages: [
      {
        value: JSON.stringify({
          originalMessage: message.value?.toString(),
          error: error.message,
          failedAt: new Date().toISOString(),
        }),
      },
    ],
  });
  await producer.disconnect();
};

const handleMessage = async ({ message }) => {
  if (!message.value) {
    return;
  }

  const payload = JSON.parse(message.value.toString());
  const { userId, eventType, metadata, occurredAt } = payload;

  if (!userId || !eventType) {
    return;
  }

  const eventOccurredAt = occurredAt ? new Date(occurredAt) : new Date();

  await InteractionModel.create({
    userId,
    eventType,
    metadata,
    occurredAt: eventOccurredAt,
  });

  await processEvent({
    userId,
    metadata,
    eventType,
    occurredAt: eventOccurredAt,
  });
};

export const startRecommendationWorker = async () => {
  if (!env.analyticsTopic) {
    throw new Error('Analytics topic not configured');
  }

  const consumer = createConsumer({ groupId: 'shopease-recommendation-worker' });
  await consumer.connect();
  await consumer.subscribe({ topic: env.analyticsTopic, fromBeginning: false });

  await consumer.run({
    eachMessage: async (payload) => {
      let attempt = 0;
      const maxAttempts = 3;
      // eslint-disable-next-line no-constant-condition
      while (true) {
        try {
          await handleMessage(payload);
          break;
        } catch (error) {
          attempt += 1;
          // eslint-disable-next-line no-console
          console.error('Failed to process recommendation event', error);
          if (attempt >= maxAttempts) {
            await sendToDlq(payload.message, error);
            break;
          }
          await new Promise((resolve) => setTimeout(resolve, attempt * 500));
        }
      }
    },
  });

  return consumer;
};
