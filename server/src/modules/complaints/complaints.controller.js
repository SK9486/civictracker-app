import { query } from "../../config/db.js";

// Columns that are safe to expose on the public grievance board. Citizen
// identity and internal fields are deliberately excluded.
const PUBLIC_COMPLAINT_COLUMNS = `
  c.id,
  c.title,
  c.description,
  c.status,
  c.visibility,
  c.submission_timestamp,
  c.original_deadline,
  c.ward_id,
  w.name AS ward_name,
  c.locality_id,
  l.name AS locality_name,
  cc.name AS category_name,
  d.name AS department_name
`;

export const getMyComplaints = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    let queryText, queryParams;

    if (userRole === 'Citizen') {
      queryText = `SELECT c.*, w.name as ward_name, l.name as locality_name 
                   FROM complaints c
                   LEFT JOIN wards w ON c.ward_id = w.id
                   LEFT JOIN localities l ON c.locality_id = l.id
                   WHERE c.citizen_id = $1
                   ORDER BY c.submission_timestamp DESC`;
      queryParams = [userId];
    } else {
      // Officials (Department Officer, Ward Representative, Department Head, System Administrator) see all grievances
      queryText = `SELECT c.*, w.name as ward_name, l.name as locality_name, d.name as department_name, u.username as citizen_name
                   FROM complaints c
                   LEFT JOIN wards w ON c.ward_id = w.id
                   LEFT JOIN localities l ON c.locality_id = l.id
                   LEFT JOIN complaint_assignments ca ON c.id = ca.complaint_id AND ca.end_timestamp IS NULL
                   LEFT JOIN departments d ON ca.department_id = d.id
                   LEFT JOIN users u ON c.citizen_id = u.id
                   ORDER BY c.submission_timestamp DESC`;
      queryParams = [];
    }

    const result = await query(queryText, queryParams);

    res.json({ complaints: result.rows });
  } catch (err) {
    console.error("Error fetching complaints:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// TODO: Implement 'submitComplaint' controller function below.
// Requirements:
// 1. Extract title, description, category_id, ward_id, locality_id, visibility from req.body.
// 2. Get citizen_id from req.user.id.
// 3. Insert complaint into 'complaints' table with status 'Submitted' and current timestamp.
// 4. Return 201 Created with the newly created complaint record.
export const submitComplaint = async (req, res) => {
  try {
    const {
      title,
      description,
      category_id,
      ward_id,
      locality_id,
      visibility,
    } = req.body;
    if (
      !title ||
      !description ||
      !category_id ||
      !ward_id ||
      !locality_id ||
      !visibility
    ) {
      return res.status(400).json({
        error:
          "title, description, category_id, ward_id, locality_id and visibility are required",
      });
    }
    const citizen_id = req.user.id;
    const submissionTime = new Date();
    // Default deadline 3 days from now for prototype
    const deadline = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

    const compliantCreateQuery =
      "INSERT INTO complaints (citizen_id, category_id, title, description, visibility, status, ward_id, locality_id, submission_timestamp, original_deadline) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *";
    const createComplaintResult = await query(compliantCreateQuery, [
      citizen_id,
      category_id,
      title,
      description,
      visibility,
      "Submitted",
      ward_id,
      locality_id,
      submissionTime,
      deadline,
    ]);
    const newComplaint = createComplaintResult.rows[0];

    // Route each category to the department that owns it.
    const CATEGORY_DEPARTMENT_MAP = {
      1: 1, // Water Leakage -> Water Supply
      2: 2, // Pothole & Road Damage -> Road & Infrastructure
      3: 4, // Streetlight Not Working -> Electricity
      4: 3, // Garbage Accumulation -> Sanitation
      5: 5, // Park Maintenance -> Parks & Horticulture
      6: 6, // Public Health Hazard -> Public Health
      7: 7, // Drainage Blockage -> Drainage & Sewerage
      8: 8, // Traffic Signal Fault -> Traffic & Transport
    };
    const department_id = CATEGORY_DEPARTMENT_MAP[category_id] || 1;
    await query(
      `INSERT INTO complaint_assignments (complaint_id, department_id, assigning_user_id, assignment_timestamp)
       VALUES ($1, $2, $3, $4)`,
      [newComplaint.id, department_id, citizen_id, submissionTime]
    );

    return res.status(201).json({
      message: "Complaint created successfully",
      complaint: {
        ...newComplaint,
        department_id,
      },
    });
  } catch (err) {
    console.error("Complaint submission error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getComplaintDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const complaintResult = await query(
      `SELECT c.*, w.name as ward_name, l.name as locality_name, d.name as department_name, u.username as citizen_name
       FROM complaints c
       LEFT JOIN wards w ON c.ward_id = w.id
       LEFT JOIN localities l ON c.locality_id = l.id
       LEFT JOIN complaint_assignments ca ON c.id = ca.complaint_id AND ca.end_timestamp IS NULL
       LEFT JOIN departments d ON ca.department_id = d.id
       LEFT JOIN users u ON c.citizen_id = u.id
       WHERE c.id = $1`,
      [id]
    );

    if (complaintResult.rows.length === 0) {
      return res.status(404).json({ error: "Complaint not found" });
    }

    const complaint = complaintResult.rows[0];

    if (userRole === 'Citizen' && complaint.citizen_id !== userId && complaint.visibility !== 'public') {
      return res.status(403).json({ error: "Access denied" });
    }

    const activitiesResult = await query(
      `SELECT act.*, u.username as actor_name
       FROM complaint_activities act
       LEFT JOIN users u ON act.actor_id = u.id
       WHERE act.complaint_id = $1
       ORDER BY act.timestamp ASC`,
      [id]
    );

    const reviewResult = await query(
      `SELECT * FROM citizen_reviews WHERE complaint_id = $1`,
      [id]
    );

    res.json({
      complaint,
      activities: activitiesResult.rows,
      review: reviewResult.rows[0] || null
    });
  } catch (err) {
    console.error("Error fetching complaint details:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Public, unauthenticated listing of complaints marked as public. No citizen
// identity or internal workflow data is returned.
export const getPublicComplaints = async (req, res) => {
  try {
    const result = await query(
      `SELECT ${PUBLIC_COMPLAINT_COLUMNS}
       FROM complaints c
       LEFT JOIN wards w ON c.ward_id = w.id
       LEFT JOIN localities l ON c.locality_id = l.id
       LEFT JOIN complaint_categories cc ON c.category_id = cc.id
       LEFT JOIN complaint_assignments ca ON c.id = ca.complaint_id AND ca.end_timestamp IS NULL
       LEFT JOIN departments d ON ca.department_id = d.id
       WHERE c.visibility = 'public'
       ORDER BY c.submission_timestamp DESC`,
    );

    return res.json({ complaints: result.rows });
  } catch (err) {
    console.error("Error fetching public complaints:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// Public, unauthenticated details for a single public complaint.
export const getPublicComplaint = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(
      `SELECT ${PUBLIC_COMPLAINT_COLUMNS}
       FROM complaints c
       LEFT JOIN wards w ON c.ward_id = w.id
       LEFT JOIN localities l ON c.locality_id = l.id
       LEFT JOIN complaint_categories cc ON c.category_id = cc.id
       LEFT JOIN complaint_assignments ca ON c.id = ca.complaint_id AND ca.end_timestamp IS NULL
       LEFT JOIN departments d ON ca.department_id = d.id
       WHERE c.id = $1 AND c.visibility = 'public'`,
      [id],
    );

    if (result.rows.length === 0) {
      return res
        .status(404)
        .json({ error: "Complaint not found or is not publicly visible" });
    }

    return res.json({ complaint: result.rows[0] });
  } catch (err) {
    console.error("Error fetching public complaint details:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
