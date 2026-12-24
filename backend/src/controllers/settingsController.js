// backend/src/controllers/settingsController.js
const db = require("../config/db");

const DEFAULT_SETTINGS = {
  brand_name_ar: "مجموعة حكيم الصناعية",
  brand_name_en: "Hakim Group",
  hq_address_ar: "65 شارع مصطفى النحاس - الحي الثامن - مدينة نصر - القاهرة - 11765 - مصر",
  hq_address_en: "65 Mostafa El-Nahas St., 8th District, Nasr City, Cairo 11765, Egypt",
  factory_address_ar: "المنطقة الصناعية، العاشر من رمضان، الشرقية، مصر",
  factory_address_en: "Industrial Zone, 10th of Ramadan City, Sharqia, Egypt",
  hotline_mobile: "+201144505900",
  whatsapp_number: "201144505900",
  email: "info@hakimplast.net",
  working_hours_ar: "السبت – الخميس: 9:00 صباحاً – 5:00 مساءً",
  working_hours_en: "Saturday – Thursday: 9:00 AM – 5:00 PM",
  socials: {
    facebook: "https://www.facebook.com/share/1BywyvTx9T/?mibextid=wwXIfr",
    instagram: "https://www.instagram.com/hakimgroupofficial",
    linkedin: "https://www.linkedin.com/company/hakim-misr-paco",
  },
  kpis: {
    years: 50,
    clients: 4000,
    branches: 31,
    factories: 4,
    export_markets: 25,
    area_sqm: 255000,
  },
  ai_enabled: true,
};

function safeParseJson(val, fallback) {
  if (!val) return fallback;
  if (typeof val === "object") return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

function formatSettingsRow(row) {
  if (!row) return { ...DEFAULT_SETTINGS };
  return {
    brand_name_ar: row.brand_name_ar || DEFAULT_SETTINGS.brand_name_ar,
    brand_name_en: row.brand_name_en || DEFAULT_SETTINGS.brand_name_en,
    hq_address_ar: row.hq_address_ar || DEFAULT_SETTINGS.hq_address_ar,
    hq_address_en: row.hq_address_en || DEFAULT_SETTINGS.hq_address_en,
    factory_address_ar: row.factory_address_ar || DEFAULT_SETTINGS.factory_address_ar,
    factory_address_en: row.factory_address_en || DEFAULT_SETTINGS.factory_address_en,
    hotline_mobile: row.hotline_mobile || DEFAULT_SETTINGS.hotline_mobile,
    whatsapp_number: row.whatsapp_number || DEFAULT_SETTINGS.whatsapp_number,
    email: row.email || DEFAULT_SETTINGS.email,
    working_hours_ar: row.working_hours_ar || DEFAULT_SETTINGS.working_hours_ar,
    working_hours_en: row.working_hours_en || DEFAULT_SETTINGS.working_hours_en,
    socials: { ...DEFAULT_SETTINGS.socials, ...safeParseJson(row.socials_json, {}) },
    kpis: { ...DEFAULT_SETTINGS.kpis, ...safeParseJson(row.kpis_json, {}) },
    ai_enabled: row.ai_enabled === undefined || row.ai_enabled === null ? DEFAULT_SETTINGS.ai_enabled : Boolean(row.ai_enabled),
    updated_at: row.updated_at || null,
  };
}

exports.DEFAULT_SETTINGS = DEFAULT_SETTINGS;

exports.getSettings = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM site_settings WHERE id = 1 LIMIT 1");
    res.json(formatSettingsRow(rows?.[0]));
  } catch (err) {
    // Graceful fallback if table hasn't been migrated yet
    console.warn("site_settings read fallback:", err.message);
    res.json({ ...DEFAULT_SETTINGS, _fallback: true });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const body = req.body || {};

    // Basic phone/whatsapp sanitization
    const hotline = typeof body.hotline_mobile === "string"
      ? body.hotline_mobile.trim()
      : DEFAULT_SETTINGS.hotline_mobile;
    const whatsapp = typeof body.whatsapp_number === "string"
      ? body.whatsapp_number.replace(/[^\d]/g, "")
      : DEFAULT_SETTINGS.whatsapp_number;
    const email = typeof body.email === "string" ? body.email.trim() : DEFAULT_SETTINGS.email;

    if (whatsapp && !/^201[0125]\d{8}$/.test(whatsapp)) {
      return res.status(400).json({ error: "رقم الواتساب يجب أن يكون بصيغة 201XXXXXXXXX بدون صفر مزدوج." });
    }
    if (hotline && !/^\+201[0125]\d{8}$/.test(hotline)) {
      return res.status(400).json({ error: "رقم الهاتف الموحد يجب أن يكون بصيغة +201XXXXXXXXX." });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "صيغة البريد الإلكتروني غير صحيحة." });
    }

    const socials = safeParseJson(body.socials, DEFAULT_SETTINGS.socials);
    const kpis = safeParseJson(body.kpis, DEFAULT_SETTINGS.kpis);
    const aiEnabled = body.ai_enabled === undefined ? 1 : (body.ai_enabled ? 1 : 0);

    await db.query(
      `INSERT INTO site_settings (
        id, brand_name_ar, brand_name_en, hq_address_ar, hq_address_en,
        factory_address_ar, factory_address_en, hotline_mobile, whatsapp_number,
        email, working_hours_ar, working_hours_en, socials_json, kpis_json, ai_enabled
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        brand_name_ar = VALUES(brand_name_ar),
        brand_name_en = VALUES(brand_name_en),
        hq_address_ar = VALUES(hq_address_ar),
        hq_address_en = VALUES(hq_address_en),
        factory_address_ar = VALUES(factory_address_ar),
        factory_address_en = VALUES(factory_address_en),
        hotline_mobile = VALUES(hotline_mobile),
        whatsapp_number = VALUES(whatsapp_number),
        email = VALUES(email),
        working_hours_ar = VALUES(working_hours_ar),
        working_hours_en = VALUES(working_hours_en),
        socials_json = VALUES(socials_json),
        kpis_json = VALUES(kpis_json),
        ai_enabled = VALUES(ai_enabled)`,
      [
        body.brand_name_ar || DEFAULT_SETTINGS.brand_name_ar,
        body.brand_name_en || DEFAULT_SETTINGS.brand_name_en,
        body.hq_address_ar || DEFAULT_SETTINGS.hq_address_ar,
        body.hq_address_en || DEFAULT_SETTINGS.hq_address_en,
        body.factory_address_ar || DEFAULT_SETTINGS.factory_address_ar,
        body.factory_address_en || DEFAULT_SETTINGS.factory_address_en,
        hotline,
        whatsapp,
        email,
        body.working_hours_ar || DEFAULT_SETTINGS.working_hours_ar,
        body.working_hours_en || DEFAULT_SETTINGS.working_hours_en,
        JSON.stringify(socials),
        JSON.stringify(kpis),
        aiEnabled,
      ]
    );

    const [rows] = await db.query("SELECT * FROM site_settings WHERE id = 1 LIMIT 1");
    res.json({ success: true, settings: formatSettingsRow(rows?.[0]) });
  } catch (err) {
    console.error("updateSettings error:", err);
    res.status(500).json({ error: "فشل حفظ إعدادات الموقع" });
  }
};
