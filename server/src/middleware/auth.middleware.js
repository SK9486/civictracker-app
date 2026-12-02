import jwt from "jsonwebtoken";

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  jwt.verify(
    token,
    process.env.JWT_SECRET || "fallback_secret",
    (err, user) => {
      if (err) {
        return res.status(403).json({ error: "Invalid or expired token" });
      }
      req.user = user;
      next();
    },
  );
};

// TODO: Implement 'authorizeRole' middleware below.
// Requirements:
// 1. Accept allowedRoles (array or string).
// 2. Check if req.user.role is included in allowedRoles.
// 3. Return 403 Forbidden if unauthorized.

export const authorizeRole = (allowedRoles) => {
  return (req, res, next) => {
    const rolesToCheck = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    if (req.user && rolesToCheck.includes(req.user.role)) {
      return next();
    }
    return res.status(403).json({
      error: 'Forbidden: You do not have the required role for this action',
    });
  };
};
