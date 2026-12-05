import crypto from 'crypto';
import mongoose from 'mongoose';
import Order, { ORDER_STATUSES } from '../models/Order.js';
import Pizza from '../models/Pizza.js';
import { resolveSelection, selectionPrice } from '../utils/ingredients.js';

const NEXT_STATUS = { received: 'in_kitchen', in_kitchen: 'sent_to_delivery' };

export const orderView = (order) => ({
  id: order._id,
  name: order.name,
  summary: order.summary,
  quantity: order.quantity,
  unitPriceKobo: order.unitPriceKobo,
  totalKobo: order.totalKobo,
  status: order.status,
  payment: { status: order.payment.status, paidAt: order.payment.paidAt },
  createdAt: order.createdAt,
});

const adminOrderView = (order) => ({
  ...orderView(order),
  customer: order.user ? { name: order.user.name, email: order.user.email } : null,
});

export const createOrder = async (req, res, next) => {
  try {
    const { pizzaId } = req.body;
    const quantity = req.body.quantity === undefined ? 1 : Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      return res.status(400).json({ message: 'Quantity must be a whole number from 1 to 10' });
    }

    let selection;
    let pizza = null;

    if (pizzaId !== undefined) {
      if (!mongoose.isValidObjectId(String(pizzaId))) {
        return res.status(400).json({ message: 'Invalid pizza id' });
      }
      pizza = await Pizza.findOne({ _id: String(pizzaId), isActive: true }).populate(
        'base sauce cheese vegetables'
      );
      if (!pizza) {
        return res.status(404).json({ message: 'Pizza not found' });
      }
      selection = {
        base: pizza.base,
        sauce: pizza.sauce,
        cheese: pizza.cheese,
        vegetables: pizza.vegetables,
      };
      const allActive = [selection.base, selection.sauce, selection.cheese, ...selection.vegetables]
        .every((part) => part.isActive);
      if (!allActive) {
        return res.status(400).json({ message: 'This pizza is currently unavailable' });
      }
    } else {
      const result = await resolveSelection(req.body);
      if (result.error) {
        return res.status(400).json({ message: result.error });
      }
      selection = result.selection;
    }

    const parts = [selection.base, selection.sauce, selection.cheese, ...selection.vegetables];
    if (parts.some((part) => part.stock < quantity)) {
      return res
        .status(409)
        .json({ message: 'Sorry, some ingredients are out of stock for that quantity' });
    }

    const unitPriceKobo = selectionPrice(selection);
    const order = await Order.create({
      user: req.user._id,
      pizza: pizza?._id,
      name: pizza ? pizza.name : 'Custom pizza',
      selection: {
        base: selection.base._id,
        sauce: selection.sauce._id,
        cheese: selection.cheese._id,
        vegetables: selection.vegetables.map((veg) => veg._id),
      },
      summary: {
        base: selection.base.name,
        sauce: selection.sauce.name,
        cheese: selection.cheese.name,
        vegetables: selection.vegetables.map((veg) => veg.name),
      },
      quantity,
      unitPriceKobo,
      totalKobo: unitPriceKobo * quantity,
      payment: { reference: `pz-${crypto.randomUUID()}` },
    });

    res.status(201).json({ order: orderView(order) });
  } catch (error) {
    next(error);
  }
};

export const listMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders: orders.map(orderView) });
  } catch (error) {
    next(error);
  }
};

export const getMyOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json({ order: orderView(order) });
  } catch (error) {
    next(error);
  }
};

export const listAllOrders = async (req, res, next) => {
  try {
    const filter = { 'payment.status': 'paid' };
    const { status } = req.query;
    if (typeof status === 'string' && ORDER_STATUSES.includes(status)) {
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .populate('user', 'name email');
    res.json({ orders: orders.map(adminOrderView) });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findOne({ _id: req.params.id, 'payment.status': 'paid' });
    if (!order) {
      return res.status(404).json({ message: 'Paid order not found' });
    }

    if (typeof status !== 'string' || NEXT_STATUS[order.status] !== status) {
      const allowed = NEXT_STATUS[order.status] ?? 'nothing (already final)';
      return res.status(400).json({ message: `Status can only move to: ${allowed}` });
    }

    order.status = status;
    await order.save();
    res.json({ order: orderView(order) });
  } catch (error) {
    next(error);
  }
};