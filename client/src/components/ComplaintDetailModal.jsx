import React, { useState, useEffect } from 'react';
import StatusBadge from './StatusBadge.jsx';
import { api } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import {
  AlertCircleIcon,
  BuildingIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  MapPinIcon,
  SendIcon,
  Spinner,
  UserIcon,
  XIcon,
} from './icons.jsx';

const STATUS_OPTIONS = [
  'Submitted',
  'Under Review',
  'Assigned',
  'In Progress',
  'Resolved – Awaiting Citizen Verification',
  'Verified Resolved',
  'Reopened',
  'Rejected',
];

const DEPARTMENTS = [
  { id: '1', name: 'Water Supply Department' },
  { id: '2', name: 'Electricity Department' },
  { id: '3', name: 'Road & Infrastructure' },
  { id: '4', name: 'Sanitation' },
];

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10';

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

function InfoTile({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
      <span className="mt-0.5 grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg bg-white text-slate-500 ring-1 ring-inset ring-slate-200">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </p>
        <p className="mt-0.5 truncate text-sm font-medium text-slate-800">
          {value}
        </p>
      </div>
    </div>
  );
}

export default function ComplaintDetailModal({
  token,
  complaintId,
  user,
  onClose,
  onUpdated,
}) {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Citizen review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isResolved, setIsResolved] = useState(true);

  // Official action state
  const [newStatus, setNewStatus] = useState('Under Review');
  const [statusRemarks, setStatusRemarks] = useState('');
  const [forwardDeptId, setForwardDeptId] = useState('1');
  const [forwardReason, setForwardReason] = useState('');

  const isOfficial = user && user.role !== 'Citizen';
  const isCitizen = user?.role === 'Citizen';

  useEffect(() => {
    fetchDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [complaintId]);

  const fetchDetails = async () => {
    try {
      setLoading(true);
      setLoadError('');
      const res = await api.getComplaintDetails(token, complaintId);
      setData(res);
      if (res?.complaint?.status) {
        setNewStatus(res.complaint.status);
      }
    } catch (error) {
      setLoadError(error.message);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    try {
      setSubmitting(true);
      await api.submitReview(token, complaintId, {
        rating: Number(rating),
        comment: comment.trim(),
        isResolved,
      });
      toast.success('Thanks! Your review has been recorded.');
      onUpdated();
      onClose();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (event) => {
    event.preventDefault();
    if (submitting) return;
    try {
      setSubmitting(true);
      await api.updateComplaintStatus(
        token,
        complaintId,
        newStatus,
        statusRemarks.trim()
      );
      toast.success('Complaint status updated.');
      setStatusRemarks('');
      await fetchDetails();
      onUpdated();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForwardSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    try {
      setSubmitting(true);
      await api.forwardComplaint(
        token,
        complaintId,
        forwardDeptId,
        forwardReason.trim()
      );
      toast.success('Complaint forwarded to the selected department.');
      setForwardReason('');
      await fetchDetails();
      onUpdated();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const { complaint, activities = [], review } = data || {};
  const canReview =
    isCitizen &&
    complaint?.status === 'Resolved – Awaiting Citizen Verification' &&
    !review;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm sm:p-8">
      <div className="relative my-4 w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close complaint details"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <XIcon className="h-5 w-5" />
        </button>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-16 text-sm font-medium text-slate-500">
            <Spinner className="h-5 w-5 text-blue-600" />
            Loading complaint details…
          </div>
        ) : loadError ? (
          <div className="p-10 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-red-50 text-red-600">
              <AlertCircleIcon className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              Unable to load this complaint
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
              {loadError}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <button
                type="button"
                onClick={fetchDetails}
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Try again
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        ) : !complaint ? null : (
          <div className="space-y-6 p-6 sm:p-8">
            {/* Header */}
            <div className="border-b border-slate-200 pb-5 pr-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-slate-400">
                  #{complaint.id}
                </span>
                <StatusBadge status={complaint.status} />
                <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                  {complaint.visibility}
                </span>
              </div>
              <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
                {complaint.title}
              </h2>
            </div>

            {/* Meta grid */}
            <div className="grid gap-3 sm:grid-cols-2">
              <InfoTile
                icon={BuildingIcon}
                label="Department"
                value={complaint.department_name || 'Unassigned'}
              />
              <InfoTile
                icon={MapPinIcon}
                label="Ward & locality"
                value={`${complaint.ward_name || `Ward ${complaint.ward_id}`}${
                  complaint.locality_name ? ` · ${complaint.locality_name}` : ''
                }`}
              />
              <InfoTile
                icon={CalendarIcon}
                label="Submitted"
                value={formatDate(complaint.submission_timestamp)}
              />
              <InfoTile
                icon={ClockIcon}
                label="Original deadline"
                value={
                  complaint.original_deadline
                    ? formatDate(complaint.original_deadline)
                    : 'Not set'
                }
              />
              {isOfficial && (
                <InfoTile
                  icon={UserIcon}
                  label="Reported by"
                  value={complaint.citizen_name || 'Citizen'}
                />
              )}
            </div>

            {/* Description */}
            <div>
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Description
              </h3>
              <p className="whitespace-pre-line rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                {complaint.description}
              </p>
            </div>

            {/* Activity timeline */}
            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Activity & audit timeline
              </h3>
              {activities.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-sm text-slate-400">
                  No activity recorded yet.
                </p>
              ) : (
                <ol className="relative space-y-3 border-l border-slate-200 pl-5">
                  {activities.map((activity, index) => (
                    <li key={activity.id ?? index} className="relative">
                      <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-blue-500 ring-1 ring-blue-200" />
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-800">
                            {activity.action}
                          </p>
                          <span className="text-[11px] font-medium text-slate-400">
                            {formatDate(activity.timestamp)}
                          </span>
                        </div>
                        {activity.notes && (
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            {activity.notes}
                          </p>
                        )}
                        <p className="mt-1.5 text-[11px] text-slate-400">
                          Actor: {activity.actor_name || 'System'}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            {/* Existing review */}
            {review && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-center gap-2">
                  <CheckCircleIcon className="h-5 w-5 text-emerald-600" />
                  <p className="text-sm font-semibold text-emerald-900">
                    Citizen review submitted
                  </p>
                </div>
                <p className="mt-1 text-sm text-emerald-700">
                  Status: {review.verified_status}
                  {review.rating ? ` · ${review.rating}/5` : ''}
                </p>
                {review.comment && (
                  <p className="mt-1 text-sm italic text-emerald-700">
                    “{review.comment}”
                  </p>
                )}
              </div>
            )}

            {/* Citizen verification form */}
            {canReview && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
                <h3 className="text-sm font-bold text-emerald-900">
                  Verify the resolution
                </h3>
                <p className="mt-0.5 text-xs text-emerald-700">
                  Was your grievance resolved satisfactorily?
                </p>

                <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-emerald-800">
                        Outcome
                      </span>
                      <select
                        value={isResolved ? 'yes' : 'no'}
                        onChange={(e) =>
                          setIsResolved(e.target.value === 'yes')
                        }
                        className={inputClass}
                      >
                        <option value="yes">Yes — mark as resolved</option>
                        <option value="no">No — reopen complaint</option>
                      </select>
                    </label>

                    {isResolved && (
                      <label className="block">
                        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-emerald-800">
                          Rating
                        </span>
                        <select
                          value={rating}
                          onChange={(e) => setRating(e.target.value)}
                          className={inputClass}
                        >
                          <option value="5">5 — Excellent</option>
                          <option value="4">4 — Good</option>
                          <option value="3">3 — Average</option>
                          <option value="2">2 — Poor</option>
                          <option value="1">1 — Terrible</option>
                        </select>
                      </label>
                    )}
                  </div>

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-emerald-800">
                      Comment
                    </span>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      rows={2}
                      required
                      minLength={2}
                      className={inputClass}
                      placeholder="Tell us about the resolution…"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {submitting && <Spinner />}
                    Submit review
                  </button>
                </form>
              </div>
            )}

            {/* Official workbench */}
            {isOfficial && (
              <div className="space-y-5 rounded-2xl border border-blue-200 bg-blue-50/60 p-5">
                <div>
                  <h3 className="text-sm font-bold text-blue-900">
                    Official operations workbench
                  </h3>
                  <p className="mt-0.5 text-xs text-blue-700">
                    Acting as {user.role}. Every change is written to the audit
                    trail.
                  </p>
                </div>

                {/* Status update */}
                <form onSubmit={handleStatusUpdate} className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-blue-900">
                        New status
                      </span>
                      <select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                        className={inputClass}
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-blue-900">
                        Remarks / notes
                      </span>
                      <input
                        type="text"
                        value={statusRemarks}
                        onChange={(e) => setStatusRemarks(e.target.value)}
                        required
                        className={inputClass}
                        placeholder="Reason for this status change…"
                      />
                    </label>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {submitting ? <Spinner /> : <CheckCircleIcon className="h-4 w-4" />}
                    Update status
                  </button>
                </form>

                {/* Forwarding */}
                <form
                  onSubmit={handleForwardSubmit}
                  className="space-y-3 border-t border-blue-200 pt-4"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-blue-900">
                        Forward to department
                      </span>
                      <select
                        value={forwardDeptId}
                        onChange={(e) => setForwardDeptId(e.target.value)}
                        className={inputClass}
                      >
                        {DEPARTMENTS.map((department) => (
                          <option key={department.id} value={department.id}>
                            {department.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-blue-900">
                        Forwarding reason
                      </span>
                      <input
                        type="text"
                        value={forwardReason}
                        onChange={(e) => setForwardReason(e.target.value)}
                        required
                        className={inputClass}
                        placeholder="Why is this being forwarded?"
                      />
                    </label>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {submitting ? <Spinner /> : <SendIcon className="h-4 w-4" />}
                    Forward complaint
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
