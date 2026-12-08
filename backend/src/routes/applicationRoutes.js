import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplicationById,
  getApplicationStats,
  getApplications,
  updateApplication,
  updateApplicationStatus,
} from '../controllers/applicationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/stats', getApplicationStats);
router.route('/').get(getApplications).post(createApplication);
router.route('/:id').get(getApplicationById).put(updateApplication).delete(deleteApplication);
router.patch('/:id/status', updateApplicationStatus);

export default router;
