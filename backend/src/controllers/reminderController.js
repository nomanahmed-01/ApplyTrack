import JobApplication from '../models/JobApplication.js';
import Reminder from '../models/Reminder.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getReminders = asyncHandler(async (req, res) => {
  const { includeCompleted = 'true' } = req.query;
  const query = { user: req.user._id };
  if (includeCompleted === 'false') {
    query.completed = false;
  }

  const reminders = await Reminder.find(query)
    .populate('application', 'companyName jobTitle status')
    .sort({ completed: 1, dueDate: 1 });

  res.json({
    success: true,
    count: reminders.length,
    reminders,
  });
});

export const createReminder = asyncHandler(async (req, res) => {
  const { title, type, dueDate, notes, application } = req.body;

  if (application) {
    const ownedApp = await JobApplication.findOne({ _id: application, user: req.user._id });
    if (!ownedApp) {
      throw new ApiError(404, 'Linked job application not found.');
    }
  }

  const reminder = await Reminder.create({
    user: req.user._id,
    title,
    type,
    dueDate,
    notes: notes || '',
    application: application || null,
  });

  await reminder.populate('application', 'companyName jobTitle status');

  res.status(201).json({
    success: true,
    reminder,
  });
});

export const updateReminder = asyncHandler(async (req, res) => {
  const { title, type, dueDate, notes, completed, application } = req.body;
  const updates = {};

  if (title !== undefined) updates.title = title;
  if (type !== undefined) updates.type = type;
  if (dueDate !== undefined) updates.dueDate = dueDate;
  if (notes !== undefined) updates.notes = notes;
  if (completed !== undefined) updates.completed = Boolean(completed);
  if (application !== undefined) {
    if (application) {
      const ownedApp = await JobApplication.findOne({ _id: application, user: req.user._id });
      if (!ownedApp) {
        throw new ApiError(404, 'Linked job application not found.');
      }
      updates.application = application;
    } else {
      updates.application = null;
    }
  }

  const reminder = await Reminder.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    updates,
    { new: true, runValidators: true }
  ).populate('application', 'companyName jobTitle status');

  if (!reminder) {
    throw new ApiError(404, 'Reminder not found.');
  }

  res.json({
    success: true,
    reminder,
  });
});

export const deleteReminder = asyncHandler(async (req, res) => {
  const reminder = await Reminder.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!reminder) {
    throw new ApiError(404, 'Reminder not found.');
  }

  res.json({
    success: true,
    message: 'Reminder deleted.',
  });
});
