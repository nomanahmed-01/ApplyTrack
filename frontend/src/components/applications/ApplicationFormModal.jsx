import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { getErrorMessage } from '../../api/client';
import { APPLICATION_STATUSES, EMPLOYMENT_TYPES } from '../../utils/constants';
import Modal from '../common/Modal';

const INITIAL_FORM = {
  companyName: '',
  jobTitle: '',
  location: '',
  salaryRange: '',
  employmentType: 'Full-time',
  status: 'Saved',
  companyWebsite: '',
  jobUrl: '',
  applicationDate: new Date().toISOString().slice(0, 10),
  jobDescription: '',
  notes: '',
};

export default function ApplicationFormModal({ isOpen, onClose, initialData = null, onSubmit }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialData) {
      setForm({
        companyName: initialData.companyName || '',
        jobTitle: initialData.jobTitle || '',
        location: initialData.location || '',
        salaryRange: initialData.salaryRange || '',
        employmentType: initialData.employmentType || 'Full-time',
        status: initialData.status || 'Saved',
        companyWebsite: initialData.companyWebsite || '',
        jobUrl: initialData.jobUrl || '',
        applicationDate: initialData.applicationDate
          ? new Date(initialData.applicationDate).toISOString().slice(0, 10)
          : new Date().toISOString().slice(0, 10),
        jobDescription: initialData.jobDescription || '',
        notes: initialData.notes || '',
      });
    } else {
      setForm({
        ...INITIAL_FORM,
        applicationDate: new Date().toISOString().slice(0, 10),
      });
    }
  }, [isOpen, initialData]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSubmit(form);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save job application.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Job Application' : 'Add Job Application'}
      subtitle="Record role details, compensation, links, and application progress."
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Company Name *
            </label>
            <input
              type="text"
              required
              value={form.companyName}
              onChange={handleChange('companyName')}
              placeholder="e.g. Stripe"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Job Title *
            </label>
            <input
              type="text"
              required
              value={form.jobTitle}
              onChange={handleChange('jobTitle')}
              placeholder="e.g. Frontend Engineer"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Location
            </label>
            <input
              type="text"
              value={form.location}
              onChange={handleChange('location')}
              placeholder="e.g. Remote / New York, NY"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Salary Range
            </label>
            <input
              type="text"
              value={form.salaryRange}
              onChange={handleChange('salaryRange')}
              placeholder="e.g. $120k - $150k"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Employment Type
            </label>
            <select
              value={form.employmentType}
              onChange={handleChange('employmentType')}
              className="input-field"
            >
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Status
            </label>
            <select value={form.status} onChange={handleChange('status')} className="input-field">
              {APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Company Website
            </label>
            <input
              type="url"
              value={form.companyWebsite}
              onChange={handleChange('companyWebsite')}
              placeholder="https://company.com"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Job Application URL
            </label>
            <input
              type="url"
              value={form.jobUrl}
              onChange={handleChange('jobUrl')}
              placeholder="https://company.com/careers/role"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Application Date
            </label>
            <input
              type="date"
              value={form.applicationDate}
              onChange={handleChange('applicationDate')}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Job Description
          </label>
          <textarea
            rows={4}
            value={form.jobDescription}
            onChange={handleChange('jobDescription')}
            placeholder="Paste key responsibilities and requirements..."
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Notes
          </label>
          <textarea
            rows={2}
            value={form.notes}
            onChange={handleChange('notes')}
            placeholder="Recruiter contacts, referrals, or next steps..."
            className="input-field"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{saving ? 'Saving...' : initialData ? 'Save Changes' : 'Add Application'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
