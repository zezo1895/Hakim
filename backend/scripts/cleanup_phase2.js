// backend/scripts/cleanup_phase2.js
// Safe Phase 2 data cleanup script (T-09 & T-14):
//   - Dry-run by default! Pass --apply to persist changes.
//   - Fixes Arabic spelling (عادى→عادي, عاده→عادة, علبه→علبة, سلطانيه→سلطانية, etc.)
//   - Fixes 10.4919 product type -> حلة
//   - Cleans trailing spaces & stray "-" sizes (e.g. 10.4912, 10.1402)
//   - Backfills temp_range from material_name (PP/PET/PS) without mixing material & temperature
//   - Reports Gemini/generated images that need real photos replaced manually

const crypto = require("crypto");
require("dotenv").config();
const db = require("../src/config/db");

const APPLY = process.argv.includes("--apply");

function cleanArabicSpelling(str) {
  if (!str || typeof str !== "string") return str;
  return str
    .replace(/عادى/g, "عادي")
    .replace(/عاده/g, "عادة")
    .replace(/علبه/g, "علبة")
    .replace(/سلطانيه/g, "سلطانية")
    .replace(/مسدسه/g, "مسدسة")
    .replace(/صغيره/g, "صغيرة")
    .replace(/كبيره/g, "كبيرة")
    .replace(/مستديره/g, "مستديرة")
    .replace(/\s+/g, " ")
    .trim();
}

function deriveTempRange(materialName, temp) {
  const mat = String(materialName || "").toUpperCase();
  if (mat === "PP") return "من -20°C إلى 120°C (ساخن وبارد)";
  if (mat === "PET") return "من -40°C إلى 70°C (بارد)";
  if (mat === "PS") return "من -10°C إلى 85°C";
  if (mat === "K-RESIN" || mat === "KRESIN") return "من -10°C إلى 65°C (بارد)";
  if (temp === "hot") return "مناسب للاستخدام الساخن";
  if (temp === "cold") return "مناسب للاستخدام البارد";
  return "ساخن وبارد";
}

async function run() {
  console.log(`=== Phase 2 Cleanup Script (${APPLY ? "APPLY MODE" : "DRY RUN"}) ===`);

  const [products] = await db.query(`
    SELECT p.id, p.name, p.code, p.size, p.temp, p.temp_range, p.type_id,
           pt.name AS type_name, m.name AS material_name, mc.name AS material_category
    FROM products p
    LEFT JOIN product_types pt ON pt.id = p.type_id
    LEFT JOIN materials m ON m.id = p.material_id
    LEFT JOIN material_categories mc ON mc.id = m.category_id
  `);

  let spellingChanges = 0;
  let sizeFixes = 0;
  let tempRangeFixes = 0;
  let typeFixes = 0;

  // Ensure product type 'حلة' exists for 10.4919
  let potTypeId = null;
  const [potRows] = await db.query("SELECT id FROM product_types WHERE name = 'حلة' LIMIT 1");
  if (potRows.length > 0) {
    potTypeId = potRows[0].id;
  } else if (APPLY) {
    potTypeId = crypto.randomUUID();
    await db.query("INSERT INTO product_types (id, name) VALUES (?, 'حلة')", [potTypeId]);
    console.log("Created product_type: حلة");
  }

  for (const p of products) {
    const newName = cleanArabicSpelling(p.name);
    const cleanedSize = p.size ? String(p.size).replace(/\s+/g, " ").trim() : null;
    const newSize = cleanedSize === "-" || cleanedSize === "" ? null : cleanedSize;
    const isAlum = p.material_category === "ألومنيوم";
    const newTempRange = !isAlum && !p.temp_range ? deriveTempRange(p.material_name, p.temp) : p.temp_range;

    if (newName !== p.name) {
      spellingChanges++;
      console.log(`[SPELLING] ${p.code || p.id}: "${p.name}" -> "${newName}"`);
      if (APPLY) {
        await db.query("UPDATE products SET name = ? WHERE id = ?", [newName, p.id]);
      }
    }

    if (newSize !== p.size) {
      sizeFixes++;
      console.log(`[SIZE] ${p.code || p.id}: "${p.size}" -> ${newSize === null ? "NULL" : `"${newSize}"`}`);
      if (APPLY) {
        await db.query("UPDATE products SET size = ? WHERE id = ?", [newSize, p.id]);
      }
    }

    if (p.code === "10.4919" && p.type_name !== "حلة") {
      typeFixes++;
      console.log(`[TYPE] 10.4919: "${p.type_name}" -> "حلة"`);
      if (APPLY && potTypeId) {
        await db.query("UPDATE products SET type_id = ? WHERE id = ?", [potTypeId, p.id]);
      }
    }

    if (newTempRange && newTempRange !== p.temp_range) {
      tempRangeFixes++;
      if (APPLY) {
        await db.query("UPDATE products SET temp_range = ? WHERE id = ?", [newTempRange, p.id]);
      }
    }
  }

  // Flag AI-generated/Gemini images for manual photo replacement
  const [aiImgs] = await db.query(`
    SELECT p.code, p.name, pi.url
    FROM product_images pi
    JOIN products p ON p.id = pi.product_id
    WHERE LOWER(pi.url) LIKE '%gemini%' OR LOWER(pi.url) LIKE '%generated%'
  `);
  console.log(`\nFlagged ${aiImgs.length} AI-generated image(s) needing real photos:`);
  for (const img of aiImgs) {
    console.log(`  - ${img.code} | ${img.name} | ${img.url}`);
  }

  console.log(`\nSummary: spelling=${spellingChanges}, size=${sizeFixes}, type=${typeFixes}, temp_range=${tempRangeFixes}`);
  if (!APPLY) {
    console.log("Run with --apply to commit these updates to MySQL.");
  }
  process.exit(0);
}

run().catch((err) => {
  console.error("Cleanup error:", err);
  process.exit(1);
});
