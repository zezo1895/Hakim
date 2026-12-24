// backend/src/routes/settingsRoutes.js
const express = require("express");
const router = express.Router();
const settingsCtrl = require("../controllers/settingsController");

// Public read — Single Source of Truth for frontend
router.get("/", settingsCtrl.getSettings);

module.exports = router;
