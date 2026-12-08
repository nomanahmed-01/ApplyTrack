import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';
import { STATUS_CONFIG } from '../../utils/constants';
import EmptyState from '../common/EmptyState';

export default function StatusDistributionChart({ data = [] }) {
  const nonZero = data.filter((item) => item.count > 0);

  return (
    <div className="card p-5">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Status Distribution
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Breakdown across pipeline stages
        </p>
      </div>

      {nonZero.length === 0 ? (
        <EmptyState
          icon={PieChartIcon}
          title="No status breakdown yet"
          description="Add applications to visualize your current pipeline distribution."
        />
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={nonZero}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="45%"
                innerRadius={56}
                outerRadius={86}
                paddingAngle={3}
              >
                {nonZero.map((entry) => (
                  <Cell
                    key={entry.status}
                    fill={STATUS_CONFIG[entry.status]?.chart || '#6366f1'}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: '0.75rem',
                  border: '1px solid #e2e8f0',
                  fontSize: '0.75rem',
                }}
              />
              <Legend verticalAlign="bottom" height={36} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
