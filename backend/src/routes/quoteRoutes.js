// backend/src/routes/quoteRoutes.js
const express = require("express");
const rateLimit = require("express-rate-limit");
const router = express.Router();
const quoteCtrl = require("../controllers/quoteController");

const quoteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { error: "تم إرسال عدة طلبات متتالية، يرجى الانتظار قليلاً." },
  standardHeaders: true,
  legacyHeaders: false,
});

// Public quote submission from cart or contact form
router.post("/", quoteLimiter, quoteCtrl.createQuote);

module.exports = router;
