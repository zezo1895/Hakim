const router     = require("express").Router();
const ctrl       = require("../controllers/productController");
const lookupCtrl = require("../controllers/lookupController");
const adminAuth  = require("../middlewares/adminAuth");
const { upload, imagekit } = require("../config/cloudinary");

// ── Lookups (public read + admin write) ──────────────────
router.get ("/types",              lookupCtrl.types.getAll);
router.post("/types",              adminAuth, lookupCtrl.types.create);
router.put ("/types/:id",          adminAuth, lookupCtrl.types.update);
router.delete("/types/:id",        adminAuth, lookupCtrl.types.remove);

router.get ("/material-categories",        lookupCtrl.categories.getAll);
router.post("/material-categories",        adminAuth, lookupCtrl.categories.create);
router.put ("/material-categories/:id",    adminAuth, lookupCtrl.categories.update);
router.delete("/material-categories/:id",  adminAuth, lookupCtrl.categories.remove);

router.get ("/materials",          lookupCtrl.getMaterialsGrouped);
router.post("/materials",          adminAuth, lookupCtrl.materials.create);
router.put ("/materials/:id",      adminAuth, lookupCtrl.materials.update);
router.delete("/materials/:id",    adminAuth, lookupCtrl.materials.remove);

router.get ("/groups",             lookupCtrl.groups.getAll);
router.post("/groups",             adminAuth, lookupCtrl.groups.create);
router.put ("/groups/:id",         adminAuth, lookupCtrl.groups.update);
router.delete("/groups/:id",       adminAuth, lookupCtrl.groups.remove);

// ── Products ─────────────────────────────────────────────
router.get("/search",              ctrl.search);
router.get("/search/lids",         ctrl.searchLids);
router.put("/reorder",             adminAuth, ctrl.reorder);
router.get("/lids-map",            ctrl.getAllLidsMap);
router.get("/",                    ctrl.getAll);

// 🛠️ Manual Lids Routes ───────────────────────────────────────────────────
router.get("/manual-lids",         adminAuth, ctrl.getManualLids);
router.delete("/manual-lids/:id",  adminAuth, ctrl.deleteManualLid);

router.get("/analytics",           adminAuth, ctrl.getAnalytics);
router.post("/analytics/search",   ctrl.logSearch);
router.post("/:id/view",           ctrl.incrementViews);

// Direct ImageKit signed upload params (avoids Vercel 4.5MB request body limit)
router.get("/imagekit-auth", adminAuth, (req, res) => {
  try {
    const missing = ["IMAGEKIT_PUBLIC_KEY", "IMAGEKIT_PRIVATE_KEY", "IMAGEKIT_URL_ENDPOINT"].filter(
      (k) => !process.env[k] || !String(process.env[k]).trim()
    );
    if (missing.length > 0) {
      return res.status(503).json({
        error: `متغيرات ImageKit غير مضبوطة على السيرفر: ${missing.join(", ")}`,
        missing,
      });
    }
    const authParams = imagekit.getAuthenticationParameters();
    res.json({
      ...authParams,
      publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
      urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
    });
  } catch (err) {
    console.error("ImageKit auth error:", err.message);
    res.status(500).json({ error: `فشل توليد توقيع الرفع: ${err.message}` });
  }
});

router.post("/migrate-schema", adminAuth, async (req, res) => {
  try {
    const db = require("../config/db");
    const result = await db.runAutoMigrations();
    res.json({ success: true, result });
  } catch (err) {
    console.error("Migration error:", err.message);
    res.status(500).json({ error: "Migration failed" });
  }
});

router.post("/bulk-images",            adminAuth, upload.any(), ctrl.bulkImagesUpdate);
router.get("/:id",                 ctrl.getOne);
router.post("/",                   adminAuth, upload.any(), ctrl.create);
router.patch("/:id/publish",       adminAuth, ctrl.setPublished);
router.put("/:id/group",           adminAuth, ctrl.updateGroup);
router.put("/:id",                 adminAuth, upload.any(), ctrl.update);
router.delete("/:id",              adminAuth, ctrl.remove);

module.exports = router;
