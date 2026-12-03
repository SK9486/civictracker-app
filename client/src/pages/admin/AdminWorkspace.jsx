import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import AdminOverview from './AdminOverview.jsx';
import AdminComplaints from './AdminComplaints.jsx';
import AdminUsers from './AdminUsers.jsx';
import AdminPerformance from './AdminPerformance.jsx';
import {
  BarChartIcon,
  ClipboardListIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  ShieldCheckIcon,
  UsersIcon,
} from '../../components/icons.jsx';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboardIcon },
  { id: 'complaints', label: 'Complaints', icon: ClipboardListIcon },
  { id: 'users', label: 'Users', icon: UsersIcon },
  { id: 'performance', label: 'Performance', icon: BarChartIcon },
];

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 text-white shadow-sm shadow-blue-500/30">
        <ShieldCheckIcon className="h-5 w-5" />
      </span>
      <div className="leading-tight">
        <p className="text-sm font-bold tracking-tight text-white">
          CivicTrack Admin
        </p>
        <p className="text-[11px] font-medium text-slate-400">
          System Administration
        </p>
      </div>
    </div>
  );
}

function NavButton({ item, active, onClick, compact = false }) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={[
        'inline-flex items-center gap-2.5 rounded-xl text-sm font-semibold transition',
        compact ? 'whitespace-nowrap px-3 py-2' : 'w-full px-3.5 py-2.5',
        active
          ? 'bg-white/10 text-white ring-1 ring-inset ring-white/10'
          : 'text-slate-400 hover:bg-white/5 hover:text-white',
      ].join(' ')}
    >
      <Icon className="h-4 w-4" />
      {item.label}
    </button>
  );
}

export default function AdminWorkspace() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState('overview');

  const handleLogout = () => {
    logout();
    toast.info('You have been signed out.');
  };

  const initials = (user?.username || '?').slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-slate-950 px-4 py-6 lg:flex">
        <Brand />

        <nav className="mt-8 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavButton
              key={item.id}
              item={item}
              active={tab === item.id}
              onClick={() => setTab(item.id)}
            />
          ))}
        </nav>

        <div className="mt-auto rounded-2xl bg-white/5 p-3 ring-1 ring-inset ring-white/10">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-xs font-bold text-white">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {user?.username}
              </p>
              <p className="truncate text-[11px] text-slate-400">{user?.role}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-500/20 hover:text-red-200"
          >
            <LogOutIcon className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        {/* Mobile header */}
        <header className="border-b border-slate-200 bg-slate-950 px-4 py-3 lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <Brand />
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-500/20"
            >
              <LogOutIcon className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
          <nav className="mt-3 flex gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => (
              <NavButton
                key={item.id}
                item={item}
                compact
                active={tab === item.id}
                onClick={() => setTab(item.id)}
              />
            ))}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
          {tab === 'overview' && <AdminOverview onNavigate={setTab} />}
          {tab === 'complaints' && <AdminComplaints />}
          {tab === 'users' && <AdminUsers />}
          {tab === 'performance' && <AdminPerformance />}
        </main>
      </div>
    </div>
  );
}
