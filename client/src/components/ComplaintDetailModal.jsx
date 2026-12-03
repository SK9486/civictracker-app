import React, { useState, useEffect } from "react";
import StatusBadge from "./StatusBadge.jsx";
import { api } from "../services/api.js";

export default function ComplaintDetailModal({
  token,
  complaintId,
  user,
  onClose,
  onUpdated,
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isResolved, setIsResolved] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Official action states
  const [newStatus, setNewStatus] = useState("Under Review");
  const [statusRemarks, setStatusRemarks] = useState("");
  const [forwardDeptId, setForwardDeptId] = useState("1");
  const [forwardReason, setForwardReason] = useState("");

  useEffect(() => {
    fetchDetails();
  }, [complaintId]);

  const fetchDetails = async () => {
    try {
      setLoading(true);
      const res = await api.getComplaintDetails(token, complaintId);
      setData(res);
      if (res.complaint && res.complaint.status) {
        setNewStatus(res.complaint.status);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.submitReview(token, complaintId, {
        rating: parseInt(rating),
        comment,
        isResolved,
      });
      alert("Review submitted successfully!");
      onUpdated();
      onClose();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.updateComplaintStatus(token, complaintId, newStatus, statusRemarks);
      alert("Complaint status updated successfully!");
      setStatusRemarks("");
      fetchDetails();
      onUpdated();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForwardSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.forwardComplaint(token, complaintId, forwardDeptId, forwardReason);
      alert("Complaint forwarded successfully!");
      setForwardReason("");
      fetchDetails();
      onUpdated();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-xl p-8 max-w-lg w-full text-center text-slate-500">
          Loading complaint details...
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { complaint, activities, review } = data;
  const isOfficial = user && user.role !== "Citizen";

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-3xl w-full p-8 space-y-6 my-8">
        {/* Header */}
        <div className="flex justify-between items-start border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center space-x-3 mb-1">
              <span className="text-sm font-bold text-slate-500">
                #{complaint.id}
              </span>
              <StatusBadge status={complaint.status} />
              <span className="text-xs uppercase font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                {complaint.visibility}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              {complaint.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 font-bold text-xl px-2"
          >
            ✕
          </button>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4 text-sm bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">
              Department
            </p>
            <p className="font-medium text-slate-800">
              {complaint.department_name || "Unassigned"}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">
              Ward & Locality
            </p>
            <p className="font-medium text-slate-800">
              {complaint.ward_name || `Ward ${complaint.ward_id}`} (
              {complaint.locality_name || "Locality"})
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">
              Submitted At
            </p>
            <p className="font-medium text-slate-800">
              {new Date(complaint.submission_timestamp).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">
              Original Deadline
            </p>
            <p className="font-medium text-slate-800">
              {complaint.original_deadline
                ? new Date(complaint.original_deadline).toLocaleDateString()
                : "N/A"}
            </p>
          </div>
        </div>

        {/* Description */}
        <div>
          <h3 className="text-xs font-semibold text-slate-500 uppercase mb-1">
            Description
          </h3>
          <p className="text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm leading-relaxed">
            {complaint.description}
          </p>
        </div>

        {/* Activity Timeline */}
        <div>
          <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">
            Activity & Audit Timeline
          </h3>
          <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
            {activities.map((act, index) => (
              <div
                key={index}
                className="flex items-start space-x-3 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200"
              >
                <span className="w-2 h-2 rounded-full bg-blue-500 mt-1 flex-shrink-0"></span>
                <div className="flex-1">
                  <div className="flex justify-between font-semibold text-slate-800">
                    <span>{act.action}</span>
                    <span className="text-slate-400">
                      {new Date(act.timestamp).toLocaleString()}
                    </span>
                  </div>
                  {act.notes && (
                    <p className="text-slate-600 mt-1">{act.notes}</p>
                  )}
                  <p className="text-slate-400 mt-1">
                    Actor: {act.actor_name || "System"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Verification / Review Section */}
        {complaint.status === "Resolved – Awaiting Citizen Verification" &&
          !review && (
            <div className="border-t border-slate-200 pt-6">
              <h3 className="text-md font-bold text-slate-900 mb-2">
                Verify Resolution & Rate
              </h3>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                      Satisfied?
                    </label>
                    <select
                      value={isResolved ? "yes" : "no"}
                      onChange={(e) => setIsResolved(e.target.value === "yes")}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium"
                    >
                      <option value="yes">Yes (Verify Resolved)</option>
                      <option value="no">No (Reopen Complaint)</option>
                    </select>
                  </div>
                  {isResolved && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                        Rating (1-5 ⭐)
                      </label>
                      <select
                        value={rating}
                        onChange={(e) => setRating(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium"
                      >
                        <option value="5">5 - Excellent</option>
                        <option value="4">4 - Good</option>
                        <option value="3">3 - Average</option>
                        <option value="2">2 - Poor</option>
                        <option value="1">1 - Terrible</option>
                      </select>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                    Comment / Feedback
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows="2"
                    required
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    placeholder="Provide feedback on the resolution work..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition"
                >
                  {submitting ? "Submitting..." : "Submit Citizen Review"}
                </button>
              </form>
            </div>
          )}

        {review && (
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-sm">
            <p className="font-bold text-emerald-900">
              Citizen Review Submitted
            </p>
            <p className="text-emerald-700 mt-1">
              Status: {review.verified_status}{" "}
              {review.rating ? `(${review.rating} ⭐)` : ""}
            </p>
            <p className="text-emerald-600 italic mt-1">"{review.comment}"</p>
          </div>
        )}

        {/* Official Operations Workbench */}
        {isOfficial && (
          <div className="border-t border-slate-200 pt-6 space-y-6">
            <div className="bg-blue-50 border border-blue-200 p-5 rounded-xl space-y-4">
              <h3 className="text-sm font-bold text-blue-900 uppercase tracking-wide">
                Official Operations Workbench ({user.role})
              </h3>

              {/* Status Update Form */}
              <form onSubmit={handleStatusUpdate} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Update Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium bg-white"
                  >
                    <option value="Submitted">Submitted</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Assigned">Assigned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved – Awaiting Citizen Verification">Resolved – Awaiting Citizen Verification</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Action Remarks / Notes
                  </label>
                  <input
                    type="text"
                    value={statusRemarks}
                    onChange={(e) => setStatusRemarks(e.target.value)}
                    placeholder="Provide notes or reason for status change..."
                    required
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg text-xs transition"
                >
                  Update Complaint Status
                </button>
              </form>

              {/* Forwarding Form */}
              <form onSubmit={handleForwardSubmit} className="space-y-3 border-t border-blue-200 pt-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                      Forward to Department
                    </label>
                    <select
                      value={forwardDeptId}
                      onChange={(e) => setForwardDeptId(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium bg-white"
                    >
                      <option value="1">1 - Water Supply Department</option>
                      <option value="2">2 - Electricity Department</option>
                      <option value="3">3 - Road & Infrastructure</option>
                      <option value="4">4 - Sanitation</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                      Forwarding Reason
                    </label>
                    <input
                      type="text"
                      value={forwardReason}
                      onChange={(e) => setForwardReason(e.target.value)}
                      placeholder="Reason for forwarding..."
                      required
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-4 py-2 rounded-lg text-xs transition"
                >
                  Forward Complaint
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
