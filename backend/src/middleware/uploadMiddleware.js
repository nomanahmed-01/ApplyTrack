import multer from 'multer';
import ApiError from '../utils/ApiError.js';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.memoryStorage();

function pdfFileFilter(_req, file, cb) {
  const isPdfMime = file.mimetype === 'application/pdf';
  const hasPdfExt = file.originalname?.toLowerCase().endsWith('.pdf');

  if (!isPdfMime || !hasPdfExt) {
    return cb(new ApiError(400, 'Only PDF files are allowed for resume uploads.'));
  }

  cb(null, true);
}

export const uploadResumePdf = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: pdfFileFilter,
});
