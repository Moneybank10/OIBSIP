import 'dotenv/config';
import mongoose from 'mongoose';
import Ingredient from '../models/Ingredient.js';
import Pizza from '../models/Pizza.js';
import { connectDB } from '../config/db.js';

// [category, name, priceKobo]
const ingredientData = [
  ['base', 'Classic hand-tossed', 200000],
  ['base', 'Thin crust', 180000],
  ['base', 'Thick crust', 250000],
  ['base', 'Whole wheat', 230000],
  ['base', 'Gluten-free', 300000],
  ['sauce', 'Tomato', 50000],
  ['sauce', 'Barbecue', 70000],
  ['sauce', 'Pesto', 90000],
  ['sauce', 'Garlic cream', 80000],
  ['sauce', 'Spicy pepper', 60000],
  ['cheese', 'Mozzarella', 150000],
  ['cheese', 'Cheddar', 130000],
  ['cheese', 'Parmesan', 180000],
  ['vegetable', 'Mushroom', 40000],
  ['vegetable', 'Green pepper', 30000],
  ['vegetable', 'Onion', 20000],
  ['vegetable', 'Sweet corn', 30000],
  ['vegetable', 'Olives', 50000],
  ['vegetable', 'Tomato slices', 20000],
];

// [name, description, base, sauce, cheese, vegetables]
const pizzaData = [
  ['Margherita', 'Simple and classic', 'Classic hand-tossed', 'Tomato', 'Mozzarella', ['Tomato slices']],
  ['Veggie Supreme', 'Loaded with vegetables', 'Thick crust', 'Tomato', 'Mozzarella', ['Mushroom', 'Green pepper', 'Onion', 'Olives']],
  ['Spicy Naija', 'For people who like heat', 'Classic hand-tossed', 'Spicy pepper', 'Cheddar', ['Onion', 'Green pepper']],
  ['Garden Pesto', 'Fresh and herby', 'Thin crust', 'Pesto', 'Parmesan', ['Mushroom', 'Olives', 'Tomato slices']],
  ['BBQ Corn', 'Sweet, smoky and cheesy', 'Classic hand-tossed', 'Barbecue', 'Cheddar', ['Sweet corn', 'Onion']],
  ['Cheesy Garlic', 'Creamy garlic with mushrooms', 'Whole wheat', 'Garlic cream', 'Mozzarella', ['Mushroom']],
];

await connectDB();

if ((await Ingredient.countDocuments()) > 0) {
  console.log('Menu already exists. Nothing changed.');
} else {
  const created = await Ingredient.insertMany(
    ingredientData.map(([category, name, priceKobo]) => ({
      category,
      name,
      priceKobo,
      stock: 100,
      lowStockThreshold: 20,
    }))
  );
  const idByName = Object.fromEntries(created.map((item) => [item.name, item._id]));

  await Pizza.insertMany(
    pizzaData.map(([name, description, base, sauce, cheese, vegetables]) => ({
      name,
      description,
      base: idByName[base],
      sauce: idByName[sauce],
      cheese: idByName[cheese],
      vegetables: vegetables.map((veg) => idByName[veg]),
    }))
  );

  console.log(`Seeded ${created.length} ingredients and ${pizzaData.length} pizzas`);
}

await mongoose.disconnect();