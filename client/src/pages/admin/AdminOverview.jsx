import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { api, normalizeApiError } from '../../services/api.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import {
  ArrowRightIcon,
  BarChartIcon,
  ClipboardListIcon,
  StarIcon,
  UsersIcon,
} from '../../components/icons.jsx';
import {
  BarBreakdown,
  ErrorState,
  KpiCard,
  LoadingState,
  SectionHeader,
  formatDateTime,
} from './shared.jsx';

export default function AdminOverview({ onNavigate }) {
  const { token } = useAuth();
  const [performance, setPerformance] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [performanceData, complaintData] = await Promise.all([
        api.getAdminPerformance(token),
        api.getAdminComplaints(token),
      ]);
      setPerformance(performanceData);
      setComplaints(complaintData.complaints || []);
    } catch (err) {
      setError(normalizeApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (loading) {
    return <LoadingState label="Loading the command center…" />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={load} />;
  }

  const metrics = performance?.metrics || {};
  const statusRows = performance?.status_breakdown || [];
  const departmentRows = (performance?.department_breakdown || []).slice(0, 5);
  const recent = complaints.slice(0, 6);

  const quickActions = [
    {
      label: 'Manage complaints',
      description: 'Edit any grievance field, reassign departments and change status.',
      tab: 'complaints',
      icon: ClipboardListIcon,
      tone: 'bg-blue-50 text-blue-600 ring-blue-100',
    },
    {
      label: 'Manage users',
      description: 'Update usernames, emails, roles and reset passwords.',
      tab: 'users',
      icon: UsersIcon,
      tone: 'bg-violet-50 text-violet-600 ring-violet-100',
    },
    {
      label: 'Officer performance',
      description: 'See per-officer workload, resolution rate and citizen ratings.',
      tab: 'performance',
      icon: BarChartIcon,
      tone: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Command center"
        subtitle="A complete, real-time view of complaints, citizens and field performance."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total complaints"
          value={Number(metrics.total_complaints) || 0}
          icon={ClipboardListIcon}
          tone="bg-blue-50 text-blue-600 ring-blue-100"
        />
        <KpiCard
          label="Resolution rate"
          value={Number(metrics.resolution_rate) || 0}
          suffix="%"
          icon={BarChartIcon}
          tone="bg-emerald-50 text-emerald-600 ring-emerald-100"
        />
        <KpiCard
          label="Citizens onboard"
          value={Number(metrics.total_citizens) || 0}
          icon={UsersIcon}
          tone="bg-violet-50 text-violet-600 ring-violet-100"
        />
        <KpiCard
          label="Avg citizen rating"
          value={Number(metrics.average_rating) || 0}
          suffix="/ 5"
          icon={StarIcon}
          tone="bg-amber-50 text-amber-600 ring-amber-100"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="text-sm font-bold tracking-tight text-slate-900">
                Latest complaints
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Newest submissions across the city.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('complaints')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
            >
              View all
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {recent.length === 0 && (
              <p className="px-5 py-10 text-center text-sm text-slate-500">
                No complaints yet.
              </p>
            )}
            {recent.map((complaint) => (
              <div
                key={complaint.id}
                className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    <span className="mr-2 text-xs font-bold text-slate-400">
                      #{complaint.id}
                    </span>
                    {complaint.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {complaint.citizen_name || 'Unknown citizen'} ·{' '}
                    {complaint.category_name || 'Uncategorised'} ·{' '}
                    {formatDateTime(complaint.submission_timestamp)}
                  </p>
                </div>
                <StatusBadge status={complaint.status} />
              </div>
            ))}
          </div>
        </div>

        <BarBreakdown
          title="Status distribution"
          rows={statusRows}
          labelKey="status"
          valueKey="count"
          tone="bg-blue-500"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.tab}
              type="button"
              onClick={() => onNavigate(action.tab)}
              className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
            >
              <span
                className={`grid h-10 w-10 place-items-center rounded-xl ring-1 ring-inset ${action.tone}`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm font-bold text-slate-900">
                {action.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {action.description}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 group-hover:gap-2">
                Open
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </span>
            </button>
          );
        })}
      </div>

      <BarBreakdown
        title="Department workload"
        rows={departmentRows}
        labelKey="department"
        valueKey="count"
        tone="bg-indigo-500"
      />
    </div>
  );
}
