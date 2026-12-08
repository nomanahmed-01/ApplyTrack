import JobApplication, { APPLICATION_STATUSES } from '../models/JobApplication.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const ALLOWED_FIELDS = [
  'companyName',
  'jobTitle',
  'jobDescription',
  'companyWebsite',
  'jobUrl',
  'location',
  'salaryRange',
  'employmentType',
  'applicationDate',
  'status',
  'notes',
];

function pickFields(body) {
  const payload = {};
  for (const field of ALLOWED_FIELDS) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    }
  }
  return payload;
}

export const getApplications = asyncHandler(async (req, res) => {
  const { search, status, company, role, sort = 'newest' } = req.query;
  const query = { user: req.user._id };

  if (status && status !== 'All') {
    query.status = status;
  }

  if (company?.trim()) {
    query.companyName = { $regex: company.trim(), $options: 'i' };
  }

  if (role?.trim()) {
    query.jobTitle = { $regex: role.trim(), $options: 'i' };
  }

  if (search?.trim()) {
    const regex = { $regex: search.trim(), $options: 'i' };
    query.$or = [{ companyName: regex }, { jobTitle: regex }, { location: regex }];
  }

  const sortOrder = sort === 'oldest' ? { applicationDate: 1, createdAt: 1 } : { applicationDate: -1, createdAt: -1 };
  const applications = await JobApplication.find(query).sort(sortOrder);

  res.json({
    success: true,
    count: applications.length,
    applications,
  });
});

export const getApplicationStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const applications = await JobApplication.find({ user: userId }).sort({ applicationDate: -1 });

  const statusCounts = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, 0]));
  for (const app of applications) {
    if (statusCounts[app.status] !== undefined) {
      statusCounts[app.status] += 1;
    }
  }

  const total = applications.length;
  const inProgress = statusCounts.Applied + statusCounts.Assessment + statusCounts.Interview;
  const interviews = statusCounts.Interview;
  const offers = statusCounts.Offer;
  const rejections = statusCounts.Rejected;
  const submitted = total - statusCounts.Saved;
  const successRate = submitted > 0 ? Math.round(((interviews + offers) / submitted) * 100) : 0;

  const activityMap = new Map();
  for (const app of applications) {
    const date = new Date(app.applicationDate || app.createdAt);
    const key = date.toISOString().slice(0, 7); // YYYY-MM
    const label = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    const existing = activityMap.get(key) || { key, label, count: 0 };
    existing.count += 1;
    activityMap.set(key, existing);
  }

  const activity = Array.from(activityMap.values())
    .sort((a, b) => a.key.localeCompare(b.key))
    .slice(-8)
    .map(({ label, count }) => ({ label, count }));

  const distribution = APPLICATION_STATUSES.map((status) => ({
    status,
    count: statusCounts[status],
  }));

  res.json({
    success: true,
    stats: {
      total,
      inProgress,
      interviews,
      offers,
      rejections,
      successRate: `${successRate}%`,
    },
    activity,
    distribution,
    recentApplications: applications.slice(0, 5),
  });
});

export const getApplicationById = asyncHandler(async (req, res) => {
  const application = await JobApplication.findOne({ _id: req.params.id, user: req.user._id });
  if (!application) {
    throw new ApiError(404, 'Job application not found.');
  }

  res.json({
    success: true,
    application,
  });
});

export const createApplication = asyncHandler(async (req, res) => {
  const payload = pickFields(req.body);
  const application = await JobApplication.create({
    ...payload,
    user: req.user._id,
  });

  res.status(201).json({
    success: true,
    application,
  });
});

export const updateApplication = asyncHandler(async (req, res) => {
  const payload = pickFields(req.body);
  const application = await JobApplication.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    payload,
    { new: true, runValidators: true }
  );

  if (!application) {
    throw new ApiError(404, 'Job application not found.');
  }

  res.json({
    success: true,
    application,
  });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!APPLICATION_STATUSES.includes(status)) {
    throw new ApiError(400, `Invalid status. Allowed values: ${APPLICATION_STATUSES.join(', ')}`);
  }

  const application = await JobApplication.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { status },
    { new: true, runValidators: true }
  );

  if (!application) {
    throw new ApiError(404, 'Job application not found.');
  }

  res.json({
    success: true,
    application,
  });
});

export const deleteApplication = asyncHandler(async (req, res) => {
  const application = await JobApplication.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Job application not found.');
  }

  res.json({
    success: true,
    message: 'Job application deleted.',
  });
});
