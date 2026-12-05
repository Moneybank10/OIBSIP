import mongoose from 'mongoose';

const wholeNumber = {
  validator: Number.isInteger,
  message: '{PATH} must be a whole number',
};

const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['base', 'sauce', 'cheese', 'vegetable'],
    },
    priceKobo: { type: Number, required: true, min: 0, validate: wholeNumber },
    stock: { type: Number, required: true, min: 0, default: 0, validate: wholeNumber },
    lowStockThreshold: { type: Number, min: 0, default: 20, validate: wholeNumber },
    lowStockAlerted: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

ingredientSchema.index({ name: 1, category: 1 }, { unique: true });

export default mongoose.model('Ingredient', ingredientSchema);