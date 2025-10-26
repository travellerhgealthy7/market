import { Counter, Histogram } from 'prom-client';
import { createProducer } from '../config/kafka.js';
import env from '../config/env.js';

let producerInstance;

const interactionEventsSent = new Counter({
  name: 'kafka_interaction_events_sent_total',
  help: 'Total number of interaction events successfully published to Kafka',
});

const interactionEventsFailed = new Counter({
  name: 'kafka_interaction_events_failed_total',
  help: 'Total number of interaction events that failed to publish to Kafka',
});

const interactionPublishDuration = new Histogram({
  name: 'kafka_interaction_publish_duration_seconds',
  help: 'Histogram of interaction event publish latency to Kafka',
  buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2],
});

const getProducer = async () => {
  if (!producerInstance) {
    producerInstance = createProducer();
    await producerInstance.connect();
  }

  return producerInstance;
};

export const publishInteractionEvent = async ({ eventType, userId, metadata, occurredAt, sessionId }) => {
  if (!env.analyticsTopic) {
    return;
  }

  const endTimer = interactionPublishDuration.startTimer();

  try {
    const producer = await getProducer();
    await producer.send({
      topic: env.analyticsTopic,
      messages: [
        {
          key: userId,
          value: JSON.stringify({
            eventType,
            userId,
            metadata,
            occurredAt,
            sessionId,
            publishedAt: new Date().toISOString(),
          }),
        },
      ],
    });
    interactionEventsSent.inc();
  } catch (error) {
    interactionEventsFailed.inc();
    // eslint-disable-next-line no-console
    console.error('Failed to publish interaction event', error);
    const producer = await getProducer();
    await producer.disconnect();
    producerInstance = null;
  }
  endTimer();
};

export const publishDomainEvent = async ({ type, userId, payload }) => {
  await publishInteractionEvent({
    eventType: type,
    userId,
    metadata: payload,
    occurredAt: new Date().toISOString(),
  });
};
