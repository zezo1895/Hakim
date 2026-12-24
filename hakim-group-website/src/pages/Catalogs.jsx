// src/pages/Catalogs.jsx
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { FileText, ArrowDownToLine, Sparkles, ShieldCheck, CheckCircle2 } from "lucide-react";
import CatalogDownloads from "../components/CatalogDownloads";
import { useLanguage } from "../context/LanguageContext";

export default function Catalogs() {
  const { isEn, t } = useLanguage();
  return (
    <div dir={isEn ? "ltr" : "rtl"} className="pt-20 min-h-screen bg-slate-50/50">
      <Helmet>
        <title>تحميل الكتالوجات الفنية المجمعة 2026 PDF | مجموعة حكيم الصناعية</title>
        <meta
          name="description"
          content="حمّل الكتالوجات الفنية الرسمية الشاملة لمجموعة حكيم الصناعية لعام 2026 بصيغة PDF: بروفايل الشركة، كتالوج قطاعات الألومنيوم 3D، عبوات التعبئة والتغليف، وشبكات مواسير البنية التحتية."
        />
        <link rel="canonical" href="https://hakim-chi.vercel.app/catalogs" />
        <meta property="og:title" content="تحميل الكتالوجات الفنية المجمعة PDF | مجموعة حكيم" />
        <meta
          property="og:description"
          content="المكتبة الفنية الرسمية لكتالوجات مجموعة حكيم 2026: مواصفات الألومنيوم، البلاستيك، والمواسير جاهزة للتحميل الفوري بصيغة PDF."
        />
        <meta property="og:url" content="https://hakim-chi.vercel.app/catalogs" />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": "المكتبة الفنية والكتالوجات المجمعة لمجموعة حكيم الصناعية",
            "url": "https://hakim-chi.vercel.app/catalogs",
            "description": "تحميل الكتالوجات الفنية والمواصفات الهندسية بصيغة PDF لقطاعات البلاستيك والألومنيوم والمواسير"
          })}
        </script>
      </Helmet>

      {/* Hero Header Section */}
      <section className="bg-gradient-to-b from-brand-blue to-slate-900 text-white py-16 sm:py-20 px-4 sm:px-6 lg:px-8 text-center relative overflow-hidden">
        {/* Subtle decorative circles */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-blue-200 text-xs font-bold mb-4"
          >
            <ArrowDownToLine size={14} className="text-blue-300" />
            <span>{t("المكتبة الفنية الرسمية · إصدارات عام 2026 المحدثة", "Official Technical Library · 2026 Editions")}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-black mb-4 tracking-tight leading-tight text-white"
          >
            {t("تحميل الكتالوجات الفنية المجمعة (PDF)", "Technical Catalogs Download (PDF)")}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-blue-100/90 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto mb-6 font-normal"
          >
            {t(
              "صفحة مخصصة للتحميل المباشر لكتالوجات ومواصفات مجموعة حكيم الصناعية؛ تشمل جداول الأوزان، المقاسات الدقيقة، أنظمة الألومنيوم، عبوات التعبئة، ومواسير البنية التحتية.",
              "Direct PDF downloads for Hakim Group technical specifications covering weights, dimensions, aluminium systems, food packaging, and infrastructure pipes."
            )}
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-blue-200"
          >
            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-emerald-400" />
              <span>{t("4 كتالوجات قطاعية شاملة", "4 Comprehensive Catalogs")}</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={15} className="text-emerald-400" />
              <span>{t("مطابقة لمعايير ISO & EN القياسية", "ISO & EN Compliant")}</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Sparkles size={15} className="text-amber-400" />
              <span>{t("ملفات PDF عالية الدقة للطباعة", "High-Res Print-Ready PDFs")}</span>
            </span>
          </motion.div>
        </div>
      </section>

      {/* Main Catalogs Grid & Downloader Component */}
      <CatalogDownloads className="bg-transparent" />
    </div>
  );
}
