import InteractionModel from '../models/interaction.model.js';
import { publishInteractionEvent } from '../services/analytics.service.js';

const persistInteraction = async ({ userId, eventType, metadata = {}, occurredAt, sessionId }) => {
  const occurredDate = occurredAt ? new Date(occurredAt) : new Date();
  const interaction = await InteractionModel.create({
    userId,
    eventType,
    metadata,
    sessionId,
    occurredAt: occurredDate,
  });

  await publishInteractionEvent({
    eventType,
    userId: interaction.userId.toString(),
    metadata,
    occurredAt: occurredDate,
    sessionId,
  });

  return interaction;
};

const logInteractionController = async (req, res) => {
  const { user } = req;
  const { eventType, metadata = {}, occurredAt, sessionId } = req.body;

  const interaction = await persistInteraction({
    userId: user.id,
    eventType,
    metadata,
    occurredAt,
    sessionId,
  });

  return res.status(201).json({ message: 'Interaction logged', interaction });
};

const logInteractionBatchController = async (req, res) => {
  const { user } = req;
  const { events } = req.body;

  if (!Array.isArray(events) || events.length === 0) {
    return res.status(400).json({ message: 'events array is required' });
  }

  const persisted = [];
  // Process sequentially to preserve order and avoid racing DB writes
  // In the future, this can be parallelized with Promise.allSettled if needed.
  // eslint-disable-next-line no-restricted-syntax
  for (const event of events) {
    // eslint-disable-next-line no-await-in-loop
    const record = await persistInteraction({
      userId: user.id,
      eventType: event.eventType,
      metadata: event.metadata ?? {},
      occurredAt: event.occurredAt,
      sessionId: event.sessionId,
    });
    persisted.push(record);
  }

  return res.status(201).json({ message: 'Interactions logged', count: persisted.length });
};

export { logInteractionController, logInteractionBatchController };
