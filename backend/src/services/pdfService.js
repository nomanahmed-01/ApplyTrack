import pdfParse from 'pdf-parse/lib/pdf-parse.js';
import ApiError from '../utils/ApiError.js';

export async function extractTextFromPdfBuffer(buffer) {
  if (!buffer || !buffer.length) {
    throw new ApiError(400, 'Uploaded PDF file is empty.');
  }

  try {
    const parsed = await pdfParse(buffer);
    const text = (parsed?.text || '').replace(/\s+/g, ' ').trim();
    if (!text) {
      throw new ApiError(400, 'Could not extract readable text from the PDF. Please upload a text-based PDF.');
    }
    return text;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(400, 'Failed to parse PDF file. Ensure it is a valid, uncorrupted PDF.');
  }
}
