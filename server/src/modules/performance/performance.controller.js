import { query } from "../../config/db.js";

export const getDepartmentPerformance = async (req, res) => {
  try {
    const result = await query(
      `SELECT 
         d.id as department_id,
         d.name as department_name,
         COUNT(c.id) as total_received,
         SUM(CASE WHEN c.status = 'Verified Resolved' THEN 1 ELSE 0 END) as verified_resolved,
         SUM(CASE WHEN c.status = 'Rejected' THEN 1 ELSE 0 END) as rejected,
         ROUND(AVG(cr.rating), 2) as average_rating
       FROM departments d
       LEFT JOIN complaint_assignments ca ON d.id = ca.department_id AND ca.end_timestamp IS NULL
       LEFT JOIN complaints c ON ca.complaint_id = c.id
       LEFT JOIN citizen_reviews cr ON c.id = cr.complaint_id
       GROUP BY d.id, d.name
       ORDER BY total_received DESC`,
    );

    res.json({ departments: result.rows });
  } catch (err) {
    console.error("Error fetching department performance:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// TODO: Implement 'getCityPerformance' controller function below.
// Requirements:
// 1. Query aggregate statistics from 'complaints' and 'citizen_reviews' tables.
// 2. Calculate:
//    - Total complaints received
//    - Total resolved complaints ('Verified Resolved')
//    - Total pending/in-progress complaints
//    - Overall average citizen rating
// 3. Return JSON response with city-level metrics.

// 1. Conditional Aggregation (SUM(CASE WHEN ...))

// Instead of running multiple separate queries for resolved, pending, and rejected complaints, we use a single efficient query with SQL CASE statements to count statuses on the fly.

// 2. Resolution Rate Calculation

// ((Verified Resolved / Total) * 100) calculates the city's verified accountability percentage.

// 3. Citizen Ratings Join

// AVG(rating) from the citizen_reviews table aggregates public satisfaction scores across all complaints.

export const getCityPerformance = async (req, res) => {
  try {
    const totalComplaintsQuery = "SELECT COUNT(*) as count FROM complaints";
    const totalResolvedComplaintQuery =
      "SELECT COUNT(*) as count FROM complaints WHERE status = 'Verified Resolved'";
    const totalUnresolvedComplaintQuery =
      "SELECT COUNT(*) as count FROM complaints WHERE status IN ('Submitted', 'Under Review', 'Assigned', 'In Progress', 'Reopened')";
    const avgCitizenRatingQuery = "SELECT AVG(rating) as avg_rating FROM citizen_reviews";

    const totalComplaintsRes = await query(totalComplaintsQuery);
    const totalResolvedRes = await query(totalResolvedComplaintQuery);
    const totalUnresolvedRes = await query(totalUnresolvedComplaintQuery);
    const avgRatingRes = await query(avgCitizenRatingQuery);

    const total = parseInt(totalComplaintsRes.rows[0].count, 10) || 0;
    const resolved = parseInt(totalResolvedRes.rows[0].count, 10) || 0;
    const pending = parseInt(totalUnresolvedRes.rows[0].count, 10) || 0;
    const avgRating = parseFloat(avgRatingRes.rows[0].avg_rating) || 0;

    const resolutionRate = total > 0 ? ((resolved / total) * 100).toFixed(2) : 0;

    return res.status(200).json({
      city: "Civitas City",
      metrics: {
        total_complaints: total,
        verified_resolved: resolved,
        pending: pending,
        verified_resolution_rate_percent: parseFloat(resolutionRate),
        overall_average_rating: parseFloat(avgRating.toFixed(2))
      }
    });
  } catch (err) {
    console.error("Error fetching city performance:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
