import { Kafka } from 'kafkajs';
import env from './env.js';

const kafkaBrokerUrls = env.kafkaBrokers ? env.kafkaBrokers.split(',') : ['http://localhost:9092'];

const kafka = new Kafka({
  clientId: env.kafkaClientId ?? 'shopease-backend',
  brokers: kafkaBrokerUrls,
});

export const createProducer = () => kafka.producer();
export const createConsumer = ({ groupId }) => kafka.consumer({ groupId });

export default kafka;
