import NotificationModel from '../models/notification.model.js';
import {
  createNotification,
  escalateNotification,
  getUserNotifications,
  markNotificationStatus,
} from '../services/notification.service.js';

const createNotificationController = async (req, res) => {
  const { userId, type, message, orderData = null, metadata = null } = req.body;

  const notification = await createNotification({
    userId,
    type,
    message,
    orderData,
    metadata,
  });

  return res.status(201).json({
    message: 'Notification created successfully',
    notification,
  });
};

const getUserNotificationsController = async (req, res) => {
  const { userId } = req.params;

  const notifications = await getUserNotifications({ userId });

  return res.json({ notifications });
};

const markNotificationReadController = async (req, res) => {
  const { notificationId } = req.params;

  const notification = await NotificationModel.findByIdAndUpdate(
    notificationId,
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    return res.status(404).json({ message: 'Notification not found' });
  }

  return res.json({
    message: 'Notification marked as read',
    notification,
  });
};

const escalateNotificationController = async (req, res) => {
  const { eventType, metadata } = req.body;
  const escalated = await escalateNotification({ eventType, metadata });

  return res.status(201).json({
    message: 'Notifications escalated',
    notifications: escalated,
  });
};

const updateNotificationStatusController = async (req, res) => {
  const { notificationId } = req.params;
  const { status } = req.body;

  const notification = await markNotificationStatus({ notificationId, status });

  if (!notification) {
    return res.status(404).json({ message: 'Notification not found' });
  }

  return res.json({
    message: 'Notification status updated',
    notification,
  });
};

export {
  createNotificationController,
  getUserNotificationsController,
  markNotificationReadController,
  escalateNotificationController,
  updateNotificationStatusController,
};
