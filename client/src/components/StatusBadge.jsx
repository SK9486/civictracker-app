import React from 'react';

export default function StatusBadge({ status }) {
  let colors = 'bg-slate-100 text-slate-800 border-slate-200';

  if (status === 'Submitted') colors = 'bg-blue-50 text-blue-700 border-blue-200';
  else if (status === 'Under Review' || status === 'Assigned' || status === 'In Progress') colors = 'bg-amber-50 text-amber-700 border-amber-200';
  else if (status === 'Verified Resolved') colors = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  else if (status === 'Rejected') colors = 'bg-red-50 text-red-700 border-red-200';
  else if (status === 'Reopened') colors = 'bg-purple-50 text-purple-700 border-purple-200';

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${colors}`}>
      {status}
    </span>
  );
}
