import { query } from "../../config/db.js";

// TODO: Implement 'submitCitizenReview' controller function below.
// Requirements:
// 1. Extract complaint id from req.params.id, and rating (1-5), comment, and isResolved (boolean) from req.body.
// 2. Verify that the complaint belongs to the requesting citizen (req.user.id) and its current status is 'Resolved – Awaiting Citizen Verification'.
// 3. Determine verified_status: if isResolved is true, status becomes 'Verified Resolved'; otherwise 'Reopened'.
// 4. Insert review into 'citizen_reviews' table and update complaint status in 'complaints' table.
// 5. Return success response with updated review and complaint details.

export const submitCitizenReview = async (req, res) => {
  try {
    const complaint_id = req.params.id;
    const citizen_id = req.user.id;
    const { rating, comment, isResolved } = req.body;

    if (!rating || !comment || isResolved === undefined) {
      return res.status(400).json({
        error: "rating, comment, and isResolved status are required",
      });
    }

    const complaintResult = await query(
      "SELECT citizen_id, status FROM complaints WHERE id = $1",
      [complaint_id]
    );

    if (complaintResult.rows.length === 0) {
      return res.status(404).json({ error: "Complaint not found" });
    }

    const complaint = complaintResult.rows[0];
    if (complaint.citizen_id !== citizen_id) {
      return res.status(403).json({
        error: "Forbidden: You are not the owner of this complaint",
      });
    }

    const new_status = isResolved ? "Verified Resolved" : "Reopened";

    const citizenReviewQuery =
      "INSERT INTO citizen_reviews (complaint_id, citizen_id, rating, comment, verified_status) VALUES ($1,$2,$3,$4,$5) RETURNING *";
    const reviewResult = await query(citizenReviewQuery, [
      complaint_id,
      citizen_id,
      rating,
      comment,
      new_status,
    ]);

    await query(
      "UPDATE complaints SET status = $1 WHERE id = $2",
      [new_status, complaint_id]
    );

    return res.status(200).json({
      message: "Complaint status updated successfully via citizen review",
      review: reviewResult.rows[0],
      new_status,
    });
  } catch (err) {
    console.error("Error submitting citizen review:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
