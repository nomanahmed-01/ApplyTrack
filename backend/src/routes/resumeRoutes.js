import { Router } from 'express';
import {
  deleteResume,
  getResumeById,
  getResumes,
  matchJobWithResume,
  uploadAndAnalyzeResume,
} from '../controllers/resumeController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadResumePdf } from '../middleware/uploadMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getResumes);
router.post('/analyze', uploadResumePdf.single('resume'), uploadAndAnalyzeResume);
router.post('/match', matchJobWithResume);
router.route('/:id').get(getResumeById).delete(deleteResume);

export default router;
