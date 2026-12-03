import React, { useEffect, useMemo, useState } from 'react';
import StatusBadge from '../components/StatusBadge.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { api } from '../services/api.js';
import {
  AlertCircleIcon,
  ArrowRightIcon,
  BarChartIcon,
  BuildingIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  InboxIcon,
  MapPinIcon,
  RefreshIcon,
  SearchIcon,
  ShieldCheckIcon,
  Spinner,
  XIcon,
} from '../components/icons.jsx';
import {
  AWAITING_STATUS,
  CLOSED_STATUSES,
  STATUS_FILTERS,
} from '../constants.js';

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10';

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

function StatPill({ label, value, icon: Icon, tone }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <span
        className={`grid h-9 w-9 place-items-center rounded-xl ring-1 ring-inset ${tone}`}
      >
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <p className="text-lg font-bold leading-none tracking-tight text-slate-900">
          {value}
        </p>
        <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </p>
      </div>
    </div>
  );
}

function PublicComplaintModal({ id, onClose, onSignIn }) {
  const toast = useToast();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await api.getPublicComplaintDetails(id);
        if (active) setComplaint(data.complaint);
      } catch (err) {
        if (active) {
          setError(err.message);
          toast.error(err.message);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm sm:p-8">
      <div className="relative my-4 w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <XIcon className="h-5 w-5" />
        </button>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-16 text-sm font-medium text-slate-500">
            <Spinner className="h-5 w-5 text-blue-600" />
            Loading complaint…
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-red-50 text-red-600">
              <AlertCircleIcon className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              Unable to load this complaint
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
              {error}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Close
            </button>
          </div>
        ) : complaint ? (
          <div className="space-y-5 p-6 sm:p-8">
            <div className="border-b border-slate-200 pb-5 pr-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-slate-400">
                  #{complaint.id}
                </span>
                <StatusBadge status={complaint.status} />
                <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                  Public
                </span>
              </div>
              <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
                {complaint.title}
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <MapPinIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-500" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Ward & locality
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-slate-800">
                    {complaint.ward_name || `Ward ${complaint.ward_id}`}
                    {complaint.locality_name
                      ? ` · ${complaint.locality_name}`
                      : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <BuildingIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-500" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Department
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-slate-800">
                    {complaint.department_name || 'Unassigned'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <CalendarIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-500" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Submitted
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-slate-800">
                    {formatDate(complaint.submission_timestamp)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <ShieldCheckIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-500" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Category
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-slate-800">
                    {complaint.category_name || 'General'}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Description
              </h3>
              <p className="whitespace-pre-line rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                {complaint.description}
              </p>
            </div>

            <div className="flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-blue-800">
                Sign in to track this grievance, submit your own, or see the full
                audit trail.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Sign in
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            </div>

            <p className="text-center text-xs text-slate-400">
              For privacy, citizen identity and internal notes are never shown
              on the public board.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function PublicComplaints({ onSignIn }) {
  const toast = useToast();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [selectedId, setSelectedId] = useState(null);

  const loadComplaints = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.getPublicComplaints();
      setComplaints(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return complaints.filter((complaint) => {
      const matchesSearch =
        !query ||
        [complaint.title, complaint.description, complaint.ward_name, complaint.category_name]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));
      const matchesStatus = status === 'ALL' || complaint.status === status;
      return matchesSearch && matchesStatus;
    });
  }, [complaints, search, status]);

  const totals = useMemo(
    () => ({
      total: complaints.length,
      active: complaints.filter((c) => !CLOSED_STATUSES.includes(c.status))
        .length,
      awaiting: complaints.filter((c) => c.status === AWAITING_STATUS).length,
      resolved: complaints.filter((c) => CLOSED_STATUSES.includes(c.status))
        .length,
    }),
    [complaints]
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-600/30">
              <ShieldCheckIcon className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-bold tracking-tight text-slate-900">
                CivicTrack
              </p>
              <p className="text-[11px] font-medium text-slate-500">
                Civitas City Accountability
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700"
          >
            Sign in
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Open to everyone
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Public grievance board
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            Browse complaints that citizens have chosen to make public. Personal
            details and internal notes stay private — sign in to see the full
            audit trail or report your own issue.
          </p>
        </div>

        {error && (
          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircleIcon className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" />
              <div>
                <p className="text-sm font-semibold text-red-800">
                  Could not load public grievances
                </p>
                <p className="mt-0.5 text-sm text-red-700">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadComplaints}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-300 bg-white px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
            >
              <RefreshIcon className="h-4 w-4" />
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="mt-8 flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-16 text-sm font-medium text-slate-500">
            <Spinner className="mr-2 h-5 w-5 text-blue-600" />
            Loading public grievances…
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatPill
                label="Public complaints"
                value={totals.total}
                icon={BarChartIcon}
                tone="bg-blue-50 text-blue-600 ring-blue-100"
              />
              <StatPill
                label="Active"
                value={totals.active}
                icon={ClockIcon}
                tone="bg-amber-50 text-amber-600 ring-amber-100"
              />
              <StatPill
                label="Awaiting verification"
                value={totals.awaiting}
                icon={AlertCircleIcon}
                tone="bg-violet-50 text-violet-600 ring-violet-100"
              />
              <StatPill
                label="Resolved"
                value={totals.resolved}
                icon={CheckCircleIcon}
                tone="bg-emerald-50 text-emerald-600 ring-emerald-100"
              />
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search public grievances…"
                  className={`${inputClass} pl-10`}
                />
              </div>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={`${inputClass} sm:w-64`}
              >
                <option value="ALL">All statuses</option>
                {STATUS_FILTERS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            {filtered.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
                  <InboxIcon className="h-7 w-7" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  No public grievances found
                </h3>
                <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                  {complaints.length === 0
                    ? 'No citizens have published a public grievance yet.'
                    : 'Nothing matches your search or filter. Try clearing them.'}
                </p>
              </div>
            ) : (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {filtered.map((complaint) => (
                  <button
                    key={complaint.id}
                    type="button"
                    onClick={() => setSelectedId(complaint.id)}
                    className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-400">
                          #{complaint.id}
                        </span>
                        <StatusBadge status={complaint.status} />
                      </div>
                      <ArrowRightIcon className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-600" />
                    </div>

                    <h3 className="mt-3 text-base font-semibold tracking-tight text-slate-900 transition group-hover:text-blue-700">
                      {complaint.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-500">
                      {complaint.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPinIcon className="h-3.5 w-3.5" />
                        {complaint.ward_name || `Ward ${complaint.ward_id}`}
                      </span>
                      {complaint.category_name && (
                        <span className="inline-flex items-center gap-1.5">
                          <BuildingIcon className="h-3.5 w-3.5" />
                          {complaint.category_name}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarIcon className="h-3.5 w-3.5" />
                        {formatDate(complaint.submission_timestamp)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {selectedId && (
        <PublicComplaintModal
          id={selectedId}
          onClose={() => setSelectedId(null)}
          onSignIn={onSignIn}
        />
      )}
    </div>
  );
}
