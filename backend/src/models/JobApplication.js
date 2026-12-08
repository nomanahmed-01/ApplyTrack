import mongoose from 'mongoose';

export const APPLICATION_STATUSES = [
  'Saved',
  'Applied',
  'Assessment',
  'Interview',
  'Offer',
  'Rejected',
];

export const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Internship',
  'Contract',
  'Freelance',
];

const jobApplicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [140, 'Job title cannot exceed 140 characters'],
    },
    jobDescription: {
      type: String,
      trim: true,
      maxlength: [15000, 'Job description cannot exceed 15000 characters'],
      default: '',
    },
    companyWebsite: {
      type: String,
      trim: true,
      maxlength: [500, 'Company website URL is too long'],
      default: '',
    },
    jobUrl: {
      type: String,
      trim: true,
      maxlength: [1000, 'Job application URL is too long'],
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
      default: '',
    },
    salaryRange: {
      type: String,
      trim: true,
      maxlength: [80, 'Salary range cannot exceed 80 characters'],
      default: '',
    },
    employmentType: {
      type: String,
      enum: EMPLOYMENT_TYPES,
      default: 'Full-time',
    },
    applicationDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'Saved',
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [5000, 'Notes cannot exceed 5000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

jobApplicationSchema.index({ user: 1, applicationDate: -1 });
jobApplicationSchema.index({ user: 1, status: 1 });

const JobApplication = mongoose.model('JobApplication', jobApplicationSchema);
export default JobApplication;
