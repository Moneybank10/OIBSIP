import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { createOrder, listMyOrders, getMyOrder } from '../controllers/orderController.js';
import { startPayment } from '../controllers/paymentController.js';

const router = Router();

router.use(protect);

router.post('/', createOrder);
router.get('/', listMyOrders);
router.get('/:id', getMyOrder);
router.post('/:id/pay', startPayment);

export default router;