import mongoose from 'mongoose';
import Ingredient from '../models/Ingredient.js';

export const resolveSelection = async ({ base, sauce, cheese, vegetables }) => {
  const veg = vegetables === undefined ? [] : vegetables;
  if (!Array.isArray(veg)) {
    return { error: 'vegetables must be a list' };
  }

  const ids = [base, sauce, cheese, ...veg].map(String);
  if (ids.some((id) => !mongoose.isValidObjectId(id))) {
    return { error: 'One or more ingredient ids are invalid' };
  }
  if (new Set(ids.slice(3)).size !== veg.length) {
    return { error: 'Each vegetable can only be chosen once' };
  }

  const found = await Ingredient.find({ _id: { $in: ids }, isActive: true });
  const byId = new Map(found.map((item) => [String(item._id), item]));

  const pick = (id, category) => {
    const item = byId.get(String(id));
    return item && item.category === category ? item : null;
  };

  const selection = {
    base: pick(base, 'base'),
    sauce: pick(sauce, 'sauce'),
    cheese: pick(cheese, 'cheese'),
    vegetables: veg.map((id) => pick(id, 'vegetable')),
  };

  const complete =
    selection.base &&
    selection.sauce &&
    selection.cheese &&
    selection.vegetables.every(Boolean);

  if (!complete) {
    return { error: 'Each choice must be an available ingredient of the right type' };
  }
  return { selection };
};

export const selectionPrice = ({ base, sauce, cheese, vegetables }) =>
  [base, sauce, cheese, ...vegetables].reduce((total, item) => total + item.priceKobo, 0);