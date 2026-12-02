import React from 'react';

export default function Navbar({ user, onLogout, currentTab, setTab }) {
  return (
    <header className="bg-slate-900 text-white shadow">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-lg font-bold">CivicTrack Portal v2.0</h1>
          <p className="text-xs text-slate-400">Civitas City Accountability System</p>
        </div>
        <div className="flex items-center space-x-6">
          <nav className="flex space-x-2">
            <button 
              onClick={() => setTab('complaints')} 
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${currentTab === 'complaints' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
            >
              My Complaints
            </button>
            <button 
              onClick={() => setTab('new')} 
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${currentTab === 'new' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
            >
              Report Grievance
            </button>
            <button 
              onClick={() => setTab('performance')} 
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${currentTab === 'performance' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
            >
              Performance Dashboards
            </button>
          </nav>
          <div className="flex items-center space-x-3 border-l border-slate-700 pl-6">
            <span className="text-sm text-slate-300">👤 {user?.username} (<span className="text-blue-400">{user?.role}</span>)</span>
            <button onClick={onLogout} className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition">Logout</button>
          </div>
        </div>
      </div>
    </header>
  );
}
