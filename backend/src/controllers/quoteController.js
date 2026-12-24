// backend/src/controllers/quoteController.js
const crypto = require("crypto");
const db = require("../config/db");
const { verifyTurnstile } = require("../utils/verifyTurnstile");

const ALLOWED_STATUSES = ["new", "contacted", "closed"];

exports.createQuote = async (req, res) => {
  try {
    const { name, company, phone, items, message, source, turnstileToken } = req.body || {};

    const captchaCheck = await verifyTurnstile(turnstileToken, req.ip);
    if (!captchaCheck.ok) {
      return res.status(400).json({ error: captchaCheck.error });
    }

    const cleanItems = Array.isArray(items)
      ? items
          .slice(0, 100)
          .filter((item) => item && item.name)
          .map((item) => ({
            id: item.id ? String(item.id).slice(0, 64) : null,
            name: String(item.name).trim().slice(0, 255),
            code: item.code ? String(item.code).trim().slice(0, 100) : null,
            qty: Math.max(1, Math.min(1000000, parseInt(item.qty, 10) || 1)),
          }))
      : [];

    if (cleanItems.length === 0 && !String(message || "").trim()) {
      return res.status(400).json({ error: "يجب تحديد منتج واحد على الأقل أو كتابة رسالة الطلب." });
    }

    const id = crypto.randomUUID();
    const safeSource = source === "contact" ? "contact" : "cart";

    await db.query(
      `INSERT INTO quote_requests (id, name, company, phone, items_json, message, source, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'new')`,
      [
        id,
        name ? String(name).trim().slice(0, 255) : null,
        company ? String(company).trim().slice(0, 255) : null,
        phone ? String(phone).trim().slice(0, 50) : null,
        JSON.stringify(cleanItems),
        message ? String(message).trim().slice(0, 2000) : null,
        safeSource,
      ]
    );

    res.status(201).json({ success: true, id });
  } catch (err) {
    console.error("createQuote error:", err.message);
    res.status(500).json({ error: "تعذر حفظ طلب التسعير حالياً" });
  }
};

exports.listQuotes = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM quote_requests ORDER BY created_at DESC LIMIT 500"
    );
    const parsed = rows.map((r) => {
      let items = [];
      try {
        items = r.items_json ? JSON.parse(r.items_json) : [];
      } catch {
        items = [];
      }
      return { ...r, items };
    });
    res.json(parsed);
  } catch (err) {
    console.error("listQuotes error:", err.message);
    res.status(500).json({ error: "تعذر جلب طلبات التسعير" });
  }
};

exports.updateQuoteStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ error: "حالة الطلب غير صالحة" });
    }
    await db.query("UPDATE quote_requests SET status = ? WHERE id = ?", [status, id]);
    res.json({ success: true, id, status });
  } catch (err) {
    console.error("updateQuoteStatus error:", err.message);
    res.status(500).json({ error: "تعذر تحديث حالة الطلب" });
  }
};
