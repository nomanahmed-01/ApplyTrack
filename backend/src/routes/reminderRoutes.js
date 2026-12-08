import { Router } from 'express';
import {
  createReminder,
  deleteReminder,
  getReminders,
  updateReminder,
} from '../controllers/reminderController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.route('/').get(getReminders).post(createReminder);
router.route('/:id').put(updateReminder).delete(deleteReminder);

export default router;
