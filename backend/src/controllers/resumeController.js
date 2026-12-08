import Resume from '../models/Resume.js';
import { analyzeResumeText, matchResumeToJob } from '../services/geminiService.js';
import { extractTextFromPdfBuffer } from '../services/pdfService.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getResumes = asyncHandler(async (req, res) => {
  const resumes = await Resume.find({ user: req.user._id })
    .select('-extractedText')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: resumes.length,
    resumes,
  });
});

export const getResumeById = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
  if (!resume) {
    throw new ApiError(404, 'Resume not found.');
  }

  res.json({
    success: true,
    resume,
  });
});

export const uploadAndAnalyzeResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload a PDF resume file.');
  }

  const extractedText = await extractTextFromPdfBuffer(req.file.buffer);
  const analysis = await analyzeResumeText(extractedText, req.user.targetRole);

  const resume = await Resume.create({
    user: req.user._id,
    fileName: req.file.originalname,
    fileSize: req.file.size,
    extractedText,
    analysis,
  });

  res.status(201).json({
    success: true,
    resume,
  });
});

export const matchJobWithResume = asyncHandler(async (req, res) => {
  const { resumeId, jobDescription } = req.body;

  if (!jobDescription?.trim() || jobDescription.trim().length < 30) {
    throw new ApiError(400, 'Please provide a job description (at least 30 characters).');
  }

  const resume = resumeId
    ? await Resume.findOne({ _id: resumeId, user: req.user._id })
    : await Resume.findOne({ user: req.user._id }).sort({ createdAt: -1 });

  if (!resume) {
    throw new ApiError(404, 'Please upload and analyze a resume before running the job matcher.');
  }

  const matchResult = await matchResumeToJob(resume.extractedText, jobDescription.trim());

  res.json({
    success: true,
    resumeId: resume._id,
    fileName: resume.fileName,
    match: matchResult,
  });
});

export const deleteResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!resume) {
    throw new ApiError(404, 'Resume not found.');
  }

  res.json({
    success: true,
    message: 'Resume deleted.',
  });
});
