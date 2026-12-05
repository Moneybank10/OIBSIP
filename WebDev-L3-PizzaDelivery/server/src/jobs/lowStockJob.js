import cron from 'node-cron';
import Ingredient from '../models/Ingredient.js';
import { sendEmail } from '../utils/sendEmail.js';

export const checkLowStock = async () => {
  const lowItems = await Ingredient.find({
    isActive: true,
    lowStockAlerted: false,
    $expr: { $lt: ['$stock', '$lowStockThreshold'] },
  });

  if (lowItems.length === 0) {
    return 0;
  }

  const lines = lowItems.map(
    (item) =>
      `- ${item.name} (${item.category}): ${item.stock} left, threshold is ${item.lowStockThreshold}`
  );

  await sendEmail({
    to: process.env.ADMIN_EMAIL,
    subject: `Low stock alert: ${lowItems.length} item(s)`,
    text: `These ingredients are running low:\n\n${lines.join('\n')}`,
  });

  await Ingredient.updateMany(
    { _id: { $in: lowItems.map((item) => item._id) } },
    { $set: { lowStockAlerted: true } }
  );

  return lowItems.length;
};

export const startLowStockJob = () => {
  const schedule = process.env.LOW_STOCK_CRON || '0 * * * *';

  cron.schedule(schedule, async () => {
    try {
      const count = await checkLowStock();
      if (count > 0) {
        console.log(`Low stock email sent for ${count} item(s)`);
      }
    } catch (error) {
      console.error('Low stock job failed:', error.message);
    }
  });

  console.log(`Low stock job scheduled (${schedule})`);
};