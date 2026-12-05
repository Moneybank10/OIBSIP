import Ingredient from '../models/Ingredient.js';

const menuIngredient = (item) => ({
  id: item._id,
  name: item.name,
  category: item.category,
  priceKobo: item.priceKobo,
  inStock: item.stock > 0,
});

const UPDATABLE_FIELDS = ['name', 'priceKobo', 'stock', 'lowStockThreshold', 'isActive'];

export const listIngredients = async (req, res, next) => {
  try {
    const items = await Ingredient.find({ isActive: true }).sort({ category: 1, name: 1 });
    res.json({ ingredients: items.map(menuIngredient) });
  } catch (error) {
    next(error);
  }
};

export const adminListIngredients = async (req, res, next) => {
  try {
    const items = await Ingredient.find().sort({ category: 1, name: 1 });
    res.json({ ingredients: items });
  } catch (error) {
    next(error);
  }
};

export const createIngredient = async (req, res, next) => {
  try {
    const { name, category, priceKobo, stock, lowStockThreshold } = req.body;
    const ingredient = await Ingredient.create({
      name,
      category,
      priceKobo,
      stock,
      lowStockThreshold,
    });
    res.status(201).json({ ingredient });
  } catch (error) {
    next(error);
  }
};

export const updateIngredient = async (req, res, next) => {
  try {
    const ingredient = await Ingredient.findById(req.params.id);
    if (!ingredient) {
      return res.status(404).json({ message: 'Ingredient not found' });
    }

    for (const field of UPDATABLE_FIELDS) {
      if (req.body[field] !== undefined) {
        ingredient[field] = req.body[field];
      }
    }

    if (ingredient.stock > ingredient.lowStockThreshold) {
      ingredient.lowStockAlerted = false;
    }

    await ingredient.save();
    res.json({ ingredient });
  } catch (error) {
    next(error);
  }
};