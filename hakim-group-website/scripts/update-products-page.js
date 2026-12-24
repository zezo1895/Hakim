// scripts/update-products-page.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const filePath = path.resolve(__dirname, "../src/pages/Products.jsx");

let content = fs.readFileSync(filePath, "utf-8");

// 1. Add imports if missing
if (!content.includes('import { Helmet } from "react-helmet-async"')) {
  content = content.replace(
    'import { useState, useEffect } from "react";',
    'import { useState, useEffect } from "react";\nimport { Helmet } from "react-helmet-async";\nimport CatalogDownloads from "../components/CatalogDownloads";'
  );
}

if (!content.includes('ArrowDownToLine')) {
  content = content.replace(
    'ZoomIn, Search, X',
    'ZoomIn, Search, X, ArrowDownToLine'
  );
}

// 2. Add Helmet and Hero CTA inside return
const targetHeroStart = '<div dir="rtl" className="pt-20 min-h-screen bg-[#f8fafc]">';
const replacementHeroStart = `<div dir="rtl" className="pt-20 min-h-screen bg-[#f8fafc]">
      <Helmet>
        <title>{activeCategory === "الكل" ? "كتالوج المنتجات الصناعية | مجموعة حكيم" : \`كتالوج \${activeCategory} | مجموعة حكيم\`}</title>
        <meta
          name="description"
          content="تصفح جميع منتجات مجموعة حكيم الصناعية: عبوات التعبئة والتغليف، مواسير PVC & HDPE، وبروفيلات الألومنيوم مع المواصفات الفنية والمقاسات."
        />
        <link rel="canonical" href="https://hakim-chi.vercel.app/products" />
        <meta property="og:title" content="كتالوج المنتجات الصناعية | مجموعة حكيم" />
        <meta property="og:description" content="تصفح أكثر من 400 منتج صناعي من مصانع العاشر من رمضان مع المواصفات الكاملة وتحميل الكتالوجات PDF." />
        <meta property="og:url" content="https://hakim-chi.vercel.app/products" />
      </Helmet>`;

if (content.includes(targetHeroStart) && !content.includes('<Helmet>')) {
  content = content.replace(targetHeroStart, replacementHeroStart);
}

// Add PDF CTA button under hero text
const targetHeroCounter = `{products.length} منتج متاح\n          </p>`;
const replacementHeroCounter = `{products.length} منتج متاح
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <a
              href="#catalogs"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-blue/10 hover:bg-brand-blue/20 text-brand-blue text-xs font-bold transition-colors"
            >
              <ArrowDownToLine size={15} />
              <span>تحميل الكتالوجات المجمعة PDF</span>
            </a>
          </div>`;

if (content.includes(targetHeroCounter) && !content.includes('تحميل الكتالوجات المجمعة PDF')) {
  content = content.replace(targetHeroCounter, replacementHeroCounter);
}

// Add CatalogDownloads before last closing div
const targetEnd = `      </section>\n    </div>\n  );`;
const targetEndCrlf = `      </section>\r\n    </div>\r\n  );`;
const replacementEnd = `      </section>

      {/* قسم تحميل الكتالوجات المجمعة PDF */}
      <CatalogDownloads />
    </div>
  );`;

if (content.includes(targetEnd)) {
  content = content.replace(targetEnd, replacementEnd);
} else if (content.includes(targetEndCrlf)) {
  content = content.replace(targetEndCrlf, replacementEnd);
}

fs.writeFileSync(filePath, content, "utf-8");
console.log("Updated Products.jsx successfully!");
