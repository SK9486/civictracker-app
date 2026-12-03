import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { api, normalizeApiError } from '../../services/api.js';
import { STATUS_FILTERS } from '../../constants.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import {
  AlertCircleIcon,
  PencilIcon,
  SearchIcon,
  Spinner,
  XIcon,
} from '../../components/icons.jsx';
import {
  ErrorState,
  LoadingState,
  SectionHeader,
  formatDateTime,
  inputClass,
  toDateTimeInput,
} from './shared.jsx';

function ComplaintEditModal({ complaint, lookups, token, onClose, onSaved }) {
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    citizen_id: String(complaint.citizen_id ?? ''),
    category_id: String(complaint.category_id ?? ''),
    department_id: String(complaint.department_id ?? ''),
    title: complaint.title || '',
    description: complaint.description || '',
    visibility: complaint.visibility || 'public',
    status: complaint.status || 'Submitted',
    ward_id: String(complaint.ward_id ?? ''),
    locality_id: String(complaint.locality_id ?? ''),
    original_deadline: toDateTimeInput(complaint.original_deadline),
  });

  const wardLocalities = useMemo(
    () =>
      lookups.localities.filter(
        (locality) => String(locality.ward_id) === String(form.ward_id)
      ),
    [lookups.localities, form.ward_id]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'ward_id') {
        const stillValid = lookups.localities.some(
          (locality) =>
            String(locality.ward_id) === String(value) &&
            String(locality.id) === String(prev.locality_id)
        );
        if (!stillValid) {
          const first = lookups.localities.find(
            (locality) => String(locality.ward_id) === String(value)
          );
          next.locality_id = first ? String(first.id) : '';
        }
      }
      return next;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        citizen_id: Number(form.citizen_id),
        category_id: Number(form.category_id),
        department_id: Number(form.department_id),
        title: form.title.trim(),
        description: form.description.trim(),
        visibility: form.visibility,
        status: form.status,
        ward_id: Number(form.ward_id),
        locality_id: Number(form.locality_id),
        original_deadline: form.original_deadline
          ? new Date(form.original_deadline).toISOString()
          : null,
      };
      const response = await api.updateAdminComplaint(
        token,
        complaint.id,
        payload
      );
      toast.success(response.message || 'Complaint updated successfully.');
      onSaved();
      onClose();
    } catch (err) {
      const message = normalizeApiError(err);
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="my-6 w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Administrator edit
            </p>
            <h2 className="mt-0.5 text-lg font-bold tracking-tight text-slate-900">
              Complaint #{complaint.id}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircleIcon className="mt-0.5 h-4 w-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Title
            </span>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              className={inputClass}
              required
              minLength={3}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Description
            </span>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              className={`${inputClass} resize-y`}
              required
              minLength={10}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Citizen
              </span>
              <select
                name="citizen_id"
                value={form.citizen_id}
                onChange={handleChange}
                className={inputClass}
                required
              >
                <option value="">Select citizen</option>
                {lookups.citizens.map((citizen) => (
                  <option key={citizen.id} value={citizen.id}>
                    {citizen.username} ({citizen.email})
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Status
              </span>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className={inputClass}
              >
                {STATUS_FILTERS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Category
              </span>
              <select
                name="category_id"
                value={form.category_id}
                onChange={handleChange}
                className={inputClass}
                required
              >
                <option value="">Select category</option>
                {lookups.categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Department
              </span>
              <select
                name="department_id"
                value={form.department_id}
                onChange={handleChange}
                className={inputClass}
                required
              >
                <option value="">Select department</option>
                {lookups.departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Ward
              </span>
              <select
                name="ward_id"
                value={form.ward_id}
                onChange={handleChange}
                className={inputClass}
                required
              >
                <option value="">Select ward</option>
                {lookups.wards.map((ward) => (
                  <option key={ward.id} value={ward.id}>
                    {ward.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Locality
              </span>
              <select
                name="locality_id"
                value={form.locality_id}
                onChange={handleChange}
                className={inputClass}
                required
              >
                <option value="">Select locality</option>
                {wardLocalities.map((locality) => (
                  <option key={locality.id} value={locality.id}>
                    {locality.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Visibility
              </span>
              <select
                name="visibility"
                value={form.visibility}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Original deadline
              </span>
              <input
                type="datetime-local"
                name="original_deadline"
                value={form.original_deadline}
                onChange={handleChange}
                className={inputClass}
              />
            </label>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <Spinner className="h-4 w-4" />}
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminComplaints() {
  const { token } = useAuth();
  const [data, setData] = useState({ complaints: [], lookups: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [visibilityFilter, setVisibilityFilter] = useState('ALL');
  const [editing, setEditing] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.getAdminComplaints(token);
      setData({
        complaints: response.complaints || [],
        lookups: response.lookups || null,
      });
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

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return data.complaints.filter((complaint) => {
      const matchesSearch =
        !query ||
        [
          complaint.title,
          complaint.description,
          complaint.citizen_name,
          complaint.citizen_email,
          complaint.category_name,
          complaint.department_name,
          complaint.ward_name,
          complaint.locality_name,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));
      const matchesStatus =
        statusFilter === 'ALL' || complaint.status === statusFilter;
      const matchesVisibility =
        visibilityFilter === 'ALL' ||
        complaint.visibility === visibilityFilter;
      return matchesSearch && matchesStatus && matchesVisibility;
    });
  }, [data.complaints, search, statusFilter, visibilityFilter]);

  if (loading) {
    return <LoadingState label="Loading all complaints…" />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={load} />;
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="All complaints"
        subtitle="Full administrative control over every grievance in the system."
        action={
          <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-200">
            {filtered.length} of {data.complaints.length}
          </span>
        }
      />

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative lg:col-span-2">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search title, citizen, category, ward…"
            className={`${inputClass} pl-9`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className={inputClass}
        >
          <option value="ALL">All statuses</option>
          {STATUS_FILTERS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <select
          value={visibilityFilter}
          onChange={(event) => setVisibilityFilter(event.target.value)}
          className={inputClass}
        >
          <option value="ALL">All visibility</option>
          <option value="public">Public</option>
          <option value="private">Private</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Complaint</th>
                <th className="px-4 py-3">Citizen</th>
                <th className="px-4 py-3">Routing</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Visibility</th>
                <th className="px-4 py-3">Submitted</th>
                <th className="px-4 py-3 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center text-sm text-slate-500"
                  >
                    No complaints match the current filters.
                  </td>
                </tr>
              )}
              {filtered.map((complaint) => (
                <tr key={complaint.id} className="align-top hover:bg-slate-50/70">
                  <td className="max-w-xs px-4 py-3">
                    <p className="text-xs font-bold text-slate-400">
                      #{complaint.id}
                    </p>
                    <p className="mt-0.5 line-clamp-2 font-semibold text-slate-900">
                      {complaint.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {complaint.category_name || 'Uncategorised'}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">
                      {complaint.citizen_name || 'Unknown'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {complaint.citizen_email || '—'}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs font-semibold text-slate-700">
                      {complaint.department_name || 'Unassigned'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {complaint.ward_name || '—'} ·{' '}
                      {complaint.locality_name || '—'}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={complaint.status} />
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                        complaint.visibility === 'public'
                          ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                          : 'bg-slate-100 text-slate-600 ring-slate-200'
                      }`}
                    >
                      {complaint.visibility === 'public' ? 'Public' : 'Private'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                    {formatDateTime(complaint.submission_timestamp)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setEditing(complaint)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
                    >
                      <PencilIcon className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && data.lookups && (
        <ComplaintEditModal
          complaint={editing}
          lookups={data.lookups}
          token={token}
          onClose={() => setEditing(null)}
          onSaved={load}
        />
      )}
    </div>
  );
}
