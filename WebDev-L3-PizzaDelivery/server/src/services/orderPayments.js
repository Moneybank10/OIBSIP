import Order from '../models/Order.js';
import Ingredient from '../models/Ingredient.js';

const decrementStock = async (order) => {
  const { base, sauce, cheese, vegetables } = order.selection;
  const filter = { _id: { $in: [base, sauce, cheese, ...vegetables] } };

  await Ingredient.updateMany(filter, { $inc: { stock: -order.quantity } });
  await Ingredient.updateMany({ ...filter, stock: { $lt: 0 } }, { $set: { stock: 0 } });
};

export const settleOrderPayment = async (transaction) => {
  if (!transaction || transaction.status !== 'success') {
    return { settled: false, reason: 'payment not successful' };
  }

  const order = await Order.findOne({ 'payment.reference': transaction.reference });
  if (!order) {
    return { settled: false, reason: 'unknown reference' };
  }

  if (transaction.amount !== order.totalKobo || transaction.currency !== 'NGN') {
    console.error(
      `Amount mismatch on order ${order._id}: expected ${order.totalKobo} NGN kobo, got ${transaction.amount} ${transaction.currency}`
    );
    return { settled: false, reason: 'amount mismatch' };
  }

  const claimed = await Order.findOneAndUpdate(
    { _id: order._id, 'payment.status': 'pending' },
    { $set: { 'payment.status': 'paid', 'payment.paidAt': new Date() } },
    { new: true }
  );

  if (!claimed) {
    return { settled: true, alreadyPaid: true };
  }

  await decrementStock(claimed);
  return { settled: true };
};