import { Router } from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import {
  adminListIngredients,
  createIngredient,
  updateIngredient,
} from '../controllers/ingredientController.js';
import { adminListPizzas, createPizza, updatePizza } from '../controllers/pizzaController.js';
import { listAllOrders, updateOrderStatus } from '../controllers/orderController.js';

const router = Router();

router.use(protect, adminOnly);

router.get('/ingredients', adminListIngredients);
router.post('/ingredients', createIngredient);
router.patch('/ingredients/:id', updateIngredient);
router.get('/pizzas', adminListPizzas);
router.post('/pizzas', createPizza);
router.patch('/pizzas/:id', updatePizza);
router.get('/orders', listAllOrders);
router.patch('/orders/:id/status', updateOrderStatus);

export default router;