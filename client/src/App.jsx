import React, { useState, useEffect, useMemo } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ToastProvider, useToast } from './context/ToastContext.jsx';
import Navbar from './components/Navbar.jsx';
import StatusBadge from './components/StatusBadge.jsx';
import PerformanceDashboard from './pages/PerformanceDashboard.jsx';
import Profile from './pages/Profile.jsx';
import PublicComplaints from './pages/PublicComplaints.jsx';
import AdminWorkspace from './pages/admin/AdminWorkspace.jsx';
import ComplaintDetailModal from './components/ComplaintDetailModal.jsx';
import { api } from './services/api.js';
import { AWAITING_STATUS, CLOSED_STATUSES, STATUS_FILTERS } from './constants.js';
import {
  AlertCircleIcon,
  ArrowRightIcon,
  BarChartIcon,
  CheckCircleIcon,
  ClipboardListIcon,
  ClockIcon,
  InboxIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
  ShieldCheckIcon,
  Spinner,
  UserIcon,
} from './components/icons.jsx';

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10';

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

function Field({ label, required, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
        {label}
        {required && <span className="text-red-500">*</span>}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </label>
  );
}

function ErrorBanner({ message, onRetry }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <AlertCircleIcon className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" />
        <div>
          <p className="text-sm font-semibold text-red-800">
            We could not load your grievances
          </p>
          <p className="mt-0.5 text-sm text-red-700">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-300 bg-white px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
        >
          <RefreshIcon className="h-4 w-4" />
          Retry
        </button>
      )}
    </div>
  );
}

function StatGrid({ complaints }) {
  const total = complaints.length;
  const pending = complaints.filter(
    (c) => !CLOSED_STATUSES.includes(c.status)
  ).length;
  const awaiting = complaints.filter((c) => c.status === AWAITING_STATUS).length;
  const resolved = complaints.filter((c) =>
    CLOSED_STATUSES.includes(c.status)
  ).length;

  const items = [
    {
      label: 'Total submitted',
      value: total,
      icon: ClipboardListIcon,
      tone: 'bg-blue-50 text-blue-600 ring-blue-100',
    },
    {
      label: 'Active / pending',
      value: pending,
      icon: ClockIcon,
      tone: 'bg-amber-50 text-amber-600 ring-amber-100',
    },
    {
      label: 'Awaiting verification',
      value: awaiting,
      icon: AlertCircleIcon,
      tone: 'bg-violet-50 text-violet-600 ring-violet-100',
    },
    {
      label: 'Verified resolved',
      value: resolved,
      icon: CheckCircleIcon,
      tone: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {item.label}
              </p>
              <span
                className={`grid h-9 w-9 place-items-center rounded-xl ring-1 ring-inset ${item.tone}`}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
              {item.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}

function EmptyState({ isCitizen, onReport }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
        <InboxIcon className="h-7 w-7" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-slate-900">
        {isCitizen ? 'No grievances yet' : 'Nothing in the queue'}
      </h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
        {isCitizen
          ? 'When you report a public issue, it will appear here with live status updates.'
          : 'New grievances assigned to your department will show up here.'}
      </p>
      {isCitizen && (
        <button
          type="button"
          onClick={onReport}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700"
        >
          <PlusIcon className="h-4 w-4" />
          Report your first grievance
        </button>
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-16 text-sm font-medium text-slate-500">
      <Spinner className="mr-2 h-5 w-5 text-blue-600" />
      Loading grievances…
    </div>
  );
}

function AuthScreen({ authMode, setAuthMode, onBrowsePublic }) {
  const { login, register } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isLogin = authMode === 'login';

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    try {
      setSubmitting(true);
      if (isLogin) {
        const loggedIn = await login(email, password);
        toast.success(`Welcome back, ${loggedIn?.username || 'there'}!`);
        setPassword('');
      } else {
        await register(username, email, password);
        toast.success('Account created successfully. Please sign in.');
        setAuthMode('login');
        setUsername('');
        setPassword('');
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Brand panel */}
      <aside className="relative hidden w-1/2 overflow-hidden bg-slate-950 lg:flex">
        <div className="absolute -left-24 top-10 h-80 w-80 rounded-full bg-blue-600/30 blur-3xl" />
        <div className="absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="relative z-10 flex w-full flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 ring-1 ring-inset ring-white/20">
              <ShieldCheckIcon className="h-6 w-6" />
            </span>
            <div className="leading-tight">
              <p className="text-lg font-bold tracking-tight">CivicTrack</p>
              <p className="text-xs text-slate-300">Civitas City Accountability</p>
            </div>
          </div>

          <div className="max-w-md">
            <h2 className="text-4xl font-bold leading-tight tracking-tight">
              Report issues.
              <br />
              Track action.
              <br />
              Hold the city accountable.
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-slate-300">
              One portal for citizens to raise grievances and for officials to
              resolve them with a transparent, fully auditable trail.
            </p>
            <div className="mt-10 grid grid-cols-3 gap-3">
              {[
                ['Public', 'Grievances'],
                ['Audited', 'Actions'],
                ['Verified', 'Resolutions'],
              ].map(([title, subtitle]) => (
                <div
                  key={title}
                  className="rounded-xl bg-white/5 p-3 text-center ring-1 ring-inset ring-white/10"
                >
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="text-[11px] text-slate-400">{subtitle}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-slate-500">
            © 2026 CivicTrack · Civitas City Prototype
          </p>
        </div>
      </aside>

      {/* Form panel */}
      <div className="flex w-full items-center justify-center px-4 py-10 lg:w-1/2">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
              <ShieldCheckIcon className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-bold tracking-tight text-slate-900">
                CivicTrack
              </p>
              <p className="text-[11px] text-slate-500">
                Civitas City Accountability
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/60">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {isLogin ? 'Welcome back' : 'Create your account'}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {isLogin
                ? 'Sign in to manage and track grievances.'
                : 'Register as a citizen to report public issues.'}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  isLogin
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  !isLogin
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {!isLogin && (
                <Field label="Username" required>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    minLength={2}
                    autoComplete="username"
                    className={inputClass}
                    placeholder="e.g. alex_citizen"
                  />
                </Field>
              )}

              <Field label="Email address" required>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className={inputClass}
                  placeholder="you@example.com"
                />
              </Field>

              <Field
                label="Password"
                required
                hint={!isLogin ? 'Use at least 6 characters.' : undefined}
              >
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={isLogin ? undefined : 6}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  className={inputClass}
                  placeholder="••••••••"
                />
              </Field>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting && <Spinner />}
                {isLogin ? 'Sign in' : 'Create account'}
              </button>
            </form>
          </div>

          <button
            type="button"
            onClick={onBrowsePublic}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Browse public grievances
            <ArrowRightIcon className="h-4 w-4" />
          </button>

          <p className="mt-5 text-center text-xs text-slate-400">
            Protected by role-based access control.
          </p>
        </div>
      </div>
    </div>
  );
}

function NewComplaintForm({ token, onSubmitted, onCancel }) {
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('1');
  const [wardId, setWardId] = useState('1');
  const [localityId, setLocalityId] = useState('1');
  const [visibility, setVisibility] = useState('public');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    try {
      setSubmitting(true);
      await api.submitComplaint(token, {
        title: title.trim(),
        description: description.trim(),
        category_id: Number(categoryId),
        ward_id: Number(wardId),
        locality_id: Number(localityId),
        visibility,
      });
      toast.success('Grievance submitted successfully.');
      onSubmitted();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Citizen Portal
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          Report a public grievance
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Give enough detail so the right ward department can act quickly.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="space-y-4">
          <Field label="Complaint title" required>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              minLength={3}
              className={inputClass}
              placeholder="e.g. Major water pipe leakage on Main Street"
            />
          </Field>

          <Field
            label="Description"
            required
            hint="Include landmarks and how long the issue has persisted."
          >
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              required
              minLength={10}
              className={inputClass}
              placeholder="Describe the problem in detail…"
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category" required>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={inputClass}
            >
              <option value="1">Water Leakage</option>
              <option value="2">Pothole & Road Damage</option>
              <option value="3">Streetlight Not Working</option>
              <option value="4">Garbage Accumulation</option>
              <option value="5">Park Maintenance</option>
              <option value="6">Public Health Hazard</option>
              <option value="7">Drainage Blockage</option>
              <option value="8">Traffic Signal Fault</option>
            </select>
          </Field>

          <Field label="Visibility" required>
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
              className={inputClass}
            >
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
          </Field>

          <Field label="Ward ID" required>
            <input
              type="number"
              min="1"
              value={wardId}
              onChange={(e) => setWardId(e.target.value)}
              required
              className={inputClass}
            />
          </Field>

          <Field label="Locality ID" required>
            <input
              type="number"
              min="1"
              value={localityId}
              onChange={(e) => setLocalityId(e.target.value)}
              required
              className={inputClass}
            />
          </Field>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting && <Spinner />}
            Submit grievance
          </button>
        </div>
      </form>
    </section>
  );
}

function MainApp() {
  const { user, token, logout } = useAuth();
  const toast = useToast();

  const isCitizen = user?.role === 'Citizen';

  const [currentTab, setCurrentTab] = useState('complaints');
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [authMode, setAuthMode] = useState('login');
  const [showPublic, setShowPublic] = useState(false);
  const [selectedComplaintId, setSelectedComplaintId] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    if (token) {
      loadComplaints();
    } else {
      setComplaints([]);
      setLoadError('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Officials never get the report-grievance screen.
  useEffect(() => {
    if (!isCitizen && currentTab === 'new') {
      setCurrentTab('complaints');
    }
  }, [isCitizen, currentTab]);

  const loadComplaints = async () => {
    try {
      setLoading(true);
      setLoadError('');
      const data = await api.getMyComplaints(token);
      setComplaints(Array.isArray(data) ? data : []);
    } catch (error) {
      if (error.status === 401) {
        logout();
        toast.error('Your session expired. Please sign in again.');
        return;
      }
      setLoadError(error.message);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    setCurrentTab('complaints');
    setSearchQuery('');
    setStatusFilter('ALL');
    setSelectedComplaintId(null);
    toast.info('You have been signed out.');
  };

  const tabs = useMemo(() => {
    const items = [
      {
        id: 'complaints',
        label: isCitizen ? 'My Complaints' : 'Grievance Queue',
        icon: ClipboardListIcon,
      },
    ];
    if (isCitizen) {
      items.push({ id: 'new', label: 'Report Grievance', icon: PlusIcon });
    }
    items.push({ id: 'performance', label: 'Performance', icon: BarChartIcon });
    items.push({ id: 'profile', label: 'Profile', icon: UserIcon });
    return items;
  }, [isCitizen]);

  const filteredComplaints = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return complaints.filter((complaint) => {
      const matchesSearch =
        !query ||
        [complaint.title, complaint.description, complaint.ward_name, complaint.citizen_name]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));
      const matchesStatus =
        statusFilter === 'ALL' || complaint.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [complaints, searchQuery, statusFilter]);

  if (!token) {
    if (showPublic) {
      return <PublicComplaints onSignIn={() => setShowPublic(false)} />;
    }
    return (
      <AuthScreen
        authMode={authMode}
        setAuthMode={setAuthMode}
        onBrowsePublic={() => setShowPublic(true)}
      />
    );
  }

  // System Administrators get a completely separate workspace.
  if (user?.role === 'System Administrator') {
    return <AdminWorkspace />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        user={user}
        onLogout={handleLogout}
        currentTab={currentTab}
        setTab={setCurrentTab}
        tabs={tabs}
      />

      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
        {currentTab === 'complaints' && (
          <section className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                  {isCitizen ? 'Citizen Portal' : 'Official Workspace'}
                </p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                  {isCitizen ? 'My Complaints' : 'Grievance Queue'}
                </h1>
                <p className="mt-1 max-w-2xl text-sm text-slate-500">
                  {isCitizen
                    ? 'Track the status of every grievance you have submitted.'
                    : 'Review incoming grievances, update status, and route them to the right department.'}
                </p>
              </div>
              {isCitizen && (
                <button
                  type="button"
                  onClick={() => setCurrentTab('new')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700"
                >
                  <PlusIcon className="h-4 w-4" />
                  Report grievance
                </button>
              )}
            </div>

            {loadError && (
              <ErrorBanner message={loadError} onRetry={loadComplaints} />
            )}

            {loading ? (
              <LoadingState />
            ) : complaints.length === 0 ? (
              <EmptyState
                isCitizen={isCitizen}
                onReport={() => setCurrentTab('new')}
              />
            ) : (
              <>
                <StatGrid complaints={complaints} />

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                      <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by title, description, ward or citizen…"
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className={`${inputClass} sm:w-64`}
                    >
                      <option value="ALL">All statuses</option>
                      {STATUS_FILTERS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left">
                      <thead>
                        <tr className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          <th className="px-5 py-3">ID</th>
                          <th className="px-5 py-3">Grievance</th>
                          {!isCitizen && <th className="px-5 py-3">Citizen</th>}
                          <th className="px-5 py-3">Status</th>
                          <th className="px-5 py-3">Visibility</th>
                          <th className="px-5 py-3">Ward</th>
                          <th className="px-5 py-3">Submitted</th>
                          <th className="px-5 py-3" aria-label="Open" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredComplaints.length === 0 ? (
                          <tr>
                            <td
                              colSpan={isCitizen ? 7 : 8}
                              className="px-5 py-12 text-center text-sm text-slate-500"
                            >
                              No grievances match your search or filters.
                            </td>
                          </tr>
                        ) : (
                          filteredComplaints.map((complaint) => (
                            <tr
                              key={complaint.id}
                              onClick={() =>
                                setSelectedComplaintId(complaint.id)
                              }
                              className="group cursor-pointer transition hover:bg-slate-50"
                            >
                              <td className="px-5 py-4 text-sm font-semibold text-slate-500">
                                #{complaint.id}
                              </td>
                              <td className="px-5 py-4">
                                <p className="text-sm font-semibold text-slate-900 transition group-hover:text-blue-700">
                                  {complaint.title}
                                </p>
                                <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-slate-500">
                                  {complaint.description}
                                </p>
                              </td>
                              {!isCitizen && (
                                <td className="px-5 py-4 text-sm text-slate-600">
                                  {complaint.citizen_name || '—'}
                                </td>
                              )}
                              <td className="px-5 py-4">
                                <StatusBadge status={complaint.status} />
                              </td>
                              <td className="px-5 py-4">
                                <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                                  {complaint.visibility}
                                </span>
                              </td>
                              <td className="px-5 py-4 text-sm text-slate-600">
                                {complaint.ward_name ||
                                  `Ward ${complaint.ward_id}`}
                              </td>
                              <td className="px-5 py-4 text-sm text-slate-500">
                                {formatDate(complaint.submission_timestamp)}
                              </td>
                              <td className="px-5 py-4 text-right">
                                <ArrowRightIcon className="ml-auto h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-600" />
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </section>
        )}

        {currentTab === 'new' && isCitizen && (
          <NewComplaintForm
            token={token}
            onCancel={() => setCurrentTab('complaints')}
            onSubmitted={() => {
              setCurrentTab('complaints');
              loadComplaints();
            }}
          />
        )}

        {currentTab === 'performance' && <PerformanceDashboard />}

        {currentTab === 'profile' && <Profile />}
      </main>

      {selectedComplaintId && (
        <ComplaintDetailModal
          token={token}
          complaintId={selectedComplaintId}
          user={user}
          onClose={() => setSelectedComplaintId(null)}
          onUpdated={loadComplaints}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ToastProvider>
  );
}
