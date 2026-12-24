// backend/src/routes/cmsRoutes.js
const express = require("express");
const cms = require("../controllers/cmsController");
const adminAuth = require("../middlewares/adminAuth");

const { requireRole } = adminAuth;

const publicRouter = express.Router();
const adminRouter = express.Router();

const markAdminScope = (req, res, next) => { req.adminScope = true; next(); };

// ── Public Read Endpoints ────────────────────────────────────
publicRouter.get("/branches", cms.getBranches);
publicRouter.get("/certificates", cms.getCertificates);
publicRouter.get("/catalogues", cms.getCatalogues);
publicRouter.post("/catalogues/:id/download", cms.trackCatalogueDownload);
publicRouter.get("/clients", cms.getClients);
publicRouter.get("/news", cms.getNews);
publicRouter.get("/news/:slug", cms.getNewsBySlug);
publicRouter.get("/policies", cms.getPolicies);
publicRouter.get("/policies/:key", cms.getPolicy);
publicRouter.get("/manufacturing", cms.getManufacturing);

// ── Protected Admin Endpoints (/api/admin/*) ─────────────────
adminRouter.get("/overview", requireRole("editor", "sales"), cms.getAdminOverview);

// Branches (editor + super_admin)
adminRouter.get("/branches", requireRole("editor"), markAdminScope, cms.getBranches);
adminRouter.post("/branches", requireRole("editor"), cms.createBranch);
adminRouter.post("/branches/import", requireRole("editor"), cms.importBranches);
adminRouter.put("/branches/:id", requireRole("editor"), cms.updateBranch);
adminRouter.delete("/branches/:id", requireRole("super_admin"), cms.deleteBranch);

// Certificates
adminRouter.get("/certificates", requireRole("editor"), markAdminScope, cms.getCertificates);
adminRouter.post("/certificates", requireRole("editor"), cms.createCertificate);
adminRouter.put("/certificates/:id", requireRole("editor"), cms.updateCertificate);
adminRouter.delete("/certificates/:id", requireRole("super_admin"), cms.deleteCertificate);

// Catalogues
adminRouter.get("/catalogues", requireRole("editor"), markAdminScope, cms.getCatalogues);
adminRouter.post("/catalogues", requireRole("editor"), cms.createCatalogue);
adminRouter.put("/catalogues/:id", requireRole("editor"), cms.updateCatalogue);
adminRouter.delete("/catalogues/:id", requireRole("super_admin"), cms.deleteCatalogue);

// Clients
adminRouter.get("/clients", requireRole("editor"), markAdminScope, cms.getClients);
adminRouter.post("/clients", requireRole("editor"), cms.createClient);
adminRouter.put("/clients/:id", requireRole("editor"), cms.updateClient);
adminRouter.delete("/clients/:id", requireRole("super_admin"), cms.deleteClient);

// News
adminRouter.get("/news", requireRole("editor"), markAdminScope, cms.getNews);
adminRouter.post("/news", requireRole("editor"), cms.createNews);
adminRouter.put("/news/:id", requireRole("editor"), cms.updateNews);
adminRouter.delete("/news/:id", requireRole("super_admin"), cms.deleteNews);

// Policies & Manufacturing
adminRouter.get("/policies", requireRole("editor"), cms.getPolicies);
adminRouter.put("/policies/:key", requireRole("super_admin"), cms.updatePolicy);
adminRouter.get("/manufacturing", requireRole("editor"), cms.getManufacturing);
adminRouter.put("/manufacturing", requireRole("editor"), cms.updateManufacturing);

// Audit logs, Users, Backup (super_admin only)
adminRouter.get("/audit-logs", requireRole("super_admin"), cms.getAuditLogs);
adminRouter.get("/users", requireRole("super_admin"), cms.getAdminUsers);
adminRouter.post("/users", requireRole("super_admin"), cms.createAdminUser);
adminRouter.delete("/users/:id", requireRole("super_admin"), cms.deleteAdminUser);
adminRouter.get("/export-backup", requireRole("super_admin"), cms.exportBackup);

module.exports = { publicRouter, adminRouter };
