import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { api, normalizeApiError } from '../../services/api.js';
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
  formatDate,
  inputClass,
} from './shared.jsx';

function UserEditModal({ user, roles, token, onClose, onSaved }) {
  const toast = useToast();
  const { user: currentUser, updateUser } = useAuth();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    username: user.username || '',
    email: user.email || '',
    role: user.role || 'Citizen',
    password: '',
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        username: form.username.trim(),
        email: form.email.trim(),
        role: form.role,
      };
      if (form.password.trim()) {
        payload.password = form.password;
      }
      const response = await api.updateAdminUser(token, user.id, payload);
      if (currentUser?.id === user.id) {
        updateUser({
          username: payload.username,
          email: payload.email,
          role: payload.role,
        });
      }
      toast.success(response.message || 'User updated successfully.');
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
      <div className="my-6 w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
              Administrator edit
            </p>
            <h2 className="mt-0.5 text-lg font-bold tracking-tight text-slate-900">
              {user.username}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">User #{user.id}</p>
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
              Username
            </span>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              className={inputClass}
              required
              minLength={2}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Email
            </span>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Role
            </span>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className={inputClass}
            >
              {roles.map((role) => (
                <option key={role.id} value={role.name}>
                  {role.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              New password
            </span>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Leave blank to keep the current password"
              className={inputClass}
              minLength={6}
              autoComplete="new-password"
            />
            <span className="mt-1 block text-xs text-slate-400">
              Passwords are stored hashed and can never be displayed. Set a new
              one here to reset access.
            </span>
          </label>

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
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-violet-600/25 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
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

export default function AdminUsers() {
  const { token } = useAuth();
  const [data, setData] = useState({ users: [], roles: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [editing, setEditing] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.getAdminUsers(token);
      setData({
        users: response.users || [],
        roles: response.roles || [],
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
    return data.users.filter((user) => {
      const matchesSearch =
        !query ||
        [user.username, user.email, user.role]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));
      const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [data.users, search, roleFilter]);

  if (loading) {
    return <LoadingState label="Loading all users…" />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={load} />;
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="All users"
        subtitle="Every citizen and official account, with full profile and access control."
        action={
          <span className="inline-flex items-center rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700 ring-1 ring-inset ring-violet-200">
            {filtered.length} of {data.users.length}
          </span>
        }
      />

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search username, email or role…"
            className={`${inputClass} pl-9`}
          />
        </div>
        <select
          value={roleFilter}
          onChange={(event) => setRoleFilter(event.target.value)}
          className={inputClass}
        >
          <option value="ALL">All roles</option>
          {data.roles.map((role) => (
            <option key={role.id} value={role.name}>
              {role.name}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Username</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Activity</th>
                <th className="px-4 py-3">Password</th>
                <th className="px-4 py-3">Joined</th>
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
                    No users match the current filters.
                  </td>
                </tr>
              )}
              {filtered.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-600">
                        {user.username.slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <p className="font-semibold text-slate-900">
                          {user.username}
                        </p>
                        <p className="text-xs text-slate-400">#{user.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{user.email}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-200">
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {user.role === 'Citizen'
                      ? `${user.complaints_reported} complaints reported`
                      : `${user.assigned_complaints} active assignments`}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="font-mono text-xs tracking-widest text-slate-400"
                      title="Passwords are stored securely and never displayed."
                    >
                      ••••••••
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                    {formatDate(user.created_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setEditing(user)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-violet-300 hover:text-violet-700"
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

      <p className="text-xs text-slate-400">
        Passwords are hashed before storage, so plaintext passwords cannot be
        shown. Administrators can reset any password from the edit dialog.
      </p>

      {editing && (
        <UserEditModal
          user={editing}
          roles={data.roles}
          token={token}
          onClose={() => setEditing(null)}
          onSaved={load}
        />
      )}
    </div>
  );
}
