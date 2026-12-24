// scripts/update-seo-pages.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pagesDir = path.resolve(__dirname, "../src/pages");

// 1. Update About.jsx
{
  const filePath = path.join(pagesDir, "About.jsx");
  let content = fs.readFileSync(filePath, "utf-8");
  if (!content.includes('react-helmet-async')) {
    content = content.replace(
      'import { useState } from "react";',
      'import { useState } from "react";\nimport { Helmet } from "react-helmet-async";'
    );
    const heroTarget = '<div dir="rtl" className="pt-20">';
    const heroReplacement = `<div dir="rtl" className="pt-20">
      <Helmet>
        <title>عن مجموعة حكيم الصناعية | ريادة صناعية منذ 1975</title>
        <meta
          name="description"
          content="تعرف على تاريخ ومسيرة مجموعة حكيم الصناعية منذ عام 1975، ومجمعات مصانعنا بالعاشر من رمضان ورؤية مجلس الإدارة في تطوير الصناعة الوطنية."
        />
        <link rel="canonical" href="https://hakim-chi.vercel.app/about" />
        <meta property="og:title" content="عن مجموعة حكيم الصناعية | 50 عاماً من الريادة" />
        <meta property="og:description" content="صرح صناعي متكامل في تصنيع البلاستيك والتغليف، قطاعات الألومنيوم، وشبكات ومواسير البنية التحتية." />
        <meta property="og:url" content="https://hakim-chi.vercel.app/about" />
      </Helmet>`;
    content = content.replace(heroTarget, heroReplacement);
    fs.writeFileSync(filePath, content, "utf-8");
    console.log("Updated About.jsx with Helmet");
  }
}

// 2. Update Quality.jsx
{
  const filePath = path.join(pagesDir, "Quality.jsx");
  let content = fs.readFileSync(filePath, "utf-8");
  if (!content.includes('react-helmet-async')) {
    content = content.replace(
      'import { motion } from "framer-motion";',
      'import { motion } from "framer-motion";\nimport { Helmet } from "react-helmet-async";'
    );
    const heroTarget = '<div dir="rtl" className="pt-20 min-h-screen">';
    const heroReplacement = `<div dir="rtl" className="pt-20 min-h-screen">
      <Helmet>
        <title>الجودة والسلامة الصناعية | مجموعة حكيم</title>
        <meta
          name="description"
          content="منظومة الجودة الشاملة والسلامة الغذائية في مجموعة حكيم. شهادات ISO 9001 و ISO 22000 ومختبرات الفحص الكيميائي والميكانيكي."
        />
        <link rel="canonical" href="https://hakim-chi.vercel.app/quality" />
        <meta property="og:title" content="الجودة والسلامة الصناعية | مجموعة حكيم" />
        <meta property="og:description" content="أعلى معايير الرقابة والمختبرات المتطورة لضمان مطابقة المواصفات القياسية العالمية." />
        <meta property="og:url" content="https://hakim-chi.vercel.app/quality" />
      </Helmet>`;
    content = content.replace(heroTarget, heroReplacement);
    fs.writeFileSync(filePath, content, "utf-8");
    console.log("Updated Quality.jsx with Helmet");
  }
}

// 3. Update Certificates.jsx
{
  const filePath = path.join(pagesDir, "Certificates.jsx");
  let content = fs.readFileSync(filePath, "utf-8");
  if (!content.includes('react-helmet-async')) {
    content = content.replace(
      'import { useState } from "react";',
      'import { useState } from "react";\nimport { Helmet } from "react-helmet-async";'
    );
    const heroTarget = '<div dir="rtl" className="pt-20 min-h-screen bg-gray-50">';
    const heroReplacement = `<div dir="rtl" className="pt-20 min-h-screen bg-gray-50">
      <Helmet>
        <title>شهادات الاعتماد والجودة الدولية | مجموعة حكيم</title>
        <meta
          name="description"
          content="استعرض شهادات الأيزو ISO 9001 و ISO 14001 و ISO 22000 واعتمادات الجودة الدولية لمصانع مجموعة حكيم الصناعية."
        />
        <link rel="canonical" href="https://hakim-chi.vercel.app/certificates" />
        <meta property="og:title" content="شهادات الاعتماد والجودة | مجموعة حكيم" />
        <meta property="og:description" content="شهادات واعتمادات دولية في إدارة الجودة والسلامة الغذائية والبيئية." />
        <meta property="og:url" content="https://hakim-chi.vercel.app/certificates" />
      </Helmet>`;
    content = content.replace(heroTarget, heroReplacement);
    fs.writeFileSync(filePath, content, "utf-8");
    console.log("Updated Certificates.jsx with Helmet");
  }
}

// 4. Update ProductDetail.jsx with Product Schema
{
  const filePath = path.join(pagesDir, "ProductDetail.jsx");
  let content = fs.readFileSync(filePath, "utf-8");
  if (!content.includes('@type": "Product"') && !content.includes("@type\": \"Product\"")) {
    const targetHelmet = `<Helmet>
          <title>{product.name} | مجموعة حكيم الصناعية</title>
          <meta name="description" content={\`مواصفات وتفاصيل \${product.name} من مجموعة حكيم الصناعية منذ 1975. الخامة: \${product.material_name || "منتج صناعي"}. \${product.notes || ""}\`} />
          {productImages[0] && <meta property="og:image" content={productImages[0]} />}
        </Helmet>`;
    
    const replacementHelmet = `<Helmet>
          <title>{product.name} | مجموعة حكيم الصناعية</title>
          <meta name="description" content={\`مواصفات وتفاصيل \${product.name} من مجموعة حكيم الصناعية منذ 1975. الخامة: \${product.material_name || "منتج صناعي"}. \${product.notes || ""}\`} />
          <link rel="canonical" href={\`https://hakim-chi.vercel.app/products/\${product.id}\`} />
          <meta property="og:title" content={\`\${product.name} | مجموعة حكيم الصناعية\`} />
          <meta property="og:description" content={\`مواصفات وتفاصيل \${product.name}، كود: \${product.code || "-"}. تصنيع مجموعة حكيم بالعاشر من رمضان.\`} />
          <meta property="og:url" content={\`https://hakim-chi.vercel.app/products/\${product.id}\`} />
          {productImages[0] && <meta property="og:image" content={productImages[0]} />}
          <meta name="twitter:card" content="summary_large_image" />
          <script type="application/ld+json">
            {JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Product",
              "name": product.name,
              "image": productImages,
              "description": product.notes || \`مواصفات وتفاصيل \${product.name} من مجموعة حكيم الصناعية منذ 1975.\`,
              "sku": product.code || \`HAKIM-\${product.id}\`,
              "mpn": product.code || \`HAKIM-\${product.id}\`,
              "brand": {
                "@type": "Brand",
                "name": "مجموعة حكيم الصناعية - Hakim Group"
              },
              "category": product.material_category || product.type_name || "منتجات صناعية",
              "offers": {
                "@type": "Offer",
                "url": \`https://hakim-chi.vercel.app/products/\${product.id}\`,
                "priceCurrency": "EGP",
                "price": "0",
                "priceValidUntil": "2026-12-31",
                "availability": "https://schema.org/InStock",
                "itemCondition": "https://schema.org/NewCondition"
              }
            })}
          </script>
        </Helmet>`;

    // Match CRLF or LF
    content = content.replace(/\r\n/g, "\n");
    const cleanTarget = targetHelmet.replace(/\r\n/g, "\n");
    if (content.includes(cleanTarget)) {
      content = content.replace(cleanTarget, replacementHelmet);
      fs.writeFileSync(filePath, content, "utf-8");
      console.log("Updated ProductDetail.jsx with Product JSON-LD Schema");
    } else {
      console.warn("Could not find exact target in ProductDetail.jsx");
    }
  }
}
