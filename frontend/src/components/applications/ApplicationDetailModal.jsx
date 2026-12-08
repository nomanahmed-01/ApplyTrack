import { Calendar, DollarSign, ExternalLink, Globe, MapPin, Pencil, Trash2 } from 'lucide-react';
import { formatDate } from '../../utils/formatters';
import Modal from '../common/Modal';
import StatusBadge from '../common/StatusBadge';

export default function ApplicationDetailModal({ application, onClose, onEdit, onDelete }) {
  if (!application) return null;

  return (
    <Modal
      isOpen={Boolean(application)}
      onClose={onClose}
      title={application.jobTitle}
      subtitle={application.companyName}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={application.status} />
            <span className="badge bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {application.employmentType || 'Full-time'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(application);
              }}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(application._id)}
              className="btn-ghost px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>

        <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm dark:border-slate-800 dark:bg-slate-800/40 sm:grid-cols-3">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{application.location || 'Location not specified'}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <DollarSign className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{application.salaryRange || 'Salary not listed'}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
            <span>Applied {formatDate(application.applicationDate)}</span>
          </div>
        </div>

        {(application.companyWebsite || application.jobUrl) && (
          <div className="flex flex-wrap gap-3">
            {application.companyWebsite && (
              <a
                href={application.companyWebsite}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>Company Website</span>
              </a>
            )}
            {application.jobUrl && (
              <a
                href={application.jobUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Job Posting</span>
              </a>
            )}
          </div>
        )}

        {application.jobDescription && (
          <div>
            <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Job Description
            </h3>
            <p className="whitespace-pre-line rounded-lg border border-slate-200 bg-white p-3.5 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              {application.jobDescription}
            </p>
          </div>
        )}

        {application.notes && (
          <div>
            <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Notes
            </h3>
            <p className="whitespace-pre-line rounded-lg border border-slate-200 bg-white p-3.5 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              {application.notes}
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}
