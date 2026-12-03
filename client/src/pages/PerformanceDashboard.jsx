import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import {
  AlertCircleIcon,
  BarChartIcon,
  BuildingIcon,
  CheckCircleIcon,
  ClockIcon,
  RefreshIcon,
  Spinner,
  StarIcon,
} from '../components/icons.jsx';

const formatNumber = (value) =>
  typeof value === 'number' ? value.toLocaleString() : value ?? 0;

function MetricCard({ label, value, icon: Icon, tone, suffix }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </p>
        <span
          className={`grid h-9 w-9 place-items-center rounded-xl ring-1 ring-inset ${tone}`}
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
        {formatNumber(value)}
        {suffix && (
          <span className="ml-1 text-base font-semibold text-slate-400">
            {suffix}
          </span>
        )}
      </p>
    </div>
  );
}

export default function PerformanceDashboard() {
  const toast = useToast();
  const [cityData, setCityData] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMetrics = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [city, deptRows] = await Promise.all([
        api.getCityPerformance(),
        api.getDepartmentPerformance(),
      ]);
      setCityData(city);
      setDepartments(deptRows);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadMetrics();
  }, [loadMetrics]);

  const metrics = cityData?.metrics || {};

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Accountability
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Performance dashboards
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Real-time municipal grievance resolution and accountability
            statistics.
          </p>
        </div>
        <button
          type="button"
          onClick={loadMetrics}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshIcon className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircleIcon className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" />
            <div>
              <p className="text-sm font-semibold text-red-800">
                Could not load performance data
              </p>
              <p className="mt-0.5 text-sm text-red-700">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadMetrics}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-300 bg-white px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
          >
            <RefreshIcon className="h-4 w-4" />
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-16 text-sm font-medium text-slate-500">
          <Spinner className="mr-2 h-5 w-5 text-blue-600" />
          Loading performance metrics…
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Total complaints"
              value={metrics.total_complaints}
              icon={BarChartIcon}
              tone="bg-blue-50 text-blue-600 ring-blue-100"
            />
            <MetricCard
              label="Verified resolved"
              value={metrics.verified_resolved}
              icon={CheckCircleIcon}
              tone="bg-emerald-50 text-emerald-600 ring-emerald-100"
            />
            <MetricCard
              label="Pending / active"
              value={metrics.pending}
              icon={ClockIcon}
              tone="bg-amber-50 text-amber-600 ring-amber-100"
            />
            <MetricCard
              label="Resolution rate"
              value={metrics.verified_resolution_rate_percent ?? 0}
              suffix="%"
              icon={StarIcon}
              tone="bg-violet-50 text-violet-600 ring-violet-100"
            />
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-600 shadow-sm">
            <StarIcon className="h-4 w-4 text-amber-500" />
            <span>
              Overall citizen rating:{' '}
              <strong className="font-semibold text-slate-900">
                {metrics.overall_average_rating
                  ? `${metrics.overall_average_rating} / 5`
                  : 'No ratings yet'}
              </strong>
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 p-5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-500">
                <BuildingIcon className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-bold tracking-tight text-slate-900">
                  Department workload & performance
                </h2>
                <p className="text-xs text-slate-500">
                  Resolution progress by responsible department
                </p>
              </div>
            </div>

            {departments.length === 0 ? (
              <p className="p-10 text-center text-sm text-slate-500">
                No department activity has been recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left">
                  <thead>
                    <tr className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3">Department</th>
                      <th className="px-5 py-3">Received</th>
                      <th className="px-5 py-3">Resolved</th>
                      <th className="px-5 py-3">Rejected</th>
                      <th className="px-5 py-3">Resolution progress</th>
                      <th className="px-5 py-3">Avg rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {departments.map((department) => {
                      const total = Number(department.total_received) || 0;
                      const resolved =
                        Number(department.verified_resolved) || 0;
                      const rate =
                        total > 0 ? Math.round((resolved / total) * 100) : 0;
                      return (
                        <tr
                          key={department.department_id ?? department.department_name}
                          className="transition hover:bg-slate-50"
                        >
                          <td className="px-5 py-4 text-sm font-semibold text-slate-900">
                            {department.department_name}
                          </td>
                          <td className="px-5 py-4 text-sm text-slate-700">
                            {formatNumber(total)}
                          </td>
                          <td className="px-5 py-4 text-sm font-medium text-emerald-700">
                            {formatNumber(resolved)}
                          </td>
                          <td className="px-5 py-4 text-sm text-red-600">
                            {formatNumber(department.rejected)}
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="h-1.5 w-28 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className="h-full rounded-full bg-emerald-500"
                                  style={{ width: `${rate}%` }}
                                />
                              </div>
                              <span className="text-xs font-semibold text-slate-500">
                                {rate}%
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-sm font-medium text-amber-600">
                            {department.average_rating
                              ? `${department.average_rating} ⭐`
                              : 'N/A'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
