import DeliveryPartnerModel from '../models/deliveryPartner.model.js';
import OrderModel from '../models/order.model.js';
import NotificationModel from '../models/notification.model.js';

export const updateDeliveryPartnerStatus = async ({ partnerId, status }) => {
  return DeliveryPartnerModel.findByIdAndUpdate(partnerId, { status }, { new: true });
};

export const assignOrderToPartner = async ({ orderId, partnerId }) => {
  const order = await OrderModel.findByIdAndUpdate(
    orderId,
    { deliveryPartnerId: partnerId, status: 'in_progress' },
    { new: true }
  );

  if (!order) {
    return null;
  }

  const partner = await DeliveryPartnerModel.findById(partnerId).lean();

  await NotificationModel.create({
    userId: partner?.userId ?? partnerId,
    type: 'delivery.assignment',
    message: `You have a new delivery assignment for order ${orderId}`,
    metadata: { orderId },
    priorityLevel: 1,
  });

  return order;
};

export const listAvailablePartners = async () => {
  return DeliveryPartnerModel.find({ status: 'active' }).lean();
};
