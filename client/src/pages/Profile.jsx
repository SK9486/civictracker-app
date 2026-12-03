import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { api } from '../services/api.js';
import {
  AlertCircleIcon,
  CheckCircleIcon,
  ClipboardListIcon,
  ClockIcon,
  RefreshIcon,
  Spinner,
  UserIcon,
} from '../components/icons.jsx';

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10';

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

function StatCard({ label, value, icon: Icon, tone }) {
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
        {value}
      </p>
    </div>
  );
}

export default function Profile() {
  const { token, user, updateUser } = useAuth();
  const toast = useToast();

  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.getProfile(token);
      setProfile(data.user);
      setStats(data.stats || null);
      setUsername(data.user?.username || '');
      setEmail(data.user?.email || '');
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, toast]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSave = async (event) => {
    event.preventDefault();
    if (saving) return;
    try {
      setSaving(true);
      const result = await api.updateProfile(token, {
        username: username.trim(),
        email: email.trim(),
      });
      setProfile((prev) => ({ ...prev, ...result.user }));
      updateUser({ username: result.user.username, email: result.user.email });
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const displayName = profile?.username || user?.username || 'Account';
  const role = profile?.role || user?.role || 'Citizen';
  const initials = displayName.slice(0, 2).toUpperCase();
  const isCitizen = role === 'Citizen';

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-16 text-sm font-medium text-slate-500">
        <Spinner className="mr-2 h-5 w-5 text-blue-600" />
        Loading your profile…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-white text-red-600 ring-1 ring-inset ring-red-200">
          <AlertCircleIcon className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          Could not load your profile
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">{error}</p>
        <button
          type="button"
          onClick={loadProfile}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <RefreshIcon className="h-4 w-4" />
          Try again
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Account
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your account details and review your grievance activity.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px,1fr]">
        {/* Identity card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-xl font-bold text-white shadow-sm shadow-blue-600/30">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-lg font-bold tracking-tight text-slate-900">
                {displayName}
              </p>
              <span className="mt-1 inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-100">
                {role}
              </span>
            </div>
          </div>

          <dl className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Email</dt>
              <dd className="truncate font-medium text-slate-800">
                {profile?.email}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Member since</dt>
              <dd className="font-medium text-slate-800">
                {formatDate(profile?.created_at)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Account ID</dt>
              <dd className="font-medium text-slate-800">#{profile?.id}</dd>
            </div>
          </dl>
        </div>

        {/* Editable details */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold tracking-tight text-slate-900">
            Account details
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Update the name and email associated with your account.
          </p>

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
                Username <span className="text-red-500">*</span>
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                minLength={2}
                autoComplete="username"
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
                Email address <span className="text-red-500">*</span>
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className={inputClass}
              />
            </label>

            <div className="flex justify-end border-t border-slate-100 pt-5">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {saving && <Spinner />}
                Save changes
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Activity summary */}
      <div>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">
          {isCitizen ? 'Your grievance activity' : 'Grievance activity'}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label={isCitizen ? 'Submitted' : 'Total grievances'}
            value={stats?.total ?? 0}
            icon={ClipboardListIcon}
            tone="bg-blue-50 text-blue-600 ring-blue-100"
          />
          <StatCard
            label="Pending / active"
            value={stats?.pending ?? 0}
            icon={ClockIcon}
            tone="bg-amber-50 text-amber-600 ring-amber-100"
          />
          <StatCard
            label="Awaiting verification"
            value={stats?.awaiting ?? 0}
            icon={AlertCircleIcon}
            tone="bg-violet-50 text-violet-600 ring-violet-100"
          />
          <StatCard
            label="Verified resolved"
            value={stats?.resolved ?? 0}
            icon={CheckCircleIcon}
            tone="bg-emerald-50 text-emerald-600 ring-emerald-100"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500 shadow-sm">
        <UserIcon className="h-5 w-5 text-slate-400" />
        <p>
          Your role determines which workspaces and actions are available.
          Contact a system administrator to change roles.
        </p>
      </div>
    </section>
  );
}
