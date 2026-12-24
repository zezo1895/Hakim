const express = require("express");
const cors = require("cors");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

require("dotenv").config();

// اختبار اتصال قاعدة البيانات عند تشغيل السيرفر
require("./config/db");

const productRoutes = require("./routes/productRoutes");
const videoRoutes = require("./routes/videoRoutes");
const authRoutes = require("./routes/authRoutes");
const aiRoutes = require("./routes/aiRoutes");
const appVersionRoutes = require("./routes/appVersionRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const settingsCtrl = require("./controllers/settingsController");
const quoteRoutes = require("./routes/quoteRoutes");
const quoteCtrl = require("./controllers/quoteController");
const { publicRouter: cmsPublicRoutes, adminRouter: cmsAdminRoutes } = require("./routes/cmsRoutes");
const adminAuth = require("./middlewares/adminAuth");

const app = express();

// إعداد السيرفر للعمل خلف Reverse Proxy (مهم عشان Railway)
app.set("trust proxy", 1);

// إضافة حماية الـ Headers الأساسية
app.use(helmet({
  crossOriginResourcePolicy: false, // عشان الصور والفيديوهات تظهر عادي لو من دومين تاني
}));

// نظام الحماية من الـ Spam (Rate Limiting)
const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// السماح بتطبيق React/Electron أثناء التطوير المحلي
for (const localOrigin of [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:8081",
  "http://127.0.0.1:8081"
]) {
  if (!allowedOrigins.includes(localOrigin)) {
    allowedOrigins.push(localOrigin);
  }
}

app.use(
  cors({
    origin: (origin, callback) => {
      // السماح بطلبات Postman وHealth Checks بدون Origin
      if (
        !origin ||
        allowedOrigins.length === 0 ||
        allowedOrigins.includes(origin) ||
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) ||
        /^https:\/\/hakim-[a-z0-9-]+-ziads-projects-f6c73ae6\.vercel\.app$/.test(origin)
      ) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "x-admin-secret",
      "Authorization",
    ],
  })
);


const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 دقيقة
  max: 3000, // أقصى حد 300 طلب لكل IP خلال الـ 15 دقيقة
  message: { error: "طلبات كثيرة جداً، يرجى المحاولة بعد 15 دقيقة." },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// إتاحة ملفات الفيديو الناتجة
app.use(
  "/videos",
  express.static(
    path.join(__dirname, "public/videos")
  )
);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/video", videoRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/app-version", appVersionRoutes);
app.use("/api/settings", settingsRoutes);
app.put("/api/admin/settings", adminAuth, settingsCtrl.updateSettings);
app.use("/api/quotes", quoteRoutes);
app.get("/api/admin/quotes", adminAuth.requireRole("sales", "editor"), quoteCtrl.listQuotes);
app.patch("/api/admin/quotes/:id/status", adminAuth.requireRole("sales", "editor"), quoteCtrl.updateQuoteStatus);
app.use("/api", cmsPublicRoutes);
app.use("/api/admin", cmsAdminRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Server error:", err.message);

  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
});

const PORT = process.env.PORT || 5000;

// Run app.listen only locally or on traditional servers (not on Vercel)
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

// Export Express app for Vercel Serverless Functions
module.exports = app;
