import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Bell,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Clock,
  Plus,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { applicationsApi } from '../api/applicationsApi';
import { getErrorMessage } from '../api/client';
import { remindersApi } from '../api/remindersApi';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import ActivityChart from '../components/dashboard/ActivityChart';
import StatusDistributionChart from '../components/dashboard/StatusDistributionChart';
import { formatDate, formatDateTime } from '../utils/formatters';

const DEFAULT_STATS = {
  total: 0,
  inProgress: 0,
  interviews: 0,
  offers: 0,
  rejections: 0,
  successRate: '0%',
};

export default function DashboardPage() {
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [activityData, setActivityData] = useState([]);
  const [distributionData, setDistributionData] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [upcomingReminders, setUpcomingReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const [statsRes, remindersRes] = await Promise.all([
          applicationsApi.getStats(),
          remindersApi.list({ includeCompleted: 'false' }),
        ]);
        if (!active) return;
        setStats(statsRes.stats || DEFAULT_STATS);
        setActivityData(statsRes.activity || []);
        setDistributionData(statsRes.distribution || []);
        setRecentApplications(statsRes.recentApplications || []);
        setUpcomingReminders((remindersRes.reminders || []).slice(0, 5));
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, 'Failed to load dashboard overview.'));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading dashboard..." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of your job search momentum, pipeline health, and recent activity."
        actions={
          <Link to="/applications" className="btn-primary">
            <Plus className="h-4 w-4" />
            <span>New Application</span>
          </Link>
        }
      />

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard title="Total Applied" value={stats.total} subtitle="All tracked roles" icon={Briefcase} />
        <StatCard
          title="In Progress"
          value={stats.inProgress}
          subtitle="Active pipeline"
          icon={Clock}
          iconBg="bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400"
        />
        <StatCard
          title="Interviews"
          value={stats.interviews}
          subtitle="Scheduled rounds"
          icon={CalendarClock}
          iconBg="bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400"
        />
        <StatCard
          title="Offers"
          value={stats.offers}
          subtitle="Offers received"
          icon={Award}
          iconBg="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400"
        />
        <StatCard
          title="Rejections"
          value={stats.rejections}
          subtitle="Closed applications"
          icon={XCircle}
          iconBg="bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400"
        />
        <StatCard
          title="Success Rate"
          value={stats.successRate}
          subtitle="Interview / Offer ratio"
          icon={TrendingUp}
          iconBg="bg-violet-50 text-violet-600 dark:bg-violet-950/70 dark:text-violet-400"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ActivityChart data={activityData} />
        </div>
        <div>
          <StatusDistributionChart data={distributionData} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Recent Applications
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest updates across your job search
              </p>
            </div>
            <Link
              to="/applications"
              className="text-sm font-medium text-brand-600 hover:text-brand-500 dark:text-brand-400"
            >
              View all
            </Link>
          </div>

          {recentApplications.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No applications recorded yet"
              description="Add your first job application to track interviews, offers, and activity."
              action={
                <Link to="/applications" className="btn-primary">
                  <Plus className="h-4 w-4" />
                  <span>Go to Applications</span>
                </Link>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="pb-3 font-medium">Company</th>
                    <th className="pb-3 font-medium">Role</th>
                    <th className="pb-3 font-medium">Location</th>
                    <th className="pb-3 font-medium">Applied</th>
                    <th className="pb-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentApplications.map((app) => (
                    <tr key={app._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 font-medium text-slate-900 dark:text-slate-100">
                        {app.companyName}
                      </td>
                      <td className="py-3 text-slate-600 dark:text-slate-300">{app.jobTitle}</td>
                      <td className="py-3 text-slate-500 dark:text-slate-400">
                        {app.location || '—'}
                      </td>
                      <td className="py-3 text-slate-500 dark:text-slate-400">
                        {formatDate(app.applicationDate)}
                      </td>
                      <td className="py-3">
                        <StatusBadge status={app.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Upcoming Reminders
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Interviews &amp; follow-ups
              </p>
            </div>
            <Link
              to="/reminders"
              className="text-sm font-medium text-brand-600 hover:text-brand-500 dark:text-brand-400"
            >
              Manage
            </Link>
          </div>

          {upcomingReminders.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No upcoming reminders"
              description="Schedule interview or follow-up reminders to stay prepared."
            />
          ) : (
            <div className="space-y-3">
              {upcomingReminders.map((rem) => (
                <div
                  key={rem._id}
                  className="rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {rem.title}
                    </p>
                    <span className="badge shrink-0 bg-brand-50 text-brand-700 dark:bg-brand-950/70 dark:text-brand-300">
                      {rem.type}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {formatDateTime(rem.dueDate)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
