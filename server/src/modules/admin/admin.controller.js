import bcrypt from 'bcrypt';
import { query } from '../../config/db.js';

const COMPLAINT_SELECT = `
  SELECT
    c.*,
    u.username AS citizen_name,
    u.email AS citizen_email,
    cc.name AS category_name,
    d.name AS department_name,
    w.name AS ward_name,
    l.name AS locality_name
  FROM complaints c
  LEFT JOIN users u ON c.citizen_id = u.id
  LEFT JOIN complaint_categories cc ON c.category_id = cc.id
  LEFT JOIN departments d ON c.department_id = d.id
  LEFT JOIN wards w ON c.ward_id = w.id
  LEFT JOIN localities l ON c.locality_id = l.id
`;

// All complaints plus the lookup lists the admin edit form needs.
export const listComplaints = async (req, res) => {
  try {
    const [
      complaintsResult,
      categoriesResult,
      departmentsResult,
      wardsResult,
      localitiesResult,
      citizensResult,
    ] = await Promise.all([
      query(`${COMPLAINT_SELECT} ORDER BY c.submission_timestamp DESC`),
      query('SELECT id, name FROM complaint_categories ORDER BY id'),
      query('SELECT id, name FROM departments ORDER BY id'),
      query('SELECT id, name, ward_number FROM wards ORDER BY id'),
      query('SELECT id, name, ward_id FROM localities ORDER BY id'),
      query(
        `SELECT u.id, u.username, u.email
         FROM users u
         JOIN user_roles ur ON ur.user_id = u.id
         JOIN roles r ON r.id = ur.role_id
         WHERE r.name = 'Citizen'
         ORDER BY u.username`
      ),
    ]);

    return res.json({
      complaints: complaintsResult.rows,
      lookups: {
        categories: categoriesResult.rows,
        departments: departmentsResult.rows,
        wards: wardsResult.rows,
        localities: localitiesResult.rows,
        citizens: citizensResult.rows,
      },
    });
  } catch (err) {
    console.error('Admin list complaints error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Edit every editable complaint field.
export const updateComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      citizen_id,
      category_id,
      department_id,
      title,
      description,
      visibility,
      status,
      ward_id,
      locality_id,
      original_deadline,
    } = req.body;

    let deadline = null;
    if (original_deadline) {
      const parsed = new Date(original_deadline);
      if (Number.isNaN(parsed.getTime())) {
        return res.status(400).json({ error: 'Invalid deadline value' });
      }
      deadline = parsed;
    }

    const updateResult = await query(
      `UPDATE complaints
       SET citizen_id = $1,
           category_id = $2,
           department_id = $3,
           title = $4,
           description = $5,
           visibility = $6,
           status = $7,
           ward_id = $8,
           locality_id = $9,
           original_deadline = $10
       WHERE id = $11
       RETURNING id`,
      [
        citizen_id,
        category_id,
        department_id,
        title.trim(),
        description.trim(),
        visibility,
        status,
        ward_id,
        locality_id,
        deadline,
        id,
      ]
    );

    if (updateResult.rows.length === 0) {
      return res.status(404).json({ error: 'Complaint not found' });
    }

    // Keep the active assignment aligned with the edited department.
    const activeAssignment = await query(
      `SELECT id FROM complaint_assignments
       WHERE complaint_id = $1 AND end_timestamp IS NULL
       LIMIT 1`,
      [id]
    );

    if (activeAssignment.rows.length > 0) {
      await query(
        `UPDATE complaint_assignments SET department_id = $1 WHERE id = $2`,
        [department_id, activeAssignment.rows[0].id]
      );
    } else {
      await query(
        `INSERT INTO complaint_assignments
           (complaint_id, department_id, assigning_user_id, assignment_timestamp)
         VALUES ($1, $2, $3, CURRENT_TIMESTAMP)`,
        [id, department_id, req.user.id]
      );
    }

    await query(
      `INSERT INTO complaint_activities
         (complaint_id, actor_id, action, notes, timestamp)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)`,
      [
        id,
        req.user.id,
        'Administrator updated complaint',
        `Complaint details edited by a system administrator. Status set to ${status}.`,
      ]
    );

    const enriched = await query(`${COMPLAINT_SELECT} WHERE c.id = $1`, [id]);

    return res.json({
      message: 'Complaint updated successfully',
      complaint: enriched.rows[0],
    });
  } catch (err) {
    console.error('Admin update complaint error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// All users with their role and activity counts. Password hashes are never
// returned; admins can set a new password instead.
export const listUsers = async (req, res) => {
  try {
    const [usersResult, rolesResult] = await Promise.all([
      query(
        `SELECT
           u.id,
           u.username,
           u.email,
           u.created_at,
           r.name AS role,
           (SELECT COUNT(*)::int FROM complaints c WHERE c.citizen_id = u.id) AS complaints_reported,
           (SELECT COUNT(*)::int FROM complaint_assignments ca
              WHERE ca.assigned_user_id = u.id AND ca.end_timestamp IS NULL) AS assigned_complaints
         FROM users u
         JOIN user_roles ur ON ur.user_id = u.id
         JOIN roles r ON r.id = ur.role_id
         ORDER BY u.id`
      ),
      query('SELECT id, name FROM roles ORDER BY id'),
    ]);

    return res.json({ users: usersResult.rows, roles: rolesResult.rows });
  } catch (err) {
    console.error('Admin list users error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Edit username, email, role and (optionally) password for any user.
export const updateUser = async (req, res) => {
  try {
    const userId = Number(req.params.id);
    const { username, email, role, password } = req.body;

    const roleResult = await query('SELECT id, name FROM roles WHERE name = $1', [
      role,
    ]);
    if (roleResult.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid role selected' });
    }

    if (userId === req.user.id && role !== 'System Administrator') {
      return res.status(400).json({
        error: 'You cannot remove your own System Administrator role',
      });
    }

    const fields = ['username = $1', 'email = $2'];
    const params = [username.trim(), email.trim().toLowerCase()];

    if (password && password.trim()) {
      const passwordHash = await bcrypt.hash(password, 10);
      params.push(passwordHash);
      fields.push(`password_hash = $${params.length}`);
    }

    params.push(userId);

    const updateResult = await query(
      `UPDATE users
       SET ${fields.join(', ')}
       WHERE id = $${params.length}
       RETURNING id, username, email, created_at`,
      params
    );

    if (updateResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    await query('DELETE FROM user_roles WHERE user_id = $1', [userId]);
    await query(
      'INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)',
      [userId, roleResult.rows[0].id]
    );

    return res.json({
      message: 'User updated successfully',
      user: { ...updateResult.rows[0], role: roleResult.rows[0].name },
    });
  } catch (err) {
    console.error('Admin update user error:', err);
    if (err.code === '23505') {
      return res
        .status(409)
        .json({ error: 'That email address is already in use' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Admin analytics: city metrics, per-officer performance and breakdowns.
export const getPerformance = async (req, res) => {
  try {
    const metricsResult = await query(
      `SELECT
         COUNT(*)::int AS total_complaints,
         COUNT(*) FILTER (WHERE status = 'Verified Resolved')::int AS resolved,
         COUNT(*) FILTER (WHERE status <> 'Verified Resolved')::int AS pending,
         COUNT(*) FILTER (WHERE visibility = 'public')::int AS public_complaints,
         COUNT(*) FILTER (WHERE visibility = 'private')::int AS private_complaints,
         (SELECT COUNT(*)::int
            FROM users u
            JOIN user_roles ur ON ur.user_id = u.id
            JOIN roles r ON r.id = ur.role_id
           WHERE r.name = 'Citizen') AS total_citizens,
         (SELECT COUNT(DISTINCT citizen_id)::int FROM complaints) AS active_citizens,
         (SELECT ROUND(AVG(rating)::numeric, 2) FROM citizen_reviews) AS average_rating
       FROM complaints`
    );

    const officersResult = await query(
      `SELECT
         u.id,
         u.username,
         u.email,
         r.name AS role,
         COUNT(DISTINCT ca.complaint_id) FILTER (WHERE ca.end_timestamp IS NULL) AS assigned_total,
         COUNT(DISTINCT ca.complaint_id) FILTER (WHERE ca.end_timestamp IS NULL AND c.status = 'Verified Resolved') AS resolved,
         COUNT(DISTINCT ca.complaint_id) FILTER (WHERE ca.end_timestamp IS NULL AND c.status <> 'Verified Resolved') AS pending,
         ROUND(AVG(cr.rating)::numeric, 2) AS average_rating,
         ROUND(AVG(EXTRACT(EPOCH FROM (cr.created_at - c.submission_timestamp)) / 86400)::numeric, 1) AS average_resolution_days
       FROM users u
       JOIN user_roles ur ON ur.user_id = u.id
       JOIN roles r ON r.id = ur.role_id
       LEFT JOIN complaint_assignments ca
         ON ca.assigned_user_id = u.id AND ca.end_timestamp IS NULL
       LEFT JOIN complaints c ON c.id = ca.complaint_id
       LEFT JOIN citizen_reviews cr ON cr.complaint_id = c.id
       WHERE r.name IN ('Department Officer', 'Department Head', 'Field Officer', 'Ward Representative')
       GROUP BY u.id, u.username, u.email, r.name
       ORDER BY assigned_total DESC, resolved DESC, u.username`
    );

    const statusResult = await query(
      `SELECT status, COUNT(*)::int AS count
       FROM complaints
       GROUP BY status
       ORDER BY count DESC`
    );

    const categoryResult = await query(
      `SELECT cc.name AS category, COUNT(c.id)::int AS count
       FROM complaint_categories cc
       LEFT JOIN complaints c ON c.category_id = cc.id
       GROUP BY cc.name
       ORDER BY count DESC`
    );

    const departmentResult = await query(
      `SELECT d.name AS department, COUNT(c.id)::int AS count
       FROM departments d
       LEFT JOIN complaints c ON c.department_id = d.id
       GROUP BY d.name
       ORDER BY count DESC`
    );

    const metrics = metricsResult.rows[0];
    const total = Number(metrics.total_complaints) || 0;
    const resolved = Number(metrics.resolved) || 0;

    return res.json({
      metrics: {
        ...metrics,
        resolution_rate:
          total > 0 ? Number(((resolved / total) * 100).toFixed(2)) : 0,
      },
      officers: officersResult.rows,
      status_breakdown: statusResult.rows,
      category_breakdown: categoryResult.rows,
      department_breakdown: departmentResult.rows,
    });
  } catch (err) {
    console.error('Admin performance error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
