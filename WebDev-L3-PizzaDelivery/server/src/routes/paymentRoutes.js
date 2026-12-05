import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { verifyPayment, paystackWebhook } from '../controllers/paymentController.js';

const router = Router();

router.post('/webhook', paystackWebhook);
router.post('/verify', protect, verifyPayment);

export default router;