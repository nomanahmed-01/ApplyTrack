import { useCallback, useEffect, useState } from 'react';
import { Bell, CalendarClock, CheckCircle2, Circle, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { applicationsApi } from '../api/applicationsApi';
import { getErrorMessage } from '../api/client';
import { remindersApi } from '../api/remindersApi';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';
import PageHeader from '../components/common/PageHeader';
import { REMINDER_TYPES } from '../utils/constants';
import { formatDateTime } from '../utils/formatters';

const INITIAL_FORM = {
  title: '',
  type: 'Interview',
  dueDate: '',
  application: '',
  notes: '',
};

function toLocalDateTimeInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

export default function RemindersPage() {
  const [reminders, setReminders] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setError('');
    try {
      const [remRes, appRes] = await Promise.all([remindersApi.list(), applicationsApi.list()]);
      setReminders(remRes.reminders || []);
      setApplications(appRes.applications || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load reminders.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditingReminder(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEditModal = (reminder) => {
    setEditingReminder(reminder);
    setForm({
      title: reminder.title || '',
      type: reminder.type || 'Interview',
      dueDate: toLocalDateTimeInput(reminder.dueDate),
      application: reminder.application?._id || '',
      notes: reminder.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        dueDate: new Date(form.dueDate).toISOString(),
        application: form.application || null,
      };
      if (editingReminder) {
        const data = await remindersApi.update(editingReminder._id, payload);
        setReminders((prev) =>
          prev.map((item) => (item._id === editingReminder._id ? data.reminder : item))
        );
      } else {
        const data = await remindersApi.create(payload);
        setReminders((prev) => [...prev, data.reminder]);
      }
      setModalOpen(false);
      setEditingReminder(null);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save reminder.'));
    } finally {
      setSaving(false);
    }
  };

  const toggleCompleted = async (reminder) => {
    try {
      const data = await remindersApi.update(reminder._id, { completed: !reminder.completed });
      setReminders((prev) =>
        prev.map((item) => (item._id === reminder._id ? data.reminder : item))
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update reminder status.'));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this reminder?')) return;
    try {
      await remindersApi.remove(id);
      setReminders((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete reminder.'));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reminders"
        description="Stay on top of upcoming interviews, assessments, and application follow-ups."
        actions={
          <button type="button" onClick={openCreateModal} className="btn-primary">
            <Plus className="h-4 w-4" />
            <span>New Reminder</span>
          </button>
        }
      />

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="card p-6">
        {loading ? (
          <LoadingSpinner label="Loading reminders..." />
        ) : reminders.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No reminders scheduled"
            description="Create reminders for interviews, assessment deadlines, or recruiter follow-ups."
            action={
              <button type="button" onClick={openCreateModal} className="btn-primary">
                <Plus className="h-4 w-4" />
                <span>Create Reminder</span>
              </button>
            }
          />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {reminders.map((reminder) => (
              <div
                key={reminder._id}
                className="flex flex-col justify-between gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleCompleted(reminder)}
                    className="mt-0.5 text-slate-400 transition-colors hover:text-brand-600 dark:hover:text-brand-400"
                    aria-label={reminder.completed ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {reminder.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className={`text-sm font-semibold ${
                          reminder.completed
                            ? 'text-slate-400 line-through dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {reminder.title}
                      </p>
                      <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-950/70 dark:text-brand-300">
                        {reminder.type}
                      </span>
                      {reminder.application && (
                        <span className="badge bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {reminder.application.companyName} — {reminder.application.jobTitle}
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <CalendarClock className="h-3.5 w-3.5" />
                      <span>{formatDateTime(reminder.dueDate)}</span>
                    </div>

                    {reminder.notes && (
                      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                        {reminder.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => openEditModal(reminder)}
                    className="btn-ghost p-1.5"
                    aria-label="Edit reminder"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(reminder._id)}
                    className="btn-ghost p-1.5 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    aria-label="Delete reminder"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingReminder(null);
        }}
        title={editingReminder ? 'Edit Reminder' : 'Create Reminder'}
        subtitle="Schedule an interview or follow-up reminder."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Technical interview with Acme"
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Type
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="input-field"
              >
                {REMINDER_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Due Date &amp; Time *
              </label>
              <input
                type="datetime-local"
                required
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          {applications.length > 0 && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Link to Job Application (optional)
              </label>
              <select
                value={form.application}
                onChange={(e) => setForm({ ...form, application: e.target.value })}
                className="input-field"
              >
                <option value="">None</option>
                {applications.map((app) => (
                  <option key={app._id} value={app._id}>
                    {app.companyName} — {app.jobTitle}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Notes
            </label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Meeting link, preparation notes, or contact name..."
              className="input-field"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setModalOpen(false);
                setEditingReminder(null);
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{saving ? 'Saving...' : editingReminder ? 'Save Changes' : 'Create Reminder'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
