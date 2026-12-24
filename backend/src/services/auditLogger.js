// backend/src/services/auditLogger.js
const crypto = require("crypto");
const db = require("../config/db");

/**
 * Non-blocking audit log writer for admin mutations.
 */
async function logAudit(req, { action, entityType, entityId = null, details = null }) {
  try {
    const user = req?.user || {};
    await db.query(
      `INSERT INTO audit_logs (id, actor_username, actor_role, action, entity_type, entity_id, details_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        crypto.randomUUID(),
        String(user.username || "admin").slice(0, 100),
        String(user.role || "super_admin").slice(0, 40),
        String(action || "update").slice(0, 60),
        String(entityType || "system").slice(0, 60),
        entityId ? String(entityId).slice(0, 64) : null,
        details ? JSON.stringify(details).slice(0, 4000) : null,
      ]
    );
  } catch (err) {
    console.warn("auditLogger warning:", err.message);
  }
}

module.exports = { logAudit };
