import React, { useState, useEffect } from 'react';

export default function PerformanceDashboard() {
  const [cityData, setCityData] = useState(null);
  const [deptData, setDeptData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const [cityRes, deptRes] = await Promise.all([
        fetch('http://localhost:5000/api/performance/city').then(r => r.json()),
        fetch('http://localhost:5000/api/performance/departments').then(r => r.json())
      ]);
      setCityData(cityRes);
      setDeptData(deptRes.departments || []);
    } catch (err) {
      console.error('Failed to load performance metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading performance metrics...</div>;
  }

  const metrics = cityData?.metrics || {};

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-slate-900 mb-1">Civitas City Performance Overview</h2>
        <p className="text-sm text-slate-500 mb-6">Real-time municipal accountability and grievance resolution statistics</p>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl">
            <p className="text-xs font-semibold text-blue-600 uppercase">Total Complaints</p>
            <p className="text-3xl font-bold text-blue-900 mt-1">{metrics.total_complaints || 0}</p>
          </div>
          <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl">
            <p className="text-xs font-semibold text-emerald-600 uppercase">Verified Resolved</p>
            <p className="text-3xl font-bold text-emerald-900 mt-1">{metrics.verified_resolved || 0}</p>
          </div>
          <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl">
            <p className="text-xs font-semibold text-amber-600 uppercase">Pending / Active</p>
            <p className="text-3xl font-bold text-amber-900 mt-1">{metrics.pending || 0}</p>
          </div>
          <div className="bg-purple-50 border border-purple-100 p-4 rounded-xl">
            <p className="text-xs font-semibold text-purple-600 uppercase">Resolution Rate & Rating</p>
            <p className="text-2xl font-bold text-purple-900 mt-1">{metrics.verified_resolution_rate_percent}% <span className="text-sm font-normal text-purple-600">({metrics.overall_average_rating} ⭐)</span></p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Department Workload & Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                <th className="p-3">Department</th>
                <th className="p-3">Total Received</th>
                <th className="p-3">Verified Resolved</th>
                <th className="p-3">Rejected</th>
                <th className="p-3">Avg Citizen Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {deptData.map(d => (
                <tr key={d.department_id} className="hover:bg-slate-50">
                  <td className="p-3 font-semibold text-slate-900">{d.department_name}</td>
                  <td className="p-3 text-slate-800">{d.total_received}</td>
                  <td className="p-3 text-emerald-700 font-medium">{d.verified_resolved}</td>
                  <td className="p-3 text-red-600">{d.rejected}</td>
                  <td className="p-3 text-amber-600 font-medium">{d.average_rating ? `${d.average_rating} ⭐` : 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
