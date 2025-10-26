import NotificationModel from '../models/notification.model.js';
import ShopModel from '../models/shop.model.js';

const buildNotificationPayload = ({ userId, type, message, metadata, priorityLevel = 1 }) => ({
  userId,
  type,
  message,
  metadata,
  priorityLevel,
});

export const createNotification = async (payload) => {
  return NotificationModel.create(payload);
};

export const getUserNotifications = async ({ userId, limit = 50 }) => {
  return NotificationModel.find({ userId }).sort({ createdAt: -1 }).limit(limit);
};

export const escalateNotification = async ({ orderId, eventType, metadata }) => {
  const priorityQueue = [];

  if (metadata?.shopId) {
    const shop = await ShopModel.findById(metadata.shopId).lean();
    if (shop?.ownerId) {
      priorityQueue.push(
        buildNotificationPayload({
          userId: shop.ownerId,
          type: eventType,
          message: metadata.message,
          metadata,
          priorityLevel: 1,
        })
      );
    }
  }

  if (metadata?.nearestPasals?.length) {
    metadata.nearestPasals.forEach((pasal, index) => {
      if (pasal.ownerId) {
        priorityQueue.push(
          buildNotificationPayload({
            userId: pasal.ownerId,
            type: eventType,
            message: metadata.message,
            metadata: { ...metadata, pasalId: pasal._id },
            priorityLevel: index + 2,
          })
        );
      }
    });
  }

  if (metadata?.backupPasals?.length) {
    metadata.backupPasals.forEach((pasal, index) => {
      if (pasal.ownerId) {
        priorityQueue.push(
          buildNotificationPayload({
            userId: pasal.ownerId,
            type: `${eventType}:backup`,
            message: metadata.message,
            metadata: { ...metadata, pasalId: pasal._id },
            priorityLevel: index + 10,
          })
        );
      }
    });
  }

  return NotificationModel.insertMany(priorityQueue);
};

export const cascadeOrderNotifications = async ({ order, nearestPasals = [], backupPasals = [] }) => {
  const metadata = {
    orderId: order._id,
    shopId: order.shopId,
    nearestPasals,
    backupPasals,
    message: 'New order available',
  };

  await escalateNotification({ orderId: order._id, eventType: 'order.new', metadata });
};

export const markNotificationStatus = async ({ notificationId, status }) => {
  return NotificationModel.findByIdAndUpdate(notificationId, { status }, { new: true });
};
