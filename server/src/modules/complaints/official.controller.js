import { query } from "../../config/db.js";

export const updateComplaintStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;

    const validStatuses = [
      "Submitted",
      "Under Review",
      "Assigned",
      "In Progress",
      "Resolved – Awaiting Citizen Verification",
      "Verified Resolved",
      "Reopened",
      "Rejected",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid complaint status" });
    }

    const result = await query(
      `UPDATE complaints SET status = $1 WHERE id = $2 RETURNING *`,
      [status, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Complaint not found" });
    }

    // Record activity log
    await query(
      `INSERT INTO complaint_activities (complaint_id, actor_id, action, notes, timestamp) 
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)`,
      [
        id,
        req.user.id,
        `Status updated to ${status}`,
        remarks || "No remarks provided",
      ],
    );

    return res.json({
      message: "Complaint status updated successfully",
      complaint: result.rows[0],
    });
  } catch (err) {
    console.error("Error updating status:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const forwardComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const { department_id, reason } = req.body;

    if (!department_id || !reason) {
      return res
        .status(400)
        .json({ error: "department_id and reason are required" });
    }

    const updateResult = await query(
      `UPDATE complaints SET department_id = $1 WHERE id = $2 RETURNING *`,
      [department_id, id],
    );

    if (updateResult.rows.length === 0) {
      return res.status(404).json({ error: "Complaint not found" });
    }

    await query(
      `INSERT INTO complaint_activities (complaint_id, actor_id, action, notes, timestamp) 
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)`,
      [
        id,
        req.user.id,
        "Complaint Forwarded",
        `Forwarded to department ID ${department_id}. Reason: ${reason}`,
      ],
    );

    return res.json({
      message: "Complaint forwarded successfully",
      complaint: updateResult.rows[0],
    });
  } catch (err) {
    console.error("Error forwarding complaint:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};
