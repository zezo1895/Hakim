// scripts/generate-sitemap.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "../public");
const BASE_URL = "https://hakim-chi.vercel.app";
const API_URL = "https://hakim-u38z-rho.vercel.app/api/products";

const STATIC_ROUTES = [
  { path: "", priority: "1.0", changefreq: "daily" },
  { path: "products", priority: "0.95", changefreq: "daily" },
  { path: "aluminium", priority: "0.95", changefreq: "daily" },
  { path: "branches", priority: "0.90", changefreq: "weekly" },
  { path: "catalogs", priority: "0.90", changefreq: "weekly" },
  { path: "manufacturing", priority: "0.85", changefreq: "monthly" },
  { path: "news", priority: "0.85", changefreq: "weekly" },
  { path: "about", priority: "0.85", changefreq: "monthly" },
  { path: "quality", priority: "0.80", changefreq: "monthly" },
  { path: "certificates", priority: "0.80", changefreq: "monthly" },
  { path: "contact", priority: "0.85", changefreq: "monthly" },
  { path: "policies", priority: "0.50", changefreq: "yearly" },
];

const CATEGORY_SLUGS = [
  "مواسير",
  "أطباق",
  "أكواب",
  "لانش-بوكس",
  "أغطية",
  "بلاستيك",
  "فوم",
  "كرتون",
  "pp",
  "pet",
  "hdpe"
];

async function generate() {
  console.log("Generating sitemap.xml for Hakim Group...");
  const today = new Date().toISOString().split("T")[0];
  const outPath = path.join(PUBLIC_DIR, "sitemap.xml");

  let products = [];
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(API_URL, {
      headers: { Accept: "application/json" },
      signal: controller.signal
    });
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      products = Array.isArray(data) ? data : data.products || [];
      console.log(`Fetched ${products.length} products from Vercel API.`);
    }
  } catch (err) {
    console.warn("API fetch skipped/failed:", err.message);
  }

  // If API was unavailable but existing sitemap already has extensive products, preserve them
  if (products.length === 0 && fs.existsSync(outPath)) {
    const existingXml = fs.readFileSync(outPath, "utf-8");
    if (existingXml.length > 50000) {
      console.log(`Preserving existing large sitemap (${existingXml.length} bytes) with product entries.`);
      return;
    }
  }

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
`;

  // Static Pages
  for (const route of STATIC_ROUTES) {
    const loc = route.path ? `${BASE_URL}/${route.path}` : `${BASE_URL}/`;
    xml += `  <url>
    <loc>${loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>\n`;
  }

  // Category Deep Links
  for (const cat of CATEGORY_SLUGS) {
    const loc = `${BASE_URL}/products?category=${encodeURIComponent(cat)}`;
    xml += `  <url>
    <loc>${loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.75</priority>
  </url>\n`;
  }

  // Product Pages
  for (const prod of products) {
    if (!prod.id) continue;
    const isAlum = prod.material_category === "ألومنيوم" || prod.is_aluminium || (prod.name && prod.name.includes("ألومنيوم"));
    const loc = isAlum ? `${BASE_URL}/aluminium` : `${BASE_URL}/products/${prod.id}`;
    
    let imgXml = "";
    if (Array.isArray(prod.images) && prod.images.length > 0) {
      const imgUrl = prod.images[0].url || prod.images[0];
      if (imgUrl && typeof imgUrl === "string" && imgUrl.startsWith("http")) {
        const title = (prod.name || "منتج مجموعة حكيم").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        imgXml = `\n    <image:image>
      <image:loc>${imgUrl.replace(/&/g, "&amp;")}</image:loc>
      <image:title>${title}</image:title>
    </image:image>`;
      }
    }

    xml += `  <url>
    <loc>${loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.70</priority>${imgXml}
  </url>\n`;
  }

  xml += `</urlset>\n`;

  fs.writeFileSync(outPath, xml, "utf-8");
  console.log(`Successfully wrote ${outPath} (${xml.length} bytes).`);
}

generate();
