import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { api, normalizeApiError } from '../../services/api.js';
import {
  BarChartIcon,
  CheckCircleIcon,
  ClipboardListIcon,
  ClockIcon,
  StarIcon,
  UsersIcon,
} from '../../components/icons.jsx';
import {
  BarBreakdown,
  ErrorState,
  KpiCard,
  LoadingState,
  SectionHeader,
} from './shared.jsx';

export default function AdminPerformance() {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.getAdminPerformance(token);
      setData(response);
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
    return <LoadingState label="Crunching performance metrics…" />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={load} />;
  }

  const metrics = data?.metrics || {};
  const officers = data?.officers || [];
  const totalCitizens = Number(metrics.total_citizens) || 0;
  const activeCitizens = Number(metrics.active_citizens) || 0;
  const participation =
    totalCitizens > 0
      ? Number(((activeCitizens / totalCitizens) * 100).toFixed(1))
      : 0;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Performance analytics"
        subtitle="Individual officer output and city-wide citizen participation metrics."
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
          icon={CheckCircleIcon}
          tone="bg-emerald-50 text-emerald-600 ring-emerald-100"
        />
        <KpiCard
          label="Citizen participation"
          value={participation}
          suffix="%"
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

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Resolved',
            value: Number(metrics.resolved) || 0,
            tone: 'text-emerald-600',
          },
          {
            label: 'Pending',
            value: Number(metrics.pending) || 0,
            tone: 'text-amber-600',
          },
          {
            label: 'Public complaints',
            value: Number(metrics.public_complaints) || 0,
            tone: 'text-blue-600',
          },
          {
            label: 'Private complaints',
            value: Number(metrics.private_complaints) || 0,
            tone: 'text-slate-600',
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
          >
            <p className="text-xs font-medium text-slate-500">{item.label}</p>
            <p className={`mt-1 text-xl font-bold ${item.tone}`}>{item.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-1 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-bold tracking-tight text-slate-900">
              Officer performance
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Workload, resolution rate and citizen feedback per official.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            <ClockIcon className="h-3.5 w-3.5" />
            {officers.length} officials
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Officer</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3 text-center">Assigned</th>
                <th className="px-4 py-3 text-center">Resolved</th>
                <th className="px-4 py-3 text-center">Pending</th>
                <th className="px-4 py-3">Resolution %</th>
                <th className="px-4 py-3 text-center">Rating</th>
                <th className="px-4 py-3 text-center">Avg days</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {officers.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12 text-center text-sm text-slate-500"
                  >
                    No officials with assignments yet.
                  </td>
                </tr>
              )}
              {officers.map((officer) => {
                const assigned = Number(officer.assigned_total) || 0;
                const resolved = Number(officer.resolved) || 0;
                const pending = Number(officer.pending) || 0;
                const rate =
                  assigned > 0
                    ? Number(((resolved / assigned) * 100).toFixed(1))
                    : 0;
                const rating = Number(officer.average_rating);
                return (
                  <tr key={officer.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">
                        {officer.username}
                      </p>
                      <p className="text-xs text-slate-500">{officer.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {officer.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center font-semibold text-slate-800">
                      {assigned}
                    </td>
                    <td className="px-4 py-3 text-center font-semibold text-emerald-600">
                      {resolved}
                    </td>
                    <td className="px-4 py-3 text-center font-semibold text-amber-600">
                      {pending}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{ width: `${Math.min(rate, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-700">
                          {rate}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {Number.isFinite(rating) && rating > 0 ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                          <StarIcon className="h-3.5 w-3.5" />
                          {rating.toFixed(2)}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center text-slate-600">
                      {officer.average_resolution_days ?? '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <BarBreakdown
          title="Status breakdown"
          rows={data?.status_breakdown || []}
          labelKey="status"
          valueKey="count"
          tone="bg-blue-500"
        />
        <BarBreakdown
          title="Category breakdown"
          rows={data?.category_breakdown || []}
          labelKey="category"
          valueKey="count"
          tone="bg-violet-500"
        />
        <BarBreakdown
          title="Department workload"
          rows={data?.department_breakdown || []}
          labelKey="department"
          valueKey="count"
          tone="bg-emerald-500"
        />
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-500 shadow-sm">
        <BarChartIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-400" />
        <p>
          Citizen participation is the share of registered citizens who have
          submitted at least one grievance. Resolution rate counts complaints
          marked <span className="font-semibold text-slate-700">Verified Resolved</span>{' '}
          against all complaints.
        </p>
      </div>
    </div>
  );
}
