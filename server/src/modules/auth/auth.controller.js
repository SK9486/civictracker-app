import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { query } from "../../config/db.js";

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const userResult = await query(
      `SELECT u.*, r.name as role 
       FROM users u 
       JOIN user_roles ur ON u.id = ur.user_id 
       JOIN roles r ON ur.role_id = r.id 
       WHERE u.email = $1`,
      [email],
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const user = userResult.rows[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "fallback_secret",
      { expiresIn: "24h" },
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// TODO: Implement 'registerCitizen' controller function below.
// Requirements:
// 1. Extract username, email, password from req.body.
// 2. Hash password using bcrypt.hash(password, 10).
// 3. Insert user into 'users' table.
// 4. Assign the default 'Citizen' role in 'user_roles' table (role_id for Citizen is typically 1).
// 5. Return success response with 201 status and created user info (excluding password hash).

export const registerCitizen = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const userResult = await query(
      `INSERT INTO users (username, email, password_hash) 
       VALUES ($1, $2, $3) 
       RETURNING id, username, email, created_at`,
      [username, email, hashedPassword]
    );

    const user = userResult.rows[0];

    // Assign default 'Citizen' role (role_id = 1)
    await query(
      `INSERT INTO user_roles (user_id, role_id) VALUES ($1, 1)`,
      [user.id]
    );

    return res.status(201).json({
      message: 'Citizen registered successfully',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: 'Citizen',
        created_at: user.created_at
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email already registered' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Fetch the signed-in user's account details plus grievance statistics.
export const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const userResult = await query(
      `SELECT u.id, u.username, u.email, u.created_at, r.name AS role
       FROM users u
       JOIN user_roles ur ON u.id = ur.user_id
       JOIN roles r ON ur.role_id = r.id
       WHERE u.id = $1
       LIMIT 1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User account not found' });
    }

    const profile = userResult.rows[0];
    const isCitizen = profile.role === 'Citizen';

    const statsQuery = isCitizen
      ? `SELECT
           COUNT(*)::int AS total,
           COUNT(*) FILTER (WHERE status = 'Verified Resolved')::int AS resolved,
           COUNT(*) FILTER (WHERE status = 'Resolved – Awaiting Citizen Verification')::int AS awaiting,
           COUNT(*) FILTER (WHERE status <> 'Verified Resolved')::int AS pending
         FROM complaints
         WHERE citizen_id = $1`
      : `SELECT
           COUNT(*)::int AS total,
           COUNT(*) FILTER (WHERE status = 'Verified Resolved')::int AS resolved,
           COUNT(*) FILTER (WHERE status = 'Resolved – Awaiting Citizen Verification')::int AS awaiting,
           COUNT(*) FILTER (WHERE status <> 'Verified Resolved')::int AS pending
         FROM complaints`;

    const statsResult = await query(statsQuery, isCitizen ? [userId] : []);
    const stats =
      statsResult.rows[0] || { total: 0, resolved: 0, awaiting: 0, pending: 0 };

    return res.json({ user: profile, stats });
  } catch (err) {
    console.error('Profile fetch error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Update the signed-in user's username and email address.
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { username, email } = req.body;

    const result = await query(
      `UPDATE users
       SET username = $1, email = $2
       WHERE id = $3
       RETURNING id, username, email, created_at`,
      [username.trim(), email.trim().toLowerCase(), userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User account not found' });
    }

    const roleResult = await query(
      `SELECT r.name AS role
       FROM user_roles ur
       JOIN roles r ON ur.role_id = r.id
       WHERE ur.user_id = $1
       LIMIT 1`,
      [userId]
    );

    return res.json({
      message: 'Profile updated successfully',
      user: { ...result.rows[0], role: roleResult.rows[0]?.role || null },
    });
  } catch (err) {
    console.error('Profile update error:', err);
    if (err.code === '23505') {
      return res
        .status(409)
        .json({ error: 'That email address is already in use' });
    }
    return res.status(500).json({ error: 'Internal server error' });
  }
};
