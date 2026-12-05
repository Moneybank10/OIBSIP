import { Router } from 'express';
import { listIngredients } from '../controllers/ingredientController.js';
import { listPizzas } from '../controllers/pizzaController.js';

const router = Router();

router.get('/ingredients', listIngredients);
router.get('/pizzas', listPizzas);

export default router;