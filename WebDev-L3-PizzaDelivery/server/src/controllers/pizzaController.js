import Pizza from '../models/Pizza.js';
import { resolveSelection, selectionPrice } from '../utils/ingredients.js';

const POPULATE = 'base sauce cheese vegetables';

const pizzaView = (pizza) => {
  const parts = [pizza.base, pizza.sauce, pizza.cheese, ...pizza.vegetables];
  return {
    id: pizza._id,
    name: pizza.name,
    description: pizza.description,
    isActive: pizza.isActive,
    base: pizza.base.name,
    sauce: pizza.sauce.name,
    cheese: pizza.cheese.name,
    vegetables: pizza.vegetables.map((veg) => veg.name),
    priceKobo: selectionPrice(pizza),
    available: parts.every((part) => part.isActive && part.stock > 0),
  };
};

export const listPizzas = async (req, res, next) => {
  try {
    const pizzas = await Pizza.find({ isActive: true }).sort({ name: 1 }).populate(POPULATE);
    res.json({ pizzas: pizzas.map(pizzaView) });
  } catch (error) {
    next(error);
  }
};

export const adminListPizzas = async (req, res, next) => {
  try {
    const pizzas = await Pizza.find().sort({ name: 1 }).populate(POPULATE);
    res.json({ pizzas: pizzas.map(pizzaView) });
  } catch (error) {
    next(error);
  }
};

export const createPizza = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const { error, selection } = await resolveSelection(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const pizza = await Pizza.create({
      name,
      description,
      base: selection.base._id,
      sauce: selection.sauce._id,
      cheese: selection.cheese._id,
      vegetables: selection.vegetables.map((veg) => veg._id),
    });

    const populated = await pizza.populate(POPULATE);
    res.status(201).json({ pizza: pizzaView(populated) });
  } catch (error) {
    next(error);
  }
};

export const updatePizza = async (req, res, next) => {
  try {
    const pizza = await Pizza.findById(req.params.id);
    if (!pizza) {
      return res.status(404).json({ message: 'Pizza not found' });
    }

    for (const field of ['name', 'description', 'isActive']) {
      if (req.body[field] !== undefined) {
        pizza[field] = req.body[field];
      }
    }

    await pizza.save();
    const populated = await pizza.populate(POPULATE);
    res.json({ pizza: pizzaView(populated) });
  } catch (error) {
    next(error);
  }
};