import { useCallback, useEffect, useState } from 'react';
import { GripVertical, MapPin, Plus } from 'lucide-react';
import { applicationsApi } from '../api/applicationsApi';
import { getErrorMessage } from '../api/client';
import ApplicationDetailModal from '../components/applications/ApplicationDetailModal';
import ApplicationFormModal from '../components/applications/ApplicationFormModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import PageHeader from '../components/common/PageHeader';
import { APPLICATION_STATUSES, STATUS_CONFIG } from '../utils/constants';
import { formatDate } from '../utils/formatters';

export default function PipelinePage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverStatus, setDragOverStatus] = useState(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [viewingApp, setViewingApp] = useState(null);

  const fetchApplications = useCallback(async () => {
    setError('');
    try {
      const data = await applicationsApi.list();
      setApplications(data.applications || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load pipeline applications.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const moveApplication = async (id, nextStatus) => {
    const target = applications.find((item) => item._id === id);
    if (!target || target.status === nextStatus) return;

    const previous = applications;
    setApplications((prev) =>
      prev.map((item) => (item._id === id ? { ...item, status: nextStatus } : item))
    );

    try {
      await applicationsApi.updateStatus(id, nextStatus);
    } catch (err) {
      setApplications(previous);
      setError(getErrorMessage(err, 'Unable to update application status.'));
    }
  };

  const handleSave = async (payload) => {
    if (editingApp) {
      const data = await applicationsApi.update(editingApp._id, payload);
      setApplications((prev) =>
        prev.map((item) => (item._id === editingApp._id ? data.application : item))
      );
      setEditingApp(null);
    } else {
      const data = await applicationsApi.create(payload);
      setApplications((prev) => [data.application, ...prev]);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this job application?')) return;
    try {
      await applicationsApi.remove(id);
      setApplications((prev) => prev.filter((item) => item._id !== id));
      setViewingApp(null);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete application.'));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Application Pipeline"
        description="Drag and drop cards or change stage selectors to move applications through your hiring funnel."
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingApp(null);
              setFormOpen(true);
            }}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" />
            <span>Add Application</span>
          </button>
        }
      />

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading pipeline..." />
      ) : (
        <div className="grid gap-4 pb-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {APPLICATION_STATUSES.map((status) => {
            const config = STATUS_CONFIG[status] || STATUS_CONFIG.Saved;
            const columnItems = applications.filter((item) => item.status === status);
            const isOver = dragOverStatus === status;

            return (
              <section
                key={status}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverStatus(status);
                }}
                onDragLeave={() => setDragOverStatus(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverStatus(null);
                  const id = e.dataTransfer.getData('text/plain') || draggedId;
                  if (id) moveApplication(id, status);
                  setDraggedId(null);
                }}
                className={`flex min-h-[26rem] flex-col rounded-xl border p-3 transition-colors ${
                  isOver
                    ? 'border-brand-400 bg-brand-50/60 dark:border-brand-500 dark:bg-brand-950/30'
                    : 'border-slate-200 bg-slate-100/70 dark:border-slate-800 dark:bg-slate-900/60'
                }`}
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${config.dot}`} />
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {status}
                    </h2>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-600 shadow-sm dark:bg-slate-800 dark:text-slate-300">
                    {columnItems.length}
                  </span>
                </div>

                {columnItems.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200/90 p-4 text-center dark:border-slate-800">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Drop cards here
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {columnItems.map((app) => (
                      <article
                        key={app._id}
                        draggable
                        onDragStart={(e) => {
                          setDraggedId(app._id);
                          e.dataTransfer.setData('text/plain', app._id);
                        }}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDragOverStatus(null);
                        }}
                        className="card-hover cursor-grab p-3 active:cursor-grabbing"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setViewingApp(app)}
                            className="min-w-0 flex-1 text-left"
                          >
                            <p className="truncate text-sm font-semibold text-slate-900 hover:text-brand-600 dark:text-slate-100 dark:hover:text-brand-400">
                              {app.jobTitle}
                            </p>
                            <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                              {app.companyName}
                            </p>
                          </button>
                          <GripVertical className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                        </div>

                        {app.location && (
                          <div className="mt-2 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span className="truncate">{app.location}</span>
                          </div>
                        )}

                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2 dark:border-slate-800">
                          <span className="text-[11px] text-slate-400">
                            {formatDate(app.applicationDate)}
                          </span>
                          <select
                            value={app.status}
                            onChange={(e) => moveApplication(app._id, e.target.value)}
                            aria-label={`Move ${app.jobTitle} status`}
                            className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            {APPLICATION_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      <ApplicationFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingApp(null);
        }}
        initialData={editingApp}
        onSubmit={handleSave}
      />

      <ApplicationDetailModal
        application={viewingApp}
        onClose={() => setViewingApp(null)}
        onEdit={(app) => {
          setEditingApp(app);
          setFormOpen(true);
        }}
        onDelete={handleDelete}
      />
    </div>
  );
}
