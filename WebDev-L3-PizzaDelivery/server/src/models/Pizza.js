import mongoose from 'mongoose';

const ref = { type: mongoose.Schema.Types.ObjectId, ref: 'Ingredient' };

const pizzaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    description: { type: String, trim: true, default: '' },
    base: { ...ref, required: true },
    sauce: { ...ref, required: true },
    cheese: { ...ref, required: true },
    vegetables: [ref],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Pizza', pizzaSchema);