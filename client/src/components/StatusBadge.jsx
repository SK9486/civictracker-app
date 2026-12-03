import React from 'react';

const STATUS_STYLES = {
  Submitted: 'bg-blue-50 text-blue-700 ring-blue-200',
  'Under Review': 'bg-amber-50 text-amber-700 ring-amber-200',
  Assigned: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  'In Progress': 'bg-amber-50 text-amber-700 ring-amber-200',
  'Resolved – Awaiting Citizen Verification':
    'bg-violet-50 text-violet-700 ring-violet-200',
  'Verified Resolved': 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  'Verified & Closed': 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Rejected: 'bg-red-50 text-red-700 ring-red-200',
  Reopened: 'bg-orange-50 text-orange-700 ring-orange-200',
};

export default function StatusBadge({ status }) {
  const style =
    STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 ring-slate-200';

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}
