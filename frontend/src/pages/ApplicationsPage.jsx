import { useCallback, useEffect, useState } from 'react';
import { Briefcase, Eye, Filter, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { applicationsApi } from '../api/applicationsApi';
import { getErrorMessage } from '../api/client';
import ApplicationDetailModal from '../components/applications/ApplicationDetailModal';
import ApplicationFormModal from '../components/applications/ApplicationFormModal';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { APPLICATION_STATUSES } from '../utils/constants';
import { formatDate } from '../utils/formatters';

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const [formOpen, setFormOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [viewingApp, setViewingApp] = useState(null);

  const fetchApplications = useCallback(async () => {
    setError('');
    try {
      const data = await applicationsApi.list({
        search: search || undefined,
        company: companyFilter || undefined,
        role: roleFilter || undefined,
        status: statusFilter !== 'All' ? statusFilter : undefined,
        sort: sortBy,
      });
      setApplications(data.applications || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load job applications.'));
    } finally {
      setLoading(false);
    }
  }, [search, companyFilter, roleFilter, statusFilter, sortBy]);

  useEffect(() => {
    const timer = setTimeout(fetchApplications, 200);
    return () => clearTimeout(timer);
  }, [fetchApplications]);

  const handleCreateOrUpdate = async (payload) => {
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
      if (viewingApp?._id === id) setViewingApp(null);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete application.'));
    }
  };

  const openCreateModal = () => {
    setEditingApp(null);
    setFormOpen(true);
  };

  const openEditModal = (app) => {
    setEditingApp(app);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Job Applications"
        description="Search, filter, and manage all your job applications in one place."
        actions={
          <button type="button" onClick={openCreateModal} className="btn-primary">
            <Plus className="h-4 w-4" />
            <span>Add Application</span>
          </button>
        }
      />

      <div className="card p-4">
        <div className="grid gap-3 md:grid-cols-5">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, role, or location..."
              className="input-field pl-9"
            />
          </div>

          <input
            type="text"
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            placeholder="Filter by company"
            className="input-field"
          />

          <input
            type="text"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            placeholder="Filter by role"
            className="input-field"
          />

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Filter className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field pl-9"
                aria-label="Filter by status"
              >
                <option value="All">All Statuses</option>
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field w-32"
              aria-label="Sort by date"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="card overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Loading applications..." />
        ) : applications.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Briefcase}
              title="No matching job applications"
              description="Add a new job application or adjust your active search and filter criteria."
              action={
                <button type="button" onClick={openCreateModal} className="btn-primary">
                  <Plus className="h-4 w-4" />
                  <span>Add Application</span>
                </button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <th className="px-5 py-3.5 font-medium">Company</th>
                  <th className="px-5 py-3.5 font-medium">Job Title</th>
                  <th className="px-5 py-3.5 font-medium">Location</th>
                  <th className="px-5 py-3.5 font-medium">Salary</th>
                  <th className="px-5 py-3.5 font-medium">Applied</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-slate-100">
                      {app.companyName}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300">{app.jobTitle}</td>
                    <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">
                      {app.location || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">
                      {app.salaryRange || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">
                      {formatDate(app.applicationDate)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setViewingApp(app)}
                          className="btn-ghost p-1.5"
                          aria-label="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(app)}
                          className="btn-ghost p-1.5"
                          aria-label="Edit application"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(app._id)}
                          className="btn-ghost p-1.5 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                          aria-label="Delete application"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ApplicationFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingApp(null);
        }}
        initialData={editingApp}
        onSubmit={handleCreateOrUpdate}
      />

      <ApplicationDetailModal
        application={viewingApp}
        onClose={() => setViewingApp(null)}
        onEdit={openEditModal}
        onDelete={handleDelete}
      />
    </div>
  );
}
