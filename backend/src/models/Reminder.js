import mongoose from 'mongoose';

export const REMINDER_TYPES = ['Interview', 'Follow-up', 'Assessment', 'Deadline', 'Other'];

const reminderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobApplication',
      default: null,
    },
    title: {
      type: String,
      required: [true, 'Reminder title is required'],
      trim: true,
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    type: {
      type: String,
      enum: REMINDER_TYPES,
      default: 'Follow-up',
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1500, 'Notes cannot exceed 1500 characters'],
      default: '',
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

reminderSchema.index({ user: 1, dueDate: 1 });

const Reminder = mongoose.model('Reminder', reminderSchema);
export default Reminder;
