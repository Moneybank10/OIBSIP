import crypto from 'crypto';
import Order from '../models/Order.js';
import { orderView } from './orderController.js';
import {
  initializeTransaction,
  verifyTransaction,
  isValidSignature,
} from '../services/paystack.js';
import { settleOrderPayment } from '../services/orderPayments.js';

export const startPayment = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    if (order.payment.status === 'paid') {
      return res.status(409).json({ message: 'This order has already been paid' });
    }

    let previous = null;
    try {
      previous = await verifyTransaction(order.payment.reference);
    } catch {
      // Paystack has no record of this reference yet, so it is safe to use
    }

    if (previous?.status === 'success') {
      await settleOrderPayment(previous);
      return res.status(409).json({ message: 'This order has already been paid' });
    }
    if (previous) {
      order.payment.reference = `pz-${crypto.randomUUID()}`;
      await order.save();
    }

    const transaction = await initializeTransaction({
      email: req.user.email,
      amountKobo: order.totalKobo,
      reference: order.payment.reference,
      callbackUrl: `${process.env.CLIENT_URL}/payment/callback`,
    });

    res.json({ authorizationUrl: transaction.authorization_url });
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (req, res, next) => {
  try {
    const { reference } = req.body;
    if (typeof reference !== 'string') {
      return res.status(400).json({ message: 'Payment reference is required' });
    }

    const order = await Order.findOne({ 'payment.reference': reference, user: req.user._id });
    if (!order) {
      return res.status(404).json({ message: 'Order not found for that reference' });
    }

    if (order.payment.status !== 'paid') {
      const transaction = await verifyTransaction(reference);
      await settleOrderPayment(transaction);
    }

    const fresh = await Order.findById(order._id);
    res.json({ order: orderView(fresh) });
  } catch (error) {
    next(error);
  }
};

export const paystackWebhook = async (req, res) => {
  if (!isValidSignature(req.rawBody, req.headers['x-paystack-signature'])) {
    return res.status(401).json({ message: 'Invalid signature' });
  }

    console.log(`Paystack webhook received: ${req.body?.event}`);

  try {
    const event = req.body;
    if (event.event === 'charge.success') {
      await settleOrderPayment(event.data);
    }
    res.sendStatus(200);
  } catch (error) {
    console.error('Webhook processing failed:', error.message);
    res.sendStatus(500);
  }
};