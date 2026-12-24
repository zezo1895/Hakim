// backend/src/controllers/cmsController.js
// Unified controller for Phase 3 Admin modules & Public CMS APIs:
//   - Branches & Factories (+ CSV/JSON Dry-Run Import)
//   - Certificates
//   - Catalogues (+ download counter)
//   - Clients
//   - News
//   - Policies
//   - Manufacturing content
//   - Admin Overview & Data QA alerts
//   - RBAC Admin Users & Audit Logs
//   - Full JSON Backup Export
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const db = require("../config/db");
const seed = require("../config/phase3SeedData");
const { logAudit } = require("../services/auditLogger");

function parseJson(val, fallback) {
  if (!val) return fallback;
  if (typeof val === "object") return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

function cleanMobile(val) {
  if (!val) return null;
  let s = String(val).trim().replace(/[^\d+]/g, "");
  // Fix common hakimplast double-zero error (+20011... -> +2011...)
  s = s.replace(/^\+?200(1[0125]\d{8})$/, "+20$1");
  if (/^01[0125]\d{8}$/.test(s)) s = "+2" + s;
  if (/^201[0125]\d{8}$/.test(s)) s = "+" + s;
  return s || null;
}

const VALID_MOBILE_RE = /^\+201[0125]\d{8}$/;

function handleDbError(res, err, fallbackMsg) {
  console.error(fallbackMsg, err.code || "", err.message);
  if (err.code === "ER_NO_SUCH_TABLE" || /doesn't exist/i.test(err.message || "")) {
    return res.status(503).json({
      code: "NEEDS_MIGRATION",
      error: "الجداول الجديدة غير مُنشأة بعد في قاعدة البيانات. افتح «نظرة عامة وQA» في الأدمن واضغط زر «تهيئة قاعدة البيانات (Migration)».",
    });
  }
  return res.status(500).json({ error: `${fallbackMsg}: ${err.message || err.code || ""}`.trim() });
}

function formatBranch(r) {
  return {
    ...r,
    sectors: parseJson(r.sectors_json, ["packaging"]),
    lat: r.lat !== null && r.lat !== undefined ? Number(r.lat) : null,
    lng: r.lng !== null && r.lng !== undefined ? Number(r.lng) : null,
    is_published: Boolean(r.is_published),
  };
}

// ── 1. BRANCHES ─────────────────────────────────────────────
exports.getBranches = async (req, res) => {
  try {
    const { city, sector, type, q } = req.query;
    const isAdmin = Boolean(req.adminScope);
    const where = isAdmin ? [] : ["is_published = 1"];
    const params = [];

    if (type === "factory" || type === "branch") {
      where.push("type = ?");
      params.push(type);
    }
    if (city) {
      where.push("(city_ar LIKE ? OR governorate LIKE ?)");
      params.push(`%${city}%`, `%${city}%`);
    }
    if (q) {
      where.push("(name_ar LIKE ? OR address_ar LIKE ? OR city_ar LIKE ? OR governorate LIKE ? OR code LIKE ?)");
      const like = `%${q}%`;
      params.push(like, like, like, like, like);
    }

    const sql = `SELECT * FROM branches ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY sort_order ASC, code ASC`;
    const [rows] = await db.query(sql, params);
    let formatted = rows.map(formatBranch);
    if (sector) {
      formatted = formatted.filter((b) => Array.isArray(b.sectors) && b.sectors.includes(sector));
    }
    res.json(formatted);
  } catch (err) {
    console.warn("branches fallback:", err.message);
    res.json(seed.SEED_BRANCHES.map((b, i) => ({ ...b, id: `seed-${i}`, is_published: true })));
  }
};

exports.createBranch = async (req, res) => {
  try {
    const b = req.body || {};
    if (!b.code || !b.name_ar || !b.address_ar) {
      return res.status(400).json({ error: "الكود والاسم والعنوان مطلوبون." });
    }
    const mobile = cleanMobile(b.mobile);
    if (mobile && !VALID_MOBILE_RE.test(mobile)) {
      return res.status(400).json({ error: "صيغة الموبايل غير صحيحة. المطلوب: +201XXXXXXXXX" });
    }
    const id = crypto.randomUUID();
    const lat = b.lat !== "" && b.lat !== null && b.lat !== undefined ? Number(b.lat) : null;
    const lng = b.lng !== "" && b.lng !== null && b.lng !== undefined ? Number(b.lng) : null;
    const sectors = Array.isArray(b.sectors) ? b.sectors : parseJson(b.sectors, ["packaging"]);

    await db.query(
      `INSERT INTO branches (id, code, type, name_ar, name_en, city_ar, city_en, governorate, address_ar, address_en, sectors_json, hours, mobile, landline, lat, lng, google_maps_url, is_published, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, String(b.code).trim(), b.type === "factory" ? "factory" : "branch",
        String(b.name_ar).trim(), b.name_en || null, b.city_ar || null, b.city_en || null,
        b.governorate || null, String(b.address_ar).trim(), b.address_en || null,
        JSON.stringify(sectors), b.hours || null, mobile, b.landline || null,
        Number.isFinite(lat) ? lat : null, Number.isFinite(lng) ? lng : null,
        b.google_maps_url || (Number.isFinite(lat) && Number.isFinite(lng) ? `https://maps.google.com/?q=${lat},${lng}` : null),
        b.is_published === false || b.is_published === 0 ? 0 : 1,
        Number(b.sort_order) || 0,
      ]
    );
    await logAudit(req, { action: "create", entityType: "branch", entityId: id, details: { code: b.code, name_ar: b.name_ar } });
    res.status(201).json({ success: true, id });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "كود الفرع مستخدم بالفعل." });
    console.error("createBranch error:", err.message);
    res.status(500).json({ error: "فشل إضافة الفرع" });
  }
};

exports.updateBranch = async (req, res) => {
  try {
    const { id } = req.params;
    const b = req.body || {};
    const mobile = b.mobile !== undefined ? cleanMobile(b.mobile) : undefined;
    if (mobile && !VALID_MOBILE_RE.test(mobile)) {
      return res.status(400).json({ error: "صيغة الموبايل غير صحيحة. المطلوب: +201XXXXXXXXX" });
    }
    const lat = b.lat !== "" && b.lat !== null && b.lat !== undefined ? Number(b.lat) : null;
    const lng = b.lng !== "" && b.lng !== null && b.lng !== undefined ? Number(b.lng) : null;
    const sectors = Array.isArray(b.sectors) ? b.sectors : parseJson(b.sectors, ["packaging"]);

    await db.query(
      `UPDATE branches SET code=?, type=?, name_ar=?, name_en=?, city_ar=?, city_en=?, governorate=?, address_ar=?, address_en=?, sectors_json=?, hours=?, mobile=?, landline=?, lat=?, lng=?, google_maps_url=?, is_published=?, sort_order=? WHERE id=?`,
      [
        String(b.code).trim(), b.type === "factory" ? "factory" : "branch",
        String(b.name_ar).trim(), b.name_en || null, b.city_ar || null, b.city_en || null,
        b.governorate || null, String(b.address_ar).trim(), b.address_en || null,
        JSON.stringify(sectors), b.hours || null, mobile === undefined ? null : mobile, b.landline || null,
        Number.isFinite(lat) ? lat : null, Number.isFinite(lng) ? lng : null,
        b.google_maps_url || (Number.isFinite(lat) && Number.isFinite(lng) ? `https://maps.google.com/?q=${lat},${lng}` : null),
        b.is_published === false || b.is_published === 0 ? 0 : 1,
        Number(b.sort_order) || 0, id,
      ]
    );
    await logAudit(req, { action: "update", entityType: "branch", entityId: id, details: { code: b.code } });
    res.json({ success: true });
  } catch (err) {
    console.error("updateBranch error:", err.message);
    res.status(500).json({ error: "فشل تحديث الفرع" });
  }
};

exports.deleteBranch = async (req, res) => {
  try {
    await db.query("DELETE FROM branches WHERE id = ?", [req.params.id]);
    await logAudit(req, { action: "delete", entityType: "branch", entityId: req.params.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "فشل حذف الفرع" });
  }
};

// Dry-run preview & commit import for Branches (JSON / parsed CSV rows)
exports.importBranches = async (req, res) => {
  try {
    const { rows = [], dryRun = true } = req.body || {};
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ error: "يجب إرسال مصفوفة rows غير فارغة." });
    }
    const [existing] = await db.query("SELECT code FROM branches");
    const existingCodes = new Set(existing.map((r) => String(r.code).trim()));

    const report = { total: rows.length, newRows: [], duplicateRows: [], errorRows: [] };

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i] || {};
      const code = String(r.code || "").trim();
      const name_ar = String(r.name_ar || r.name || "").trim();
      const address_ar = String(r.address_ar || r.address || "").trim();
      const mobile = cleanMobile(r.mobile);

      if (!code || !name_ar || !address_ar) {
        report.errorRows.push({ row: i + 1, reason: "نقص في الكود أو الاسم أو العنوان", data: r });
        continue;
      }
      if (mobile && !VALID_MOBILE_RE.test(mobile)) {
        report.errorRows.push({ row: i + 1, reason: `رقم موبايل غير صالح: ${r.mobile}`, data: r });
        continue;
      }
      const cleaned = {
        code, type: r.type === "factory" ? "factory" : "branch",
        name_ar, name_en: r.name_en || null,
        city_ar: r.city_ar || r.city || null, city_en: r.city_en || null,
        governorate: r.governorate || r.gov || null,
        address_ar, address_en: r.address_en || null,
        sectors: Array.isArray(r.sectors) ? r.sectors : ["packaging"],
        hours: r.hours || (r.type === "factory" ? "8:00AM - 4:00PM" : "9:00AM - 9:00PM"),
        mobile, landline: r.landline || null,
        lat: r.lat !== undefined && r.lat !== "" && r.lat !== null ? Number(r.lat) : null,
        lng: r.lng !== undefined && r.lng !== "" && r.lng !== null ? Number(r.lng) : null,
        sort_order: Number(r.sort_order) || i + 1,
      };
      if (existingCodes.has(code)) {
        report.duplicateRows.push({ row: i + 1, code, name_ar, data: cleaned });
      } else {
        report.newRows.push({ row: i + 1, code, name_ar, data: cleaned });
      }
    }

    if (dryRun) {
      return res.json({ dryRun: true, ...report });
    }

    let inserted = 0;
    for (const item of report.newRows) {
      const b = item.data;
      await db.query(
        `INSERT IGNORE INTO branches (id, code, type, name_ar, name_en, city_ar, city_en, governorate, address_ar, address_en, sectors_json, hours, mobile, landline, lat, lng, google_maps_url, is_published, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
        [
          crypto.randomUUID(), b.code, b.type, b.name_ar, b.name_en,
          b.city_ar, b.city_en, b.governorate, b.address_ar, b.address_en,
          JSON.stringify(b.sectors), b.hours, b.mobile, b.landline,
          Number.isFinite(b.lat) ? b.lat : null, Number.isFinite(b.lng) ? b.lng : null,
          Number.isFinite(b.lat) && Number.isFinite(b.lng) ? `https://maps.google.com/?q=${b.lat},${b.lng}` : null,
          b.sort_order,
        ]
      );
      inserted++;
    }
    await logAudit(req, { action: "import", entityType: "branch", details: { inserted, skippedDuplicates: report.duplicateRows.length, errors: report.errorRows.length } });
    res.json({ dryRun: false, inserted, ...report });
  } catch (err) {
    console.error("importBranches error:", err.message);
    res.status(500).json({ error: "فشل استيراد الفروع" });
  }
};

// ── 2. CERTIFICATES ─────────────────────────────────────────
exports.getCertificates = async (req, res) => {
  try {
    const isAdmin = Boolean(req.adminScope);
    const { category } = req.query;
    const where = isAdmin ? [] : ["is_published = 1"];
    const params = [];
    if (category) { where.push("category = ?"); params.push(category); }
    const [rows] = await db.query(`SELECT * FROM certificates ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY sort_order ASC, created_at DESC`, params);
    res.json(rows.map((r) => ({ ...r, is_published: Boolean(r.is_published) })));
  } catch (err) {
    res.json(seed.SEED_CERTIFICATES.map((c, i) => ({ ...c, id: `seed-${i}`, is_published: true })));
  }
};

exports.createCertificate = async (req, res) => {
  try {
    const c = req.body || {};
    if (!c.title_ar) return res.status(400).json({ error: "عنوان الشهادة مطلوب." });
    const id = crypto.randomUUID();
    await db.query(
      `INSERT INTO certificates (id, code, title_ar, title_en, category, issuer, description_ar, pdf_url, thumbnail_url, issued_at, expires_at, is_published, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, c.code || null, c.title_ar.trim(), c.title_en || null,
        ["iso", "food_safety", "env_gov"].includes(c.category) ? c.category : "iso",
        c.issuer || null, c.description_ar || null, c.pdf_url || null, c.thumbnail_url || null,
        c.issued_at || null, c.expires_at || null,
        c.is_published === false || c.is_published === 0 ? 0 : 1,
        Number(c.sort_order) || 0,
      ]
    );
    await logAudit(req, { action: "create", entityType: "certificate", entityId: id, details: { title_ar: c.title_ar } });
    res.status(201).json({ success: true, id });
  } catch (err) {
    res.status(500).json({ error: "فشل إضافة الشهادة" });
  }
};

exports.updateCertificate = async (req, res) => {
  try {
    const { id } = req.params;
    const c = req.body || {};
    await db.query(
      `UPDATE certificates SET code=?, title_ar=?, title_en=?, category=?, issuer=?, description_ar=?, pdf_url=?, thumbnail_url=?, issued_at=?, expires_at=?, is_published=?, sort_order=? WHERE id=?`,
      [
        c.code || null, String(c.title_ar || "").trim(), c.title_en || null,
        ["iso", "food_safety", "env_gov"].includes(c.category) ? c.category : "iso",
        c.issuer || null, c.description_ar || null, c.pdf_url || null, c.thumbnail_url || null,
        c.issued_at || null, c.expires_at || null,
        c.is_published === false || c.is_published === 0 ? 0 : 1,
        Number(c.sort_order) || 0, id,
      ]
    );
    await logAudit(req, { action: "update", entityType: "certificate", entityId: id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "فشل تعديل الشهادة" });
  }
};

exports.deleteCertificate = async (req, res) => {
  try {
    await db.query("DELETE FROM certificates WHERE id = ?", [req.params.id]);
    await logAudit(req, { action: "delete", entityType: "certificate", entityId: req.params.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "فشل حذف الشهادة" });
  }
};

// ── 3. CATALOGUES ───────────────────────────────────────────
exports.getCatalogues = async (req, res) => {
  try {
    const isAdmin = Boolean(req.adminScope);
    const [rows] = await db.query(`SELECT * FROM catalogues ${isAdmin ? "" : "WHERE is_published = 1"} ORDER BY sort_order ASC, created_at DESC`);
    res.json(rows.map((r) => ({ ...r, is_published: Boolean(r.is_published) })));
  } catch {
    res.json(seed.SEED_CATALOGUES.map((c, i) => ({ ...c, id: `seed-${i}`, downloads: 0, is_published: true })));
  }
};

exports.trackCatalogueDownload = async (req, res) => {
  try {
    await db.query("UPDATE catalogues SET downloads = downloads + 1 WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  } catch {
    res.json({ success: false });
  }
};

exports.createCatalogue = async (req, res) => {
  try {
    const c = req.body || {};
    if (!c.title_ar || !c.pdf_url) return res.status(400).json({ error: "العنوان ورابط PDF مطلوبان." });
    const id = crypto.randomUUID();
    await db.query(
      `INSERT INTO catalogues (id, title_ar, title_en, sector, description_ar, pdf_url, cover_url, is_published, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, c.title_ar.trim(), c.title_en || null, c.sector || "packaging", c.description_ar || null, c.pdf_url.trim(), c.cover_url || null, c.is_published === false || c.is_published === 0 ? 0 : 1, Number(c.sort_order) || 0]
    );
    await logAudit(req, { action: "create", entityType: "catalogue", entityId: id, details: { title_ar: c.title_ar } });
    res.status(201).json({ success: true, id });
  } catch {
    res.status(500).json({ error: "فشل إضافة الكتالوج" });
  }
};

exports.updateCatalogue = async (req, res) => {
  try {
    const { id } = req.params;
    const c = req.body || {};
    await db.query(
      `UPDATE catalogues SET title_ar=?, title_en=?, sector=?, description_ar=?, pdf_url=?, cover_url=?, is_published=?, sort_order=? WHERE id=?`,
      [String(c.title_ar || "").trim(), c.title_en || null, c.sector || "packaging", c.description_ar || null, c.pdf_url || "", c.cover_url || null, c.is_published === false || c.is_published === 0 ? 0 : 1, Number(c.sort_order) || 0, id]
    );
    await logAudit(req, { action: "update", entityType: "catalogue", entityId: id });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "فشل تعديل الكتالوج" });
  }
};

exports.deleteCatalogue = async (req, res) => {
  try {
    await db.query("DELETE FROM catalogues WHERE id = ?", [req.params.id]);
    await logAudit(req, { action: "delete", entityType: "catalogue", entityId: req.params.id });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "فشل حذف الكتالوج" });
  }
};

// ── 4. CLIENTS ──────────────────────────────────────────────
exports.getClients = async (req, res) => {
  try {
    const isAdmin = Boolean(req.adminScope);
    const [rows] = await db.query(`SELECT * FROM clients ${isAdmin ? "" : "WHERE is_published = 1"} ORDER BY sort_order ASC, name ASC`);
    res.json(rows.map((r) => ({ ...r, is_published: Boolean(r.is_published) })));
  } catch {
    res.json(seed.SEED_CLIENTS.map((c, i) => ({ ...c, id: `seed-${i}`, logo_url: null, is_published: true })));
  }
};

exports.createClient = async (req, res) => {
  try {
    const c = req.body || {};
    if (!c.name) return res.status(400).json({ error: "اسم العميل مطلوب." });
    const id = crypto.randomUUID();
    await db.query(
      `INSERT INTO clients (id, name, logo_url, sector, website_url, is_published, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, c.name.trim(), c.logo_url || null, c.sector || "packaging", c.website_url || null, c.is_published === false || c.is_published === 0 ? 0 : 1, Number(c.sort_order) || 0]
    );
    await logAudit(req, { action: "create", entityType: "client", entityId: id, details: { name: c.name } });
    res.status(201).json({ success: true, id });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "العميل موجود بالفعل." });
    return handleDbError(res, err, "فشل إضافة العميل");
  }
};

exports.updateClient = async (req, res) => {
  try {
    const { id } = req.params;
    if (String(id).startsWith("seed-")) {
      return res.status(503).json({
        code: "NEEDS_MIGRATION",
        error: "هذه بيانات عرض مؤقتة لأن جدول العملاء لم يُنشأ بعد. اضغط «تهيئة قاعدة البيانات (Migration)» من تبويب «نظرة عامة وQA» أولاً ثم حاول مرة أخرى.",
      });
    }
    const c = req.body || {};
    await db.query(
      `UPDATE clients SET name=?, logo_url=?, sector=?, website_url=?, is_published=?, sort_order=? WHERE id=?`,
      [String(c.name || "").trim(), c.logo_url || null, c.sector || "packaging", c.website_url || null, c.is_published === false || c.is_published === 0 ? 0 : 1, Number(c.sort_order) || 0, id]
    );
    await logAudit(req, { action: "update", entityType: "client", entityId: id });
    res.json({ success: true });
  } catch (err) {
    return handleDbError(res, err, "فشل تعديل العميل");
  }
};

exports.deleteClient = async (req, res) => {
  try {
    await db.query("DELETE FROM clients WHERE id = ?", [req.params.id]);
    await logAudit(req, { action: "delete", entityType: "client", entityId: req.params.id });
    res.json({ success: true });
  } catch (err) {
    return handleDbError(res, err, "فشل حذف العميل");
  }
};

// ── 5. NEWS ─────────────────────────────────────────────────
exports.getNews = async (req, res) => {
  try {
    const isAdmin = Boolean(req.adminScope);
    const [rows] = await db.query(`SELECT * FROM news ${isAdmin ? "" : "WHERE is_published = 1"} ORDER BY published_at DESC, created_at DESC`);
    res.json(rows.map((r) => ({ ...r, is_published: Boolean(r.is_published) })));
  } catch {
    res.json(seed.SEED_NEWS.map((n, i) => ({ ...n, id: `seed-${i}`, is_published: true })));
  }
};

exports.getNewsBySlug = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM news WHERE slug = ? AND is_published = 1 LIMIT 1", [req.params.slug]);
    if (!rows.length) return res.status(404).json({ error: "الخبر غير موجود" });
    res.json({ ...rows[0], is_published: Boolean(rows[0].is_published) });
  } catch {
    const found = seed.SEED_NEWS.find((n) => n.slug === req.params.slug);
    if (!found) return res.status(404).json({ error: "الخبر غير موجود" });
    res.json({ ...found, id: found.slug, is_published: true });
  }
};

exports.createNews = async (req, res) => {
  try {
    const n = req.body || {};
    if (!n.title_ar || !n.slug) return res.status(400).json({ error: "العنوان والـ slug مطلوبان." });
    const id = crypto.randomUUID();
    const safeSlug = String(n.slug).trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
    await db.query(
      `INSERT INTO news (id, slug, category, title_ar, title_en, excerpt_ar, body_ar, body_en, cover_url, published_at, is_published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, safeSlug, n.category || "إنجاز", n.title_ar.trim(), n.title_en || null, n.excerpt_ar || null, n.body_ar || null, n.body_en || null, n.cover_url || null, n.published_at || new Date().toISOString().slice(0, 10), n.is_published === false || n.is_published === 0 ? 0 : 1]
    );
    await logAudit(req, { action: "create", entityType: "news", entityId: id, details: { slug: safeSlug } });
    res.status(201).json({ success: true, id, slug: safeSlug });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "هذا الـ slug مستخدم بالفعل." });
    res.status(500).json({ error: "فشل إضافة الخبر" });
  }
};

exports.updateNews = async (req, res) => {
  try {
    const { id } = req.params;
    const n = req.body || {};
    const safeSlug = String(n.slug || "").trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
    await db.query(
      `UPDATE news SET slug=?, category=?, title_ar=?, title_en=?, excerpt_ar=?, body_ar=?, body_en=?, cover_url=?, published_at=?, is_published=? WHERE id=?`,
      [safeSlug, n.category || "إنجاز", String(n.title_ar || "").trim(), n.title_en || null, n.excerpt_ar || null, n.body_ar || null, n.body_en || null, n.cover_url || null, n.published_at || null, n.is_published === false || n.is_published === 0 ? 0 : 1, id]
    );
    await logAudit(req, { action: "update", entityType: "news", entityId: id });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "فشل تعديل الخبر" });
  }
};

exports.deleteNews = async (req, res) => {
  try {
    await db.query("DELETE FROM news WHERE id = ?", [req.params.id]);
    await logAudit(req, { action: "delete", entityType: "news", entityId: req.params.id });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "فشل حذف الخبر" });
  }
};

// ── 6. POLICIES ─────────────────────────────────────────────
exports.getPolicies = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM policies WHERE policy_key <> 'cookies' ORDER BY policy_key ASC");
    res.json(rows.length ? rows : seed.SEED_POLICIES);
  } catch {
    res.json(seed.SEED_POLICIES);
  }
};

exports.getPolicy = async (req, res) => {
  try {
    if (req.params.key === "cookies") return res.status(404).json({ error: "السياسة غير موجودة" });
    const [rows] = await db.query("SELECT * FROM policies WHERE policy_key = ? LIMIT 1", [req.params.key]);
    if (rows.length) return res.json(rows[0]);
    const fallback = seed.SEED_POLICIES.find((p) => p.policy_key === req.params.key);
    if (!fallback) return res.status(404).json({ error: "السياسة غير موجودة" });
    res.json(fallback);
  } catch {
    const fallback = seed.SEED_POLICIES.find((p) => p.policy_key === req.params.key);
    if (!fallback) return res.status(404).json({ error: "السياسة غير موجودة" });
    res.json(fallback);
  }
};

exports.updatePolicy = async (req, res) => {
  try {
    const key = req.params.key;
    if (!["privacy", "terms", "refund"].includes(key)) {
      return res.status(400).json({ error: "مفتاح السياسة غير صالح." });
    }
    const { title_ar, title_en, body_ar, body_en } = req.body || {};
    await db.query(
      `INSERT INTO policies (policy_key, title_ar, title_en, body_ar, body_en) VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title_ar=VALUES(title_ar), title_en=VALUES(title_en), body_ar=VALUES(body_ar), body_en=VALUES(body_en)`,
      [key, title_ar || key, title_en || null, body_ar || "", body_en || ""]
    );
    await logAudit(req, { action: "update", entityType: "policy", entityId: key });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "فشل حفظ السياسة" });
  }
};

// ── 7. MANUFACTURING CONTENT ────────────────────────────────
exports.getManufacturing = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT content_json, updated_at FROM manufacturing_content WHERE id = 1 LIMIT 1");
    if (rows.length && rows[0].content_json) {
      return res.json({ ...parseJson(rows[0].content_json, seed.SEED_MANUFACTURING), updated_at: rows[0].updated_at });
    }
    res.json(seed.SEED_MANUFACTURING);
  } catch {
    res.json(seed.SEED_MANUFACTURING);
  }
};

exports.updateManufacturing = async (req, res) => {
  try {
    const payload = req.body || {};
    await db.query(
      `INSERT INTO manufacturing_content (id, content_json) VALUES (1, ?)
       ON DUPLICATE KEY UPDATE content_json = VALUES(content_json)`,
      [JSON.stringify(payload)]
    );
    await logAudit(req, { action: "update", entityType: "manufacturing", entityId: "1" });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "فشل حفظ بيانات التصنيع" });
  }
};

// ── 8. ADMIN OVERVIEW + LIVE DATA QA WIDGET ─────────────────
exports.getAdminOverview = async (req, res) => {
  const safeCount = async (sql) => {
    try {
      const [[row]] = await db.query(sql);
      return Number(row?.c || 0);
    } catch {
      return 0;
    }
  };

  const [
    publishedProducts,
    draftProducts,
    missingSizeProducts,
    missingCartonProducts,
    aiImageProducts,
    branchesTotal,
    factoriesTotal,
    branchesMissingCoords,
    certificatesTotal,
    cataloguesTotal,
    clientsTotal,
    newsTotal,
    newQuotes,
    totalQuotes,
  ] = await Promise.all([
    safeCount("SELECT COUNT(*) AS c FROM products WHERE COALESCE(is_published,1)=1"),
    safeCount("SELECT COUNT(*) AS c FROM products WHERE COALESCE(is_published,1)=0"),
    safeCount("SELECT COUNT(*) AS c FROM products WHERE size IS NULL OR TRIM(size)='' OR TRIM(size)='-'"),
    safeCount("SELECT COUNT(*) AS c FROM products WHERE pack_carton IS NULL"),
    safeCount("SELECT COUNT(DISTINCT product_id) AS c FROM product_images WHERE LOWER(url) LIKE '%gemini%' OR LOWER(url) LIKE '%generated%'"),
    safeCount("SELECT COUNT(*) AS c FROM branches WHERE type='branch'"),
    safeCount("SELECT COUNT(*) AS c FROM branches WHERE type='factory'"),
    safeCount("SELECT COUNT(*) AS c FROM branches WHERE lat IS NULL OR lng IS NULL"),
    safeCount("SELECT COUNT(*) AS c FROM certificates"),
    safeCount("SELECT COUNT(*) AS c FROM catalogues"),
    safeCount("SELECT COUNT(*) AS c FROM clients"),
    safeCount("SELECT COUNT(*) AS c FROM news"),
    safeCount("SELECT COUNT(*) AS c FROM quote_requests WHERE status='new'"),
    safeCount("SELECT COUNT(*) AS c FROM quote_requests"),
  ]);

  let recentAudit = [];
  try {
    const [logs] = await db.query("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 12");
    recentAudit = logs;
  } catch {}

  res.json({
    kpis: {
      publishedProducts,
      draftProducts,
      branchesTotal,
      factoriesTotal,
      certificatesTotal,
      cataloguesTotal,
      clientsTotal,
      newsTotal,
      newQuotes,
      totalQuotes,
    },
    qaAlerts: {
      missingSizeProducts,
      draftProducts,
      missingCartonProducts,
      branchesMissingCoords,
      aiImageProducts,
    },
    recentAudit,
  });
};

// ── 9. AUDIT LOGS & RBAC USERS (super_admin only) ───────────
exports.getAuditLogs = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 150");
    res.json(rows);
  } catch {
    res.json([]);
  }
};

exports.getAdminUsers = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT id, username, full_name, role, is_active, created_at FROM admin_users ORDER BY created_at DESC");
    res.json(rows.map((r) => ({ ...r, is_active: Boolean(r.is_active) })));
  } catch {
    res.json([]);
  }
};

exports.createAdminUser = async (req, res) => {
  try {
    const { username, password, full_name, role } = req.body || {};
    if (!username || !password || String(password).length < 8) {
      return res.status(400).json({ error: "اسم المستخدم وكلمة مرور (8 أحرف على الأقل) مطلوبان." });
    }
    if (!["super_admin", "editor", "sales"].includes(role)) {
      return res.status(400).json({ error: "دور المستخدم غير صالح." });
    }
    const id = crypto.randomUUID();
    const hash = await bcrypt.hash(String(password), 10);
    await db.query(
      "INSERT INTO admin_users (id, username, password_hash, full_name, role, is_active) VALUES (?, ?, ?, ?, ?, 1)",
      [id, String(username).trim().toLowerCase(), hash, String(full_name || username).trim(), role]
    );
    await logAudit(req, { action: "create", entityType: "admin_user", entityId: id, details: { username, role } });
    res.status(201).json({ success: true, id });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "اسم المستخدم مستخدم بالفعل." });
    res.status(500).json({ error: "فشل إنشاء المستخدم" });
  }
};

exports.deleteAdminUser = async (req, res) => {
  try {
    await db.query("DELETE FROM admin_users WHERE id = ?", [req.params.id]);
    await logAudit(req, { action: "delete", entityType: "admin_user", entityId: req.params.id });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "فشل حذف المستخدم" });
  }
};

// ── 10. FULL JSON BACKUP EXPORT (super_admin only) ──────────
exports.exportBackup = async (req, res) => {
  const safeQuery = async (sql) => {
    try { const [rows] = await db.query(sql); return rows; } catch { return []; }
  };
  const backup = {
    exportedAt: new Date().toISOString(),
    products: await safeQuery("SELECT * FROM products"),
    branches: await safeQuery("SELECT * FROM branches"),
    certificates: await safeQuery("SELECT * FROM certificates"),
    catalogues: await safeQuery("SELECT * FROM catalogues"),
    clients: await safeQuery("SELECT * FROM clients"),
    news: await safeQuery("SELECT * FROM news"),
    policies: await safeQuery("SELECT * FROM policies"),
    site_settings: await safeQuery("SELECT * FROM site_settings"),
    manufacturing_content: await safeQuery("SELECT * FROM manufacturing_content"),
    quote_requests: await safeQuery("SELECT * FROM quote_requests"),
  };
  await logAudit(req, { action: "export_backup", entityType: "system" });
  res.setHeader("Content-Disposition", `attachment; filename="hakim-backup-${new Date().toISOString().slice(0, 10)}.json"`);
  res.json(backup);
};
