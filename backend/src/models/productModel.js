const db = require("../config/db");
const crypto = require("crypto");

// TiDB & strict MySQL (ONLY_FULL_GROUP_BY) compatible base query:
// Images & related groups are attached in batched queries below so we avoid
// GROUP BY p.id and GROUP_CONCAT(DISTINCT ... ORDER BY ...) incompatibilities.
const BASE_SELECT = `
  SELECT
    p.*,
    pt.name  AS type_name,
    m.name   AS material_name,
    mc.name  AS material_category,
    pg.name  AS group_name
  FROM products p
  LEFT JOIN product_types       pt ON pt.id = p.type_id
  LEFT JOIN materials           m  ON m.id  = p.material_id
  LEFT JOIN material_categories mc ON mc.id = m.category_id
  LEFT JOIN product_groups      pg ON pg.id = p.group_id
`;

async function attachImagesAndGroups(rows) {
  if (!rows || rows.length === 0) return [];
  const ids = rows.map((r) => r.id);

  const [[images], [relGroups]] = await Promise.all([
    db.query(
      "SELECT id, product_id, url, public_id, sort_order FROM product_images WHERE product_id IN (?) ORDER BY sort_order ASC",
      [ids]
    ),
    db.query(
      "SELECT product_id, group_id FROM product_related_groups WHERE product_id IN (?)",
      [ids]
    ),
  ]);

  const imgMap = new Map();
  for (const img of images) {
    let arr = imgMap.get(img.product_id);
    if (!arr) {
      arr = [];
      imgMap.set(img.product_id, arr);
    }
    arr.push({ id: img.id, url: img.url, public_id: img.public_id });
  }

  const grpMap = new Map();
  for (const g of relGroups) {
    let arr = grpMap.get(g.product_id);
    if (!arr) {
      arr = [];
      grpMap.set(g.product_id, arr);
    }
    arr.push(g.group_id);
  }

  return rows.map((r) => ({
    ...r,
    images: imgMap.get(r.id) || [],
    related_groups: grpMap.get(r.id) || [],
  }));
}

// ── Reads ──────────────────────────────────────────────────
exports.getAll = async (filters = {}) => {
  const buildQuery = (usePublishedCol) => {
    const whereConditions = [];
    const params = [];

    if (!filters.includeUnpublished) {
      if (usePublishedCol) {
        whereConditions.push("COALESCE(p.is_published, 1) = 1");
      } else {
        whereConditions.push("LOWER(TRIM(COALESCE(p.code, ''))) NOT IN ('ddd','666') AND LOWER(TRIM(COALESCE(p.name, ''))) NOT IN ('ddd','666')");
      }
    }

    if (filters.category === "ألومنيوم") {
      whereConditions.push("(mc.name = 'ألومنيوم' OR p.model_url IS NOT NULL OR pt.name = 'قطاع ألومنيوم' OR pt.id = 'al-type-01')");
    } else if (filters.category) {
      whereConditions.push("mc.name = ?");
      params.push(filters.category);
    }
    if (filters.type) {
      whereConditions.push("pt.name = ?");
      params.push(filters.type);
    }
    if (filters.material) {
      whereConditions.push("m.name = ?");
      params.push(filters.material);
    }

    const whereClause = whereConditions.length ? `WHERE ${whereConditions.join(" AND ")}` : "";
    return { sql: `${BASE_SELECT} ${whereClause} ORDER BY p.sort_order ASC, p.created_at DESC`, params };
  };

  let rows;
  try {
    const q = buildQuery(true);
    [rows] = await db.query(q.sql, q.params);
  } catch (err) {
    if (err.code === "ER_BAD_FIELD_ERROR" || /is_published/i.test(err.message || "")) {
      const q = buildQuery(false);
      [rows] = await db.query(q.sql, q.params);
    } else {
      throw err;
    }
  }
  return attachImagesAndGroups(rows);
};

// ── جلب كل الأغطية لكل المنتجات مرة واحدة ──
exports.getAllLidsMap = async () => {
  // الأغطية العادية (منتجات من نوع غطاء)
  const [regularLids] = await db.query(`
    SELECT pl.product_id,
           p.id, p.name, p.name_en, p.code, p.size, p.size_en,
           m.name AS material_name, mc.name AS material_category
    FROM product_lids pl
    JOIN products p ON pl.lid_id = p.id
    LEFT JOIN materials m ON m.id = p.material_id
    LEFT JOIN material_categories mc ON mc.id = m.category_id
  `);

  // جلب صور الأغطية مرتبة بدون GROUP_CONCAT
  const lidIds = [...new Set(regularLids.map((l) => l.id))];
  const lidImgMap = new Map();
  if (lidIds.length > 0) {
    const [lidImgs] = await db.query(
      "SELECT id, product_id, url, public_id, sort_order FROM product_images WHERE product_id IN (?) ORDER BY sort_order ASC",
      [lidIds]
    );
    for (const img of lidImgs) {
      let arr = lidImgMap.get(img.product_id);
      if (!arr) {
        arr = [];
        lidImgMap.set(img.product_id, arr);
      }
      arr.push({ id: img.id, url: img.url, public_id: img.public_id });
    }
  }

  // الأغطية اليدوية
  const [manualLids] = await db.query(`
    SELECT pml.product_id,
           ml.id, ml.name
    FROM product_manual_lids pml
    JOIN manual_lids ml ON pml.manual_lid_id = ml.id
  `);

  // تجميع الأغطية per product
  const map = {};
  for (const l of regularLids) {
    if (!map[l.product_id]) map[l.product_id] = [];
    const imgs = lidImgMap.get(l.id) || [];
    map[l.product_id].push({
      id: l.id,
      name: l.name,
      code: l.code,
      size: l.size,
      material_name: l.material_name,
      material_category: l.material_category,
      thumbnail: imgs[0]?.url || null,
      images: imgs,
      isManual: false,
    });
  }
  for (const l of manualLids) {
    if (!map[l.product_id]) map[l.product_id] = [];
    map[l.product_id].push({
      id: `manual_${l.id}`,
      name: l.name,
      isManual: true,
      manual: true,
    });
  }
  return map;
};

exports.getById = async (idOrSlug, opts = {}) => {
  const decoded = decodeURIComponent(idOrSlug || "").trim();
  const withSpaces = decoded.replace(/-/g, " ");
  const withHyphens = decoded.replace(/\s+/g, "-");
  const publishClause = opts.includeUnpublished ? "" : "AND COALESCE(p.is_published, 1) = 1";
  let rows;
  try {
    [rows] = await db.query(
      `${BASE_SELECT} WHERE (p.id = ? OR p.code = ? OR p.code = ? OR p.code = ? OR p.name = ? OR p.name = ?) ${publishClause} LIMIT 1`,
      [decoded, decoded, withSpaces, withHyphens, decoded, withSpaces]
    );
  } catch (err) {
    if (err.code === "ER_BAD_FIELD_ERROR" || /is_published/i.test(err.message || "")) {
      [rows] = await db.query(
        `${BASE_SELECT} WHERE (p.id = ? OR p.code = ? OR p.code = ? OR p.code = ? OR p.name = ? OR p.name = ?) LIMIT 1`,
        [decoded, decoded, withSpaces, withHyphens, decoded, withSpaces]
      );
    } else {
      throw err;
    }
  }
  const [product] = await attachImagesAndGroups(rows);
  if (product) {
    const realId = product.id;
    // جلب الأغطية العادية (منتجات من نوع غطاء)
    const [lids] = await db.query(`
      SELECT p.id, MAX(p.name) AS name, MAX(p.name_en) AS name_en, MAX(p.code) AS code,
             MAX(p.size) AS size, MAX(p.size_en) AS size_en,
             MAX(m.name) AS material_name, MAX(mc.name) AS material_category,
             MIN(pi.url) AS thumbnail
      FROM product_lids pl
      JOIN products p ON pl.lid_id = p.id
      LEFT JOIN materials m ON m.id = p.material_id
      LEFT JOIN material_categories mc ON mc.id = m.category_id
      LEFT JOIN product_images pi ON pi.product_id = p.id
      WHERE pl.product_id = ?
      GROUP BY p.id
    `, [realId]);

    // جلب الأغطية اليدوية
    const [manualLids] = await db.query(`
      SELECT ml.id, ml.name
      FROM product_manual_lids pml
      JOIN manual_lids ml ON pml.manual_lid_id = ml.id
      WHERE pml.product_id = ?
    `, [realId]);

    // دمج الأغطية
    product.lids = [
      ...lids.map((l) => ({ ...l, isManual: false })),
      ...manualLids.map((l) => ({ ...l, id: `manual_${l.id}`, isManual: true, manual: true })),
    ];
  }
  return product || null;
};

exports.getLids = (id) => db.query(`
  SELECT p.id, MAX(p.name) AS name, MAX(p.code) AS code, MAX(p.size) AS size,
         MAX(m.name) AS material_name, MAX(mc.name) AS material_category,
         MIN(pi.url) AS thumbnail
  FROM product_lids pl
  JOIN products p ON pl.lid_id = p.id
  LEFT JOIN materials m ON m.id = p.material_id
  LEFT JOIN material_categories mc ON mc.id = m.category_id
  LEFT JOIN product_images pi ON pi.product_id = p.id
  WHERE pl.product_id = ?
  GROUP BY p.id
`, [id]);

exports.getSiblings = (groupIds, excludeId, opts = {}) => {
  if (!groupIds || !groupIds.length) return Promise.resolve([[]]);
  const ids = groupIds.map((id) => db.escape(id)).join(',');
  const extraClauses = [];
  const params = [excludeId];
  if (opts.material_category) {
    extraClauses.push("mc.name = ?");
    params.push(opts.material_category);
  }
  if (opts.type_name) {
    extraClauses.push("pt.name = ?");
    params.push(opts.type_name);
  }
  if (opts.material_name) {
    extraClauses.push("m.name = ?");
    params.push(opts.material_name);
  }
  const extraSql = extraClauses.length ? `AND ${extraClauses.join(" AND ")}` : "";
  const runSib = (withPub) =>
    db.query(`
    SELECT p.id, MAX(p.name) AS name, MAX(p.name_en) AS name_en, MAX(p.code) AS code,
           MAX(p.size) AS size, MAX(p.size_en) AS size_en,
           MAX(pt.name) AS type_name, MAX(m.name) AS material_name, MAX(mc.name) AS material_category,
           MIN(pi.url) AS thumbnail
    FROM products p
    LEFT JOIN product_types       pt ON pt.id = p.type_id
    LEFT JOIN materials           m  ON m.id  = p.material_id
    LEFT JOIN material_categories mc ON mc.id = m.category_id
    LEFT JOIN product_images      pi ON pi.product_id = p.id
    WHERE (p.group_id IN (${ids}) OR EXISTS (SELECT 1 FROM product_related_groups prg WHERE prg.product_id = p.id AND prg.group_id IN (${ids})))
    AND p.id != ?
    ${withPub ? "AND COALESCE(p.is_published, 1) = 1" : ""}
    ${extraSql}
    GROUP BY p.id
  `, params);
  return runSib(true).catch((err) => {
    if (err.code === "ER_BAD_FIELD_ERROR" || /is_published/i.test(err.message || "")) return runSib(false);
    throw err;
  });
};

// Reverse lookup (bi-directional): for a lid, find all compatible cups/containers that reference it
exports.getCompatibleContainers = (lidId) => {
  const runCompat = (withPub) =>
    db.query(`
  SELECT p.id, MAX(p.name) AS name, MAX(p.name_en) AS name_en, MAX(p.code) AS code,
         MAX(p.size) AS size, MAX(p.size_en) AS size_en,
         MAX(pt.name) AS type_name, MAX(m.name) AS material_name, MAX(mc.name) AS material_category,
         MIN(pi.url) AS thumbnail
  FROM product_lids pl
  JOIN products p ON pl.product_id = p.id
  LEFT JOIN product_types       pt ON pt.id = p.type_id
  LEFT JOIN materials           m  ON m.id  = p.material_id
  LEFT JOIN material_categories mc ON mc.id = m.category_id
  LEFT JOIN product_images      pi ON pi.product_id = p.id
  WHERE pl.lid_id = ?
    ${withPub ? "AND COALESCE(p.is_published, 1) = 1" : ""}
  GROUP BY p.id
`, [lidId]);
  return runCompat(true).catch((err) => {
    if (err.code === "ER_BAD_FIELD_ERROR" || /is_published/i.test(err.message || "")) return runCompat(false);
    throw err;
  });
};

exports.getRelatedByMaterial = (materialId, excludeId, excludeGroupIds = []) => {
  if (!materialId) return Promise.resolve([[]]);
  const validGroupIds = (excludeGroupIds || []).filter(Boolean);
  const groupClause = validGroupIds.length
    ? `AND (p.group_id IS NULL OR p.group_id NOT IN (${validGroupIds.map((id) => db.escape(id)).join(',')}))`
    : '';
  const runRel = (withPub) =>
    db.query(`
    SELECT p.id, MAX(p.name) AS name, MAX(p.name_en) AS name_en, MAX(p.code) AS code,
           MAX(p.size) AS size, MAX(p.size_en) AS size_en, MAX(p.temp) AS temp, MIN(pi.url) AS thumbnail
    FROM products p
    LEFT JOIN product_images pi ON pi.product_id = p.id
    WHERE p.material_id = ? AND p.id != ? ${withPub ? "AND COALESCE(p.is_published, 1) = 1" : ""} ${groupClause}
    GROUP BY p.id
    LIMIT 3
  `, [materialId, excludeId]);
  return runRel(true).catch((err) => {
    if (err.code === "ER_BAD_FIELD_ERROR" || /is_published/i.test(err.message || "")) return runRel(false);
    throw err;
  });
};

// ── Search ──────────────────────────────────────────────────
exports.search = async (q, filters = {}) => {
  const runSearch = async (withPub) => {
    const whereConditions = ["(p.name LIKE ? OR p.code LIKE ?)"];
    const params = [`%${q}%`, `%${q}%`];

    if (!filters.includeUnpublished) {
      if (withPub) {
        whereConditions.push("COALESCE(p.is_published, 1) = 1");
      } else {
        whereConditions.push("LOWER(TRIM(COALESCE(p.code, ''))) NOT IN ('ddd','666') AND LOWER(TRIM(COALESCE(p.name, ''))) NOT IN ('ddd','666')");
      }
    }

    if (filters.category === "ألومنيوم") {
      whereConditions.push("(mc.name = 'ألومنيوم' OR p.model_url IS NOT NULL OR pt.name = 'قطاع ألومنيوم' OR pt.id = 'al-type-01')");
    } else if (filters.category) {
      whereConditions.push("mc.name = ?");
      params.push(filters.category);
    }

    const [rows] = await db.query(`
      SELECT p.id, MAX(p.name) AS name, MAX(p.code) AS code, MAX(p.size) AS size, MAX(p.model_url) AS model_url,
             MAX(pt.name) AS type_name, MAX(m.name) AS material_name,
             MAX(mc.name) AS material_category, MIN(pi.url) AS thumbnail
      FROM products p
      LEFT JOIN product_types       pt ON pt.id = p.type_id
      LEFT JOIN materials           m  ON m.id  = p.material_id
      LEFT JOIN material_categories mc ON mc.id = m.category_id
      LEFT JOIN product_images      pi ON pi.product_id = p.id
      WHERE ${whereConditions.join(" AND ")}
      GROUP BY p.id
      LIMIT 24
    `, params);
    return rows;
  };
  try {
    return await runSearch(true);
  } catch (err) {
    if (err.code === "ER_BAD_FIELD_ERROR" || /is_published/i.test(err.message || "")) return await runSearch(false);
    throw err;
  }
};

// ── Lid-only search (including manual lids) ────────────────
exports.searchLids = async (q) => {
  // البحث في المنتجات من نوع غطاء
  const [productLids] = await db.query(`
    SELECT p.id, MAX(p.name) AS name, MAX(p.code) AS code, MAX(p.size) AS size,
           MAX(m.name) AS material_name, MAX(mc.name) AS material_category,
           MIN(pi.url) AS thumbnail,
           'product' AS source
    FROM products p
    JOIN product_types pt ON pt.id = p.type_id AND pt.name = 'غطاء'
    LEFT JOIN materials m ON m.id = p.material_id
    LEFT JOIN material_categories mc ON mc.id = m.category_id
    LEFT JOIN product_images pi ON pi.product_id = p.id
    WHERE p.name LIKE ? OR p.code LIKE ?
    GROUP BY p.id
    LIMIT 15
  `, [`%${q}%`, `%${q}%`]);

  // البحث في الأغطية اليدوية
  const [manualLids] = await db.query(`
    SELECT id, name, NULL AS code, NULL AS size,
           NULL AS material_name, NULL AS material_category,
           NULL AS thumbnail,
           'manual' AS source
    FROM manual_lids
    WHERE name LIKE ?
    LIMIT 10
  `, [`%${q}%`]);

  return [...productLids, ...manualLids];
};

// ── Write ──────────────────────────────────────────────────
exports.create = async (d, conn = db) => {
  let insertOrder = null;

  if (d.group_id) {
    const [[row] = []] = await conn.query(
      "SELECT MAX(sort_order) AS maxInGroup FROM products WHERE group_id = ?",
      [d.group_id]
    );
    if (row && row.maxInGroup != null) {
      insertOrder = row.maxInGroup + 1;
    }
  }

  if (insertOrder == null) {
    const [[{ maxOrder } = { maxOrder: 0 }]] = await conn.query(
      "SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM products"
    );
    insertOrder = (maxOrder || 0) + 1;
  }

  const id = crypto.randomUUID();
  await conn.query(
    `INSERT INTO products (
      id, name, name_en, code, type_id, material_id, temp, temp_range, group_id, size, size_en,
      pack_carton, sell_unit, dimensions_mm, weight_g, printable, moq, colors,
      notes, notes_en, sort_order, model_url, model_file_id
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [id, d.name, d.name_en||null, d.code||null, d.type_id||null, d.material_id||null,
     d.temp || 'both', d.temp_range||null, d.group_id||null, d.size||null, d.size_en||null,
     d.pack_carton != null && d.pack_carton !== '' ? Number(d.pack_carton) : null,
     d.sell_unit||null, d.dimensions_mm||null,
     d.weight_g != null && d.weight_g !== '' ? Number(d.weight_g) : null,
     d.printable === undefined || d.printable === null || d.printable === '' ? null : (d.printable === true || d.printable === 1 || d.printable === '1' || d.printable === 'true' ? 1 : 0),
     d.moq != null && d.moq !== '' ? Number(d.moq) : null,
     d.colors||null,
     d.notes||null, d.notes_en||null, insertOrder,
     d.model_url||null, d.model_file_id||null]
  );

  if (d.related_groups) {
    let groups = [];
    try { groups = typeof d.related_groups === 'string' ? JSON.parse(d.related_groups) : d.related_groups; } catch(e) {}
    if (Array.isArray(groups) && groups.length > 0) {
      const values = groups.map(gid => [id, gid]);
      await conn.query(`INSERT IGNORE INTO product_related_groups (product_id, group_id) VALUES ?`, [values]);
    }
  }

  return id;
};

// إعادة ترتيب المنتجات دفعة واحدة — بياخد مصفوفة IDs بالترتيب الجديد المطلوب
exports.reorder = async (orderedIds) => {
  if (!Array.isArray(orderedIds) || !orderedIds.length) return;
  const cases = orderedIds.map((id, i) => `WHEN ${db.escape(id)} THEN ${i}`).join(" ");
  const ids = orderedIds.map((id) => db.escape(id)).join(",");
  await db.query(
    `UPDATE products SET sort_order = CASE id ${cases} END WHERE id IN (${ids})`
  );
};

exports.update = async (id, d, conn = db) => {
  const updates = [
    "name=?", "name_en=?", "code=?", "type_id=?", "material_id=?", "temp=?",
    "group_id=?", "size=?", "size_en=?", "notes=?", "notes_en=?"
  ];
  const params = [
    d.name, d.name_en||null, d.code||null, d.type_id||null, d.material_id||null,
    d.temp || 'both', d.group_id||null, d.size||null, d.size_en||null, d.notes||null, d.notes_en||null
  ];

  if (d.model_url !== undefined) {
    updates.push("model_url=?");
    params.push(d.model_url);
  }
  if (d.model_file_id !== undefined) {
    updates.push("model_file_id=?");
    params.push(d.model_file_id);
  }
  const optionalB2B = [
    ["temp_range", (v) => v || null],
    ["pack_carton", (v) => (v !== "" && v !== null ? Number(v) : null)],
    ["sell_unit", (v) => v || null],
    ["dimensions_mm", (v) => v || null],
    ["weight_g", (v) => (v !== "" && v !== null ? Number(v) : null)],
    ["printable", (v) => (v === "" || v === null ? null : (v === true || v === 1 || v === "1" || v === "true" ? 1 : 0))],
    ["moq", (v) => (v !== "" && v !== null ? Number(v) : null)],
    ["colors", (v) => v || null],
  ];
  for (const [key, transform] of optionalB2B) {
    if (d[key] !== undefined) {
      updates.push(`${key}=?`);
      params.push(transform(d[key]));
    }
  }
  params.push(id);

  await conn.query(
    `UPDATE products SET ${updates.join(", ")} WHERE id=?`,
    params
  );

  if (d.related_groups !== undefined) {
    await db.query(`DELETE FROM product_related_groups WHERE product_id=?`, [id]);
    let groups = [];
    try { groups = typeof d.related_groups === 'string' ? JSON.parse(d.related_groups) : d.related_groups; } catch(e) {}
    if (Array.isArray(groups) && groups.length > 0) {
      const values = groups.map(gid => [id, gid]);
      await db.query(`INSERT IGNORE INTO product_related_groups (product_id, group_id) VALUES ?`, [values]);
    }
  }
};

// تحديث "المجموعة" بس — مستخدمة فى التعديل الجماعي (Bulk Edit)، عشان محدش يبعث
// من غير باقي بيانات المنتج (الاسم، الحرارة...) فيمسحها بالغلط. آمن تمامًا.
exports.updateGroup = (id, groupId) =>
  db.query("UPDATE products SET group_id=? WHERE id=?", [groupId || null, id]);

// نشر أو إخفاء المنتج (مسودة) بدون المساس بباقي بياناته
exports.setPublished = (id, isPublished) =>
  db.query("UPDATE products SET is_published=? WHERE id=?", [isPublished ? 1 : 0, id]);

exports.remove = (id) => db.query("DELETE FROM products WHERE id = ?", [id]);

// ── Images ─────────────────────────────────────────────────
exports.addImage = async (pid, url, pub, sort, conn = db) => {
  const id = crypto.randomUUID();
  await conn.query("INSERT INTO product_images (id,product_id,url,public_id,sort_order) VALUES (?,?,?,?,?)",
    [id, pid, url, pub, sort]);
  return id;
};
exports.getImages     = (pid) =>
  db.query("SELECT * FROM product_images WHERE product_id=? ORDER BY sort_order", [pid]);
exports.deleteImage   = (id, conn = db)  =>
  conn.query("DELETE FROM product_images WHERE id=?", [id]);

// ── Lids ───────────────────────────────────────────────────

// إضافة غطاء يدوي جديد (اسم فقط)
exports.addManualLid = async (name, conn = db) => {
  const [existing] = await conn.query(
    "SELECT id FROM manual_lids WHERE name = ?",
    [name]
  );
  if (existing.length > 0) {
    return existing[0].id;
  }
  const id = crypto.randomUUID();
  await conn.query(
    "INSERT INTO manual_lids (id, name) VALUES (?, ?)",
    [id, name]
  );
  return id;
};

exports.getAllManualLids = async () => {
  const [rows] = await db.query(`
    SELECT ml.id, MAX(ml.name) AS name, MAX(ml.created_at) AS created_at, GROUP_CONCAT(p.name SEPARATOR ', ') AS linked_products 
    FROM manual_lids ml 
    LEFT JOIN product_manual_lids pml ON pml.manual_lid_id = ml.id 
    LEFT JOIN products p ON p.id = pml.product_id 
    GROUP BY ml.id 
    ORDER BY MAX(ml.name)
  `);
  return rows;
};

exports.deleteManualLid = async (id, conn = db) => {
  await conn.query("DELETE FROM manual_lids WHERE id = ?", [id]);
};

// تحويل غطاء يدوي إلى غطاء حقيقي
exports.convertManualLidToRealLid = async (manualLidId, newRealLidId, conn = db) => {
  const [rows] = await conn.query(
    "SELECT product_id FROM product_manual_lids WHERE manual_lid_id = ?",
    [manualLidId]
  );
  
  if (rows.length > 0) {
    const values = rows.map(r => [r.product_id, newRealLidId]);
    await conn.query(
      "INSERT IGNORE INTO product_lids (product_id, lid_id) VALUES ?",
      [values]
    );
  }
  
  await conn.query("DELETE FROM product_manual_lids WHERE manual_lid_id = ?", [manualLidId]);
  await conn.query("DELETE FROM manual_lids WHERE id = ?", [manualLidId]);
};

exports.setLids = async (productId, lidData, conn = db) => {
  if (lidData === undefined) return;
  await conn.query("DELETE FROM product_lids WHERE product_id=?", [productId]);
  await conn.query("DELETE FROM product_manual_lids WHERE product_id=?", [productId]);
  
  if (!Array.isArray(lidData) || !lidData.length) return;
  
  const existingLids = lidData.filter(l => !l.manual);
  const manualLids = lidData.filter(l => l.manual);
  
  if (existingLids.length) {
    await conn.query(
      "INSERT INTO product_lids (product_id, lid_id) VALUES ?",
      [existingLids.map((l) => [productId, l.id || l])]
    );
  }
  
  if (manualLids.length) {
    for (const manual of manualLids) {
      const manualId = await exports.addManualLid(manual.name, conn);
      await conn.query(
        "INSERT INTO product_manual_lids (product_id, manual_lid_id) VALUES (?, ?) ",
        [productId, manualId]
      );
    }
  }
};

// -- Analytics ----------------------------------------------
exports.incrementViews = (id) => db.query('UPDATE products SET views_count = views_count + 1 WHERE id = ?', [id]);
exports.logSearch = (query) => db.query('INSERT INTO search_logs (query) VALUES (?)', [query]);
exports.getAnalytics = async () => {
  const [topProducts] = await db.query('SELECT id, name, views_count FROM products ORDER BY views_count DESC LIMIT 10');
  const [topSearches] = await db.query('SELECT query, COUNT(*) as count FROM search_logs GROUP BY query ORDER BY count DESC LIMIT 10');
  return { topProducts, topSearches };
};

