// backend/src/routes/authRoutes.js
const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const rateLimit = require("express-rate-limit");
const db = require("../config/db");
const adminAuth = require("../middlewares/adminAuth");

const router = express.Router();

// Strict brute-force protection: max 8 login attempts per 15 minutes per IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  message: { error: "تم تجاوز الحد الأقصى لمحاولات الدخول، يرجى المحاولة بعد 15 دقيقة." },
  standardHeaders: true,
  legacyHeaders: false,
});

const safeCompare = (a, b) => {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

function signAdminToken(user) {
  const secret = process.env.JWT_SECRET || process.env.ADMIN_SECRET;
  if (!process.env.JWT_SECRET) {
    console.warn("Warning: JWT_SECRET is not set. Falling back to ADMIN_SECRET.");
  }
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      full_name: user.full_name,
      role: user.role,
    },
    secret,
    { algorithm: "HS256", expiresIn: "24h" }
  );
}

router.post("/login", loginLimiter, async (req, res) => {
  const { username, password } = req.body || {};

  if (!password || typeof password !== "string") {
    return res.status(400).json({ error: "كلمة المرور مطلوبة" });
  }

  const trimmedPass = password.trim();
  const trimmedUser = typeof username === "string" ? username.trim().toLowerCase() : "";

  // 1. Check named RBAC user in admin_users table if username provided
  if (trimmedUser) {
    try {
      const [rows] = await db.query(
        "SELECT id, username, full_name, role, password_hash, is_active FROM admin_users WHERE LOWER(username) = ? LIMIT 1",
        [trimmedUser]
      );
      if (rows && rows.length > 0) {
        const u = rows[0];
        if (!u.is_active) {
          return res.status(403).json({ error: "هذا الحساب موقوف حالياً" });
        }
        const ok = await bcrypt.compare(trimmedPass, u.password_hash);
        if (!ok) {
          return res.status(401).json({ error: "بيانات الدخول غير صحيحة" });
        }
        const userPayload = { id: u.id, username: u.username, full_name: u.full_name, role: u.role };
        return res.json({ token: signAdminToken(userPayload), user: userPayload, expiresIn: "24h" });
      }
    } catch (err) {
      console.warn("admin_users lookup skipped:", err.message);
    }
  }

  // 2. Fallback to master ADMIN_SECRET (always grants super_admin)
  if (!process.env.ADMIN_SECRET || !safeCompare(trimmedPass, process.env.ADMIN_SECRET.trim())) {
    return res.status(401).json({ error: "كلمة المرور غير صحيحة" });
  }

  const masterUser = {
    id: "master",
    username: trimmedUser || "admin",
    full_name: "المدير العام",
    role: "super_admin",
  };
  return res.json({ token: signAdminToken(masterUser), user: masterUser, expiresIn: "24h" });
});

// Current authenticated user profile
router.get("/me", adminAuth, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
