import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import StatusBadge from './components/StatusBadge.jsx';
import PerformanceDashboard from './pages/PerformanceDashboard.jsx';
import ComplaintDetailModal from './components/ComplaintDetailModal.jsx';
import { api } from './services/api.js';

function MainApp() {
  const { user, token, login, register, logout } = useAuth();
  const [currentTab, setCurrentTab] = useState('complaints');
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [selectedComplaintId, setSelectedComplaintId] = useState(null);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');

  // New complaint form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('1');
  const [wardId, setWardId] = useState('1');
  const [localityId, setLocalityId] = useState('1');
  const [visibility, setVisibility] = useState('public');

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    if (token) {
      loadComplaints();
    }
  }, [token]);

  const loadComplaints = async () => {
    try {
      setLoading(true);
      const data = await api.getMyComplaints(token);
      setComplaints(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredComplaints = complaints.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(username, email, password);
      alert('Registration successful! Please login.');
      setAuthMode('login');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.submitComplaint(token, {
        title,
        description,
        category_id: parseInt(categoryId),
        ward_id: parseInt(wardId),
        locality_id: parseInt(localityId),
        visibility
      });
      alert('Complaint submitted successfully!');
      setTitle('');
      setDescription('');
      setCurrentTab('complaints');
      loadComplaints();
    } catch (err) {
      alert(err.message);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-slate-900">CivicTrack Portal v2.0</h1>
            <p className="text-sm text-slate-500">Public Grievance & Accountability System</p>
          </div>

          <div className="flex border-b border-slate-200 mb-6">
            <button 
              onClick={() => setAuthMode('login')} 
              className={`flex-1 pb-3 font-semibold text-sm transition ${authMode === 'login' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Sign In
            </button>
            <button 
              onClick={() => setAuthMode('register')} 
              className={`flex-1 pb-3 font-semibold text-sm transition ${authMode === 'register' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Register Citizen
            </button>
          </div>

          {authMode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Email Address</label>
                <input 
                  type="email" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
                  required 
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm" 
                  placeholder="alex@civictrack.com" 
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Password</label>
                <input 
                  type="password" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  required 
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm" 
                  placeholder="••••••••" 
                />
              </div>
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition text-sm">Sign In</button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Username</label>
                <input 
                  type="text" 
                  value={username} 
                  onChange={e => setUsername(e.target.value)} 
                  required 
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm" 
                  placeholder="Choose username" 
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Email Address</label>
                <input 
                  type="email" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
                  required 
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm" 
                  placeholder="alex@civictrack.com" 
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Password</label>
                <input 
                  type="password" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  required 
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm" 
                  placeholder="••••••••" 
                />
              </div>
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg transition text-sm">Register Citizen</button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar user={user} onLogout={logout} currentTab={currentTab} setTab={setCurrentTab} />

      <main className="max-w-7xl mx-auto px-6 py-8 flex-1 w-full">
        {currentTab === 'complaints' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-900">{user?.role === 'Citizen' ? 'My Complaints' : 'Grievance Management Portal'}</h2>
                <p className="text-sm text-slate-500">{user?.role === 'Citizen' ? 'Track and manage your submitted grievances' : 'Review, update status, and manage incoming public complaints'}</p>
              </div>
              {user?.role === 'Citizen' && (
                <button 
                  onClick={() => setCurrentTab('new')} 
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition shadow-sm"
                >
                  + Report Grievance
                </button>
              )}
            </div>

            {loading ? (
              <div className="text-center py-12 text-slate-500">Loading complaints...</div>
            ) : complaints.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
                <p className="text-slate-500 mb-4">{user?.role === 'Citizen' ? "You haven't submitted any complaints yet." : "No complaints found in the system."}</p>
                {user?.role === 'Citizen' && (
                  <button onClick={() => setCurrentTab('new')} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition text-sm">
                    Submit Your First Complaint
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                {/* Summary Metric Cards */}
                <div className="grid grid-cols-4 gap-4">
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                    <p className="text-xs font-semibold text-slate-400 uppercase">Total Submitted</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{complaints.length}</p>
                  </div>
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                    <p className="text-xs font-semibold text-slate-400 uppercase">Pending / Active</p>
                    <p className="text-2xl font-bold text-amber-600 mt-1">{complaints.filter(c => c.status !== 'Verified & Closed').length}</p>
                  </div>
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                    <p className="text-xs font-semibold text-slate-400 uppercase">Awaiting Verification</p>
                    <p className="text-2xl font-bold text-blue-600 mt-1">{complaints.filter(c => c.status && c.status.includes('Resolved')).length}</p>
                  </div>
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                    <p className="text-xs font-semibold text-slate-400 uppercase">Verified & Closed</p>
                    <p className="text-2xl font-bold text-emerald-600 mt-1">{complaints.filter(c => c.status === 'Verified & Closed').length}</p>
                  </div>
                </div>

                {/* Search & Filter Bar */}
                <div className="flex gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                  <input 
                    type="text" 
                    placeholder="Search complaints by title or description..." 
                    value={searchQuery} 
                    onChange={e => setSearchQuery(e.target.value)} 
                    className="flex-1 px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                  />
                  <select 
                    value={statusFilter} 
                    onChange={e => setStatusFilter(e.target.value)} 
                    className="px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm font-medium text-slate-700"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="Submitted">Submitted</option>
                    <option value="Ward Confirmed">Ward Confirmed</option>
                    <option value="Under Investigation">Under Investigation</option>
                    <option value="Resolved – Awaiting Citizen Verification">Resolved – Awaiting Verification</option>
                    <option value="Verified & Closed">Verified & Closed</option>
                    <option value="Reopened">Reopened</option>
                  </select>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                        <th className="p-4">ID</th>
                        <th className="p-4">Title</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Visibility</th>
                        <th className="p-4">Ward</th>
                        <th className="p-4">Submitted At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredComplaints.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="p-8 text-center text-slate-500">No matching complaints found.</td>
                        </tr>
                      ) : (
                        filteredComplaints.map(c => (
                          <tr key={c.id} onClick={() => setSelectedComplaintId(c.id)} className="hover:bg-blue-50/50 cursor-pointer transition">
                            <td className="p-4 font-semibold text-slate-900">#{c.id}</td>
                            <td className="p-4 text-slate-800 font-medium">{c.title}</td>
                            <td className="p-4"><StatusBadge status={c.status} /></td>
                            <td className="p-4 uppercase text-xs font-medium text-slate-500">{c.visibility}</td>
                            <td className="p-4 text-slate-600">{c.ward_name || 'Ward ' + c.ward_id}</td>
                            <td className="p-4 text-slate-500">{new Date(c.submission_timestamp).toLocaleString()}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {currentTab === 'new' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 max-w-2xl mx-auto">
            <h2 className="text-xl font-bold text-slate-900 mb-1">Report a Public Grievance</h2>
            <p className="text-sm text-slate-500 mb-6">Provide details below to route your complaint to the responsible ward department</p>
            
            <form onSubmit={handleComplaintSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Complaint Title</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={e => setTitle(e.target.value)} 
                  required 
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm" 
                  placeholder="e.g. Major water pipe leakage on Main Street" 
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Description</label>
                <textarea 
                  value={description} 
                  onChange={e => setDescription(e.target.value)} 
                  rows="4" 
                  required 
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm" 
                  placeholder="Describe the issue in detail..." 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Category</label>
                  <select 
                    value={categoryId} 
                    onChange={e => setCategoryId(e.target.value)} 
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                  >
                    <option value="1">1 - Water Leakage</option>
                    <option value="2">2 - Pothole & Road Damage</option>
                    <option value="3">3 - Streetlight Not Working</option>
                    <option value="4">4 - Garbage Accumulation</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Visibility</label>
                  <select 
                    value={visibility} 
                    onChange={e => setVisibility(e.target.value)} 
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                  >
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Ward ID</label>
                  <input 
                    type="number" 
                    value={wardId} 
                    onChange={e => setWardId(e.target.value)} 
                    required 
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Locality ID</label>
                  <input 
                    type="number" 
                    value={localityId} 
                    onChange={e => setLocalityId(e.target.value)} 
                    required 
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm" 
                  />
                </div>
              </div>
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition text-sm">
                Submit Grievance
              </button>
            </form>
          </div>
        )}

        {currentTab === 'performance' && (
          <PerformanceDashboard />
        )}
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
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
