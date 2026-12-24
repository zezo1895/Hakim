const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const model          = require("../models/productModel");
const { cloudinary } = require("../config/cloudinary");
const { translateProduct } = require("../services/translationService");

function safeCompareSecret(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function isAdminRequest(req) {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    const jwtSecret = process.env.JWT_SECRET || process.env.ADMIN_SECRET;
    if (token && jwtSecret) {
      jwt.verify(token, jwtSecret, { algorithms: ["HS256"] });
      return true;
    }
    const secret = req.headers["x-admin-secret"];
    if (secret && process.env.ADMIN_SECRET && safeCompareSecret(secret, process.env.ADMIN_SECRET)) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

// Validate that client-supplied direct-upload URLs belong to our ImageKit endpoint
function isValidImageKitUrl(url) {
  if (!url || typeof url !== "string") return false;
  const endpoint = (process.env.IMAGEKIT_URL_ENDPOINT || "https://ik.imagekit.io/").replace(/\/+$/, "");
  return url.startsWith(endpoint + "/");
}

function parseJsonField(val, fallback) {
  if (val === undefined || val === null || val === "") return fallback;
  if (typeof val !== "string") return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

function sanitizeUploadedImages(raw) {
  const arr = parseJsonField(raw, []);
  if (!Array.isArray(arr)) return [];
  return arr.filter((img) => img && isValidImageKitUrl(img.url) && typeof img.fileId === "string" && img.fileId.length > 0);
}

exports.search    = async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    const category = (req.query.category || "").trim();
    const includeUnpublished = req.query.includeUnpublished === "true" && isAdminRequest(req);
    if (q.length < 1) return res.json([]);
    res.json(await model.search(q, { category, includeUnpublished }));
  } catch (e) {
    console.error("Search error:", e);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.searchLids = async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    if (!q) return res.json([]);
    const results = await model.searchLids(q);
    res.json(results);
  } catch (e) {
    console.error("Search lids error:", e);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.getAll = async (req, res) => {
  try {
    const { category, type, material } = req.query;
    const includeUnpublished = req.query.includeUnpublished === "true" && isAdminRequest(req);
    res.json(await model.getAll({ category, type, material, includeUnpublished }));
  } catch (e) {
    console.error("Get all products error:", e);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.getAllLidsMap = async (req, res) => {
  try {
    res.json(await model.getAllLidsMap());
  } catch (e) {
    console.error("Get lids map error:", e);
    res.status(500).json({ error: "Internal server error" });
  }
};

// إعادة ترتيب المنتجات — بياخد { order: [id1, id2, id3, ...] } بالترتيب الجديد
exports.reorder = async (req, res) => {
  try {
    const { order } = req.body;
    if (!Array.isArray(order) || !order.length) {
      return res.status(400).json({ error: "order (array of ids) required" });
    }
    await model.reorder(order.map(String));
    res.json({ success: true });
  } catch (e) {
    console.error("Reorder error:", e);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.getOne = async (req, res) => {
  try {
    const includeUnpublished = isAdminRequest(req);
    const product = await model.getById(req.params.id, { includeUnpublished });
    if (!product) return res.status(404).json({ error: "Not found" });
    
    let groupIds = product.related_groups ? [...product.related_groups] : [];
    if (product.group_id) groupIds.push(product.group_id);
    
    const realId = product.id;
    const isLid = String(product.type_name || "").trim() === "غطاء";
    const [siblingsRes, relatedRes, compatContainersRes] = await Promise.all([
      groupIds.length > 0
        ? model.getSiblings(groupIds, realId, {
            material_category: product.material_category || null,
            type_name: product.type_name || null,
            material_name: product.material_name || null,
          })
        : Promise.resolve([[]]),
      product.material_id
        ? model.getRelatedByMaterial(product.material_id, realId, groupIds)
        : Promise.resolve([[]]),
      isLid
        ? model.getCompatibleContainers(realId)
        : Promise.resolve([[]]),
    ]);

    const siblings = siblingsRes[0] || [];
    const related = relatedRes[0] || [];
    const compatible_containers = compatContainersRes[0] || [];

    res.json({ ...product, siblings, related, compatible_containers });
  } catch (e) {
    console.error("Get one product error:", e);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.create = async (req, res) => {
  const db = require("../config/db");
  const conn = await db.getConnection();

  try {
    // 1. Ensure columns & lookups exist FIRST (skip on Vercel cold-path for speed; run POST /migrate-schema once)
    if (!process.env.VERCEL && typeof db.runAutoMigrations === "function") {
      await db.runAutoMigrations(conn);
    }

    let { name, code, type_id, material_id, temp, temp_range, group_id, size, notes,
          pack_carton, sell_unit, dimensions_mm, weight_g, printable, moq, colors,
          lid_ids, convert_manual_lid_id, category } = req.body;
    if (!name) {
      return res.status(400).json({ error: "اسم المنتج مطلوب" });
    }

    // Default aluminium lookups if uploading 3D or aluminium category
    const directModelUrl = isValidImageKitUrl(req.body.model_url) ? req.body.model_url : null;
    const directModelFileId = directModelUrl && typeof req.body.model_file_id === "string" ? req.body.model_file_id : null;
    const hasModelUpload = Boolean(req.modelFile || directModelUrl);
    const isAluminium = category === "ألومنيوم" || hasModelUpload || (material_id && String(material_id).includes("al-"));
    if (isAluminium) {
      if (!material_id) material_id = "al-mat-01";
      if (!type_id) type_id = "al-type-01";
    }

    // Verify foreign keys to prevent ER_NO_REFERENCED_ROW_2
    if (material_id) {
      const [matRows] = await conn.query("SELECT id FROM materials WHERE id = ?", [material_id]);
      if (!matRows.length) {
        console.warn(`material_id ${material_id} not found in materials table, resetting to null`);
        material_id = null;
      }
    }
    if (type_id) {
      const [typeRows] = await conn.query("SELECT id FROM product_types WHERE id = ?", [type_id]);
      if (!typeRows.length) {
        console.warn(`type_id ${type_id} not found in product_types table, resetting to null`);
        type_id = null;
      }
    }

    // Auto-translate using AI if needed
    let name_en = null, size_en = null, notes_en = null;
    try {
      const tr = await translateProduct({ name, size, notes });
      name_en = tr.name_en;
      size_en = tr.size_en;
      notes_en = tr.notes_en;
    } catch (trErr) {
      console.warn("Translation failed, continuing:", trErr.message);
    }

    let parsedLids = [];
    if (lid_ids) {
      try {
        parsedLids = typeof lid_ids === 'string' ? JSON.parse(lid_ids) : (Array.isArray(lid_ids) ? lid_ids : []);
      } catch (e) {
        parsedLids = [];
      }
    }

    // NOW begin transaction
    await conn.beginTransaction();

    const pid = await model.create(
      {
        name,
        name_en,
        code,
        type_id,
        material_id,
        temp: temp || 'both',
        temp_range,
        group_id,
        size,
        size_en,
        pack_carton,
        sell_unit,
        dimensions_mm,
        weight_g,
        printable,
        moq,
        colors,
        notes,
        notes_en,
        model_url: req.modelFile ? req.modelFile.url : directModelUrl,
        model_file_id: req.modelFile ? req.modelFile.fileId : directModelFileId,
      },
      conn
    );

    let imgSortIndex = 0;
    if (req.files?.length) {
      for (let i = 0; i < req.files.length; i++) {
        await model.addImage(pid, req.files[i].path, req.files[i].filename, imgSortIndex++, conn);
      }
    }
    const directImages = sanitizeUploadedImages(req.body.uploaded_images);
    for (const img of directImages) {
      await model.addImage(pid, img.url, img.fileId, imgSortIndex++, conn);
    }

    await model.setLids(pid, parsedLids, conn);

    if (convert_manual_lid_id) { 
      await model.convertManualLidToRealLid(convert_manual_lid_id, pid, conn); 
    }

    await conn.commit();
    res.status(201).json({ 
      id: pid,
      model_url: req.modelFile ? req.modelFile.url : directModelUrl,
      model_file_id: req.modelFile ? req.modelFile.fileId : directModelFileId
    });
  } catch (e) {
    await conn.rollback().catch(() => {});
    if (e.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: "هذا الكود مستخدم بالفعل لمنتج آخر. يرجى اختيار كود غير مكرر." });
    }
    console.error("Create product error:", e);
    res.status(500).json({ 
      error: e.sqlMessage || e.message || "Internal server error",
      code: e.code 
    }); 
  } finally {
    conn.release();
  }
};

// تحديث المجموعة بس — للاستخدام فى التعديل الجماعي (اختيار منتجات متعددة وتغيير مجموعتهم دفعة واحدة)
exports.updateGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { group_id } = req.body;
    if (!group_id) return res.status(400).json({ error: "group_id required" });
    await model.updateGroup(id, group_id);
    res.json({ success: true });
  } catch (e) {
    console.error("Update group error:", e);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.setPublished = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_published } = req.body;
    if (is_published === undefined) {
      return res.status(400).json({ error: "is_published boolean required" });
    }
    const published = is_published === true || is_published === 1 || is_published === "1" || is_published === "true";
    await model.setPublished(id, published);
    res.json({ success: true, id, is_published: published });
  } catch (e) {
    console.error("setPublished error:", e);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    let { name, code, type_id, material_id, temp, temp_range, group_id, size, notes,
          pack_carton, sell_unit, dimensions_mm, weight_g, printable, moq, colors,
          lid_ids, convert_manual_lid_id, related_groups, remove_image_ids,
          remove_model, category } = req.body;

    const currentProduct = await model.getById(id);
    if (!currentProduct) {
      return res.status(404).json({ error: "المنتج غير موجود" });
    }

    const directModelUrl = isValidImageKitUrl(req.body.model_url) ? req.body.model_url : null;
    const directModelFileId = directModelUrl && typeof req.body.model_file_id === "string" ? req.body.model_file_id : null;

    if ((category === "ألومنيوم" || req.modelFile || directModelUrl) && !material_id && !currentProduct.material_id) {
      material_id = "al-mat-01";
    }

    let model_url = undefined;
    let model_file_id = undefined;

    // التعامل مع استبدال أو حذف المجسم 3D
    if (req.modelFile) {
      // رفع مجسم جديد: نحذف القديم من ImageKit إن وُجد
      if (currentProduct.model_file_id) {
        await cloudinary.uploader.destroy(currentProduct.model_file_id).catch(() => {});
      }
      model_url = req.modelFile.url;
      model_file_id = req.modelFile.fileId;
    } else if (directModelUrl) {
      if (currentProduct.model_file_id && currentProduct.model_file_id !== directModelFileId) {
        await cloudinary.uploader.destroy(currentProduct.model_file_id).catch(() => {});
      }
      model_url = directModelUrl;
      model_file_id = directModelFileId;
    } else if (remove_model === "true" || remove_model === true) {
      if (currentProduct.model_file_id) {
        await cloudinary.uploader.destroy(currentProduct.model_file_id).catch(() => {});
      }
      model_url = null;
      model_file_id = null;
    }

    const { name_en, size_en, notes_en } = await translateProduct({ name, size, notes });

    await model.update(id, {
      name, name_en, code, type_id, material_id, temp, temp_range, group_id, size, size_en,
      pack_carton, sell_unit, dimensions_mm, weight_g, printable, moq, colors,
      notes, notes_en,
      related_groups, model_url, model_file_id
    });

    if (remove_image_ids) {
      const toRemove = parseJsonField(remove_image_ids, []);
      const [imgs]   = await model.getImages(id);
      await Promise.all(
        imgs
          .filter((img) => toRemove.includes(img.id))
          .map(async (img) => {
            await cloudinary.uploader.destroy(img.public_id).catch(() => {});
            await model.deleteImage(img.id);
          })
      );
    }

    const directImages = sanitizeUploadedImages(req.body.uploaded_images);
    if (req.files?.length || directImages.length) {
      const [existing] = await model.getImages(id);
      let nextSort = existing.length;
      if (req.files?.length) {
        for (let i = 0; i < req.files.length; i++) {
          await model.addImage(id, req.files[i].path, req.files[i].filename, nextSort++);
        }
      }
      for (const img of directImages) {
        await model.addImage(id, img.url, img.fileId, nextSort++);
      }
    }

    const { existing_image_order } = req.body;
    if (existing_image_order) {
      try {
        const orderIds = parseJsonField(existing_image_order, []);
        const db = require("../config/db");
        for (let i = 0; i < orderIds.length; i++) {
          await db.query('UPDATE product_images SET sort_order = ? WHERE id = ?', [i, orderIds[i]]);
        }
      } catch (e) {
        console.error("Error updating image order:", e);
      }
    }

    if (lid_ids !== undefined) {
      let parsedLids = [];
      try {
        parsedLids = typeof lid_ids === 'string' ? JSON.parse(lid_ids) : (Array.isArray(lid_ids) ? lid_ids : []);
      } catch (e) {
        parsedLids = [];
      }
      await model.setLids(id, parsedLids);
    }
    res.json({ 
      success: true,
      model_url: model_url !== undefined ? model_url : currentProduct.model_url,
      model_file_id: model_file_id !== undefined ? model_file_id : currentProduct.model_file_id
    });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: "هذا الكود مستخدم بالفعل لمنتج آخر. يرجى اختيار كود غير مكرر." });
    }
    console.error("Update product error:", e);
    res.status(500).json({ 
      error: e.sqlMessage || e.message || "Internal server error",
      code: e.code 
    }); 
  }
};

exports.bulkImagesUpdate = async (req, res) => {
  try {
    const { remove_image_ids, orders, uploaded_images_map } = req.body;
    const db = require("../config/db");

    // 1. Process deletions
    if (remove_image_ids) {
      const toRemove = parseJsonField(remove_image_ids, []);
      for (const imgId of toRemove) {
        const [imgs] = await db.query("SELECT public_id FROM product_images WHERE id=?", [imgId]);
        if (imgs.length) {
          await cloudinary.uploader.destroy(imgs[0].public_id).catch(() => {});
          await model.deleteImage(imgId);
        }
      }
    }

    // 2. Group new files by product_id (supports both multipart req.files and direct ImageKit uploads)
    const newFilesMap = {};
    if (req.files && req.files.length) {
      req.files.forEach(file => {
         const match = file.fieldname.match(/^new_images_(.+)$/);
         if (match) {
           const pid = match[1];
           if (!newFilesMap[pid]) newFilesMap[pid] = [];
           newFilesMap[pid].push(file);
         }
      });
    }
    const parsedDirectMap = parseJsonField(uploaded_images_map, {});
    if (parsedDirectMap && typeof parsedDirectMap === "object") {
      for (const pid of Object.keys(parsedDirectMap)) {
        const validImgs = sanitizeUploadedImages(parsedDirectMap[pid]);
        if (validImgs.length) {
          if (!newFilesMap[pid]) newFilesMap[pid] = [];
          validImgs.forEach(img => newFilesMap[pid].push({ path: img.url, filename: img.fileId }));
        }
      }
    }

    // 3. Process ordering and insert new images
    if (orders) {
      const parsedOrders = parseJsonField(orders, {});
      
      for (const productId of Object.keys(parsedOrders)) {
        const items = parsedOrders[productId]; // array of strings (uuid or "file:X")
        let sortIndex = 0;
        let fileIndex = 0;
        
        for (const item of items) {
           if (item.startsWith("file:")) {
              const filesForProduct = newFilesMap[productId];
              if (filesForProduct && filesForProduct[fileIndex]) {
                 const file = filesForProduct[fileIndex];
                 await model.addImage(productId, file.path, file.filename, sortIndex);
                 fileIndex++;
              }
           } else {
              // Existing image UUID
              await db.query('UPDATE product_images SET sort_order = ? WHERE id = ?', [sortIndex, item]);
           }
           sortIndex++;
        }
      }
    }

    res.json({ success: true });
  } catch(e) {
    console.error("Bulk image update error:", e);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.remove = async (req, res) => {
  try {
    const productId = req.params.id;

    const product = await model.getById(productId);
    if (!product) {
      return res.status(404).json({ error: "المنتج غير موجود بالفعل" });
    }

    const [rows] = await model.getImages(productId);

    if (rows && rows.length > 0) {
      const deletePromises = rows.map(async (img) => {
        if (img.public_id) {
          console.log(`🗑️ Deleting image: ${img.public_id}`);
          return cloudinary.uploader.destroy(img.public_id);
        }
      });
      await Promise.all(deletePromises);
    }

    // حذف ملف المجسم 3D من ImageKit إن وُجد
    if (product.model_file_id) {
      console.log(`🗑️ Deleting 3D GLB model: ${product.model_file_id}`);
      await cloudinary.uploader.destroy(product.model_file_id).catch(() => {});
    }

      if (product.code) {
        const safeCode = product.code.trim().replace(/[^a-zA-Z0-9_-]/g, '_');
        const folderPath = `hakim-group/products/${safeCode}`;
        console.log(`Deleting empty folder: ${folderPath}`);
      await cloudinary.api.delete_folder(folderPath).catch((err) => {
        console.log("ℹ️ Note: Folder deletion skipped or folder wasn't empty:", err.message);
      });
    }

    await model.remove(productId);

    res.json({ success: true, message: "تم حذف المنتج، صوره، ومجلده الخاص من السحاب والداتابيز بنجاح! 🚀" });
  } catch (e) {
    console.error("❌ Error in remove controller:", e);
    res.status(500).json({ error: "Internal server error" });
  }
};
exports.getManualLids = async (req, res) => {
  try {
    const lids = await model.getAllManualLids();
    res.json(lids);
  } catch (e) {
    console.error('Error fetching manual lids:', e);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.deleteManualLid = async (req, res) => {
  try {
    const id = req.params.id;
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    await model.deleteManualLid(id);
    res.json({ success: true });
  } catch (e) {
    console.error('Error deleting manual lid:', e);
    res.status(500).json({ error: 'Internal server error' });
  }
};


exports.incrementViews = async (req, res) => {
  try {
    await model.incrementViews(req.params.id);
    res.json({ success: true });
  } catch (err) {
    console.error("incrementViews error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.logSearch = async (req, res) => {
  try {
    if (req.body.query) await model.logSearch(req.body.query);
    res.json({ success: true });
  } catch (err) {
    console.error("logSearch error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    const data = await model.getAnalytics();
    res.json(data);
  } catch (err) {
    console.error("getAnalytics error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

