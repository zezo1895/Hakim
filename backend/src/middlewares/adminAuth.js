// backend/src/middlewares/adminAuth.js
/**
 * Admin Authentication & RBAC Middleware
 *
 * Supported Auth Mechanisms:
 * 1. Bearer JWT (Standard for Frontend Web App) signed with HS256.
 *    Carries { id, username, full_name, role: 'super_admin' | 'editor' | 'sales' }.
 * 2. x-admin-secret (CI/CD & Server-to-Server) matched via timingSafeEqual -> super_admin.
 */
require("dotenv").config();
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const safeCompare = (a, b) => {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

function adminAuth(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    const secret = req.headers["x-admin-secret"];
    const expectedSecret = process.env.ADMIN_SECRET;

    if (secret && expectedSecret && safeCompare(secret, expectedSecret)) {
      req.user = { id: "ci", username: "system", full_name: "System CI", role: "super_admin" };
      return next();
    }
    return res.status(403).json({ error: "Forbidden — missing or invalid token" });
  }

  const jwtSecret = process.env.JWT_SECRET || process.env.ADMIN_SECRET;
  if (!jwtSecret) {
    return res.status(500).json({ error: "Server authentication misconfigured" });
  }

  jwt.verify(token, jwtSecret, { algorithms: ["HS256"] }, (err, user) => {
    if (err) {
      return res.status(403).json({ error: "Forbidden — invalid token" });
    }
    // Normalize legacy tokens that only had { role: "admin" } -> super_admin
    const rawRole = user?.role || "super_admin";
    const role = rawRole === "admin" ? "super_admin" : rawRole;
    req.user = {
      id: user?.id || "master",
      username: user?.username || "admin",
      full_name: user?.full_name || "المدير العام",
      role,
    };
    next();
  });
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    adminAuth(req, res, () => {
      const role = req.user?.role;
      if (role === "super_admin" || allowedRoles.includes(role)) {
        return next();
      }
      return res.status(403).json({
        error: "ليس لديك صلاحية لتنفيذ هذا الإجراء.",
        requiredRoles: allowedRoles,
        currentRole: role,
      });
    });
  };
}

adminAuth.requireRole = requireRole;
module.exports = adminAuth;
