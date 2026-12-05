import mongoose from 'mongoose';

export const ORDER_STATUSES = ['received', 'in_kitchen', 'sent_to_delivery'];

const objectId = (ref) => ({ type: mongoose.Schema.Types.ObjectId, ref });

const orderSchema = new mongoose.Schema(
  {
    user: { ...objectId('User'), required: true, index: true },
    pizza: objectId('Pizza'),
    name: { type: String, required: true },
    selection: {
      base: { ...objectId('Ingredient'), required: true },
      sauce: { ...objectId('Ingredient'), required: true },
      cheese: { ...objectId('Ingredient'), required: true },
      vegetables: [objectId('Ingredient')],
    },
    summary: {
      base: String,
      sauce: String,
      cheese: String,
      vegetables: [String],
    },
    quantity: { type: Number, required: true, min: 1 },
    unitPriceKobo: { type: Number, required: true, min: 0 },
    totalKobo: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ORDER_STATUSES, default: 'received' },
    payment: {
      provider: { type: String, default: 'paystack' },
      reference: { type: String, required: true, unique: true },
      status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
      paidAt: Date,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);