import React from 'react';
import { LogOutIcon, ShieldCheckIcon } from './icons.jsx';

function Brand({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 rounded-xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-600/30">
        <ShieldCheckIcon className="h-5 w-5" />
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-bold tracking-tight text-slate-900">
          CivicTrack
        </span>
        <span className="block text-[11px] font-medium text-slate-500">
          Civitas City Accountability
        </span>
      </span>
    </button>
  );
}

function TabButton({ tab, active, onClick, mobile = false }) {
  const Icon = tab.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={[
        'inline-flex items-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition',
        mobile ? 'px-3 py-2' : 'px-3.5 py-2',
        active
          ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/70'
          : 'text-slate-500 hover:text-slate-800',
      ].join(' ')}
    >
      <Icon className="h-4 w-4" />
      {tab.label}
    </button>
  );
}

export default function Navbar({ user, onLogout, currentTab, setTab, tabs = [] }) {
  const initials = (user?.username || '?').slice(0, 2).toUpperCase();
  const goHome = () => tabs[0] && setTab(tabs[0].id);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Brand onClick={goHome} />

        <nav className="hidden items-center gap-1 rounded-xl bg-slate-100/80 p-1 md:flex">
          {tabs.map((tab) => (
            <TabButton
              key={tab.id}
              tab={tab}
              active={currentTab === tab.id}
              onClick={() => setTab(tab.id)}
            />
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold leading-tight text-slate-900">
              {user?.username}
            </p>
            <span className="mt-0.5 inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-inset ring-blue-100">
              {user?.role}
            </span>
          </div>
          <span
            className="grid h-9 w-9 place-items-center rounded-full bg-slate-900 text-xs font-bold text-white"
            aria-hidden="true"
          >
            {initials}
          </span>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <LogOutIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      <nav className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 px-3 py-2 md:hidden">
        {tabs.map((tab) => (
          <TabButton
            key={tab.id}
            tab={tab}
            mobile
            active={currentTab === tab.id}
            onClick={() => setTab(tab.id)}
          />
        ))}
      </nav>
    </header>
  );
}
