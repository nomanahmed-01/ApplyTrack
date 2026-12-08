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

export const REMINDER_TYPES = ['Interview', 'Follow-up', 'Assessment', 'Deadline', 'Other'];

export const STATUS_CONFIG = {
  Saved: {
    badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    dot: 'bg-slate-400',
    chart: '#64748b',
  },
  Applied: {
    badge: 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300',
    dot: 'bg-blue-500',
    chart: '#3b82f6',
  },
  Assessment: {
    badge: 'bg-violet-50 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300',
    dot: 'bg-violet-500',
    chart: '#8b5cf6',
  },
  Interview: {
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300',
    dot: 'bg-amber-500',
    chart: '#f59e0b',
  },
  Offer: {
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
    dot: 'bg-emerald-500',
    chart: '#10b981',
  },
  Rejected: {
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300',
    dot: 'bg-rose-500',
    chart: '#f43f5e',
  },
};
