import DeliveryPartnerModel from '../models/deliveryPartner.model.js';
import {
  updateDeliveryPartnerStatus,
  listAvailablePartners,
  assignOrderToPartner,
} from '../services/deliveryPartner.service.js';

const registerDeliveryPartnerController = async (req, res) => {
  const { userId, name, contact = {} } = req.body;

  const deliveryPartner = await DeliveryPartnerModel.findOneAndUpdate(
    { userId },
    {
      userId,
      name,
      contact,
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );

  return res.status(201).json({
    message: 'Delivery partner registered successfully',
    deliveryPartner,
  });
};

const updateDeliveryPartnerStatusController = async (req, res) => {
  const { partnerId } = req.params;
  const { status } = req.body;

  const deliveryPartner = await updateDeliveryPartnerStatus({ partnerId, status });

  if (!deliveryPartner) {
    return res.status(404).json({ message: 'Delivery partner not found' });
  }

  return res.json({
    message: 'Delivery partner status updated',
    deliveryPartner,
  });
};

const listDeliveryPartnersController = async (_req, res) => {
  const partners = await listAvailablePartners();
  return res.json({ partners });
};

const assignDeliveryOrderController = async (req, res) => {
  const { orderId, partnerId } = req.body;

  const order = await assignOrderToPartner({ orderId, partnerId });

  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }

  return res.json({
    message: 'Order assigned to delivery partner',
    order,
  });
};

export {
  registerDeliveryPartnerController,
  updateDeliveryPartnerStatusController,
  listDeliveryPartnersController,
  assignDeliveryOrderController,
};
