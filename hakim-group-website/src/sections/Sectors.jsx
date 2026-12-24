// src/sections/Sectors.jsx
import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import pipe from "../assets/pipes2.jpg";
import al from "../assets/al2.jpg";
import plast from "../assets/plast2.jpg";
import { useLanguage } from "../context/LanguageContext";

const sectors = [
  {
    id: "plastic",
    title: "قطاع العبوات ومواد التعبئة والتغليف",
    titleEn: "Food Packaging & Containers",
    category: "عبوات وتغليف",
    tag: "بلاستيك وكرتون غذائي وصناعي",
    tagEn: "Food-Grade Plastic & Paper",
    desc: "حلول إنتاجية متكاملة للعبوات البلاستيكية، العلب، حاويات الأغذية، وحلول الكرتون ومواد التعبئة المصنعة وفق أعلى المعايير الصحية لخدمة كبرى المصانع والمطاعم والشركات.",
    descEn: "Complete manufacturing solutions for plastic containers, cups, trays, foam, and paper/kraft packaging built to certified food-safety standards.",
    ctaLabel: "استكشف كتالوج مواد التعبئة والعبوات",
    ctaLabelEn: "Explore Packaging Catalog",
    image: plast,
    alt: "حلول العبوات البلاستيكية ومواد التعبئة والتغليف من مجموعة حكيم",
  },
  {
    id: "pipes",
    title: "قطاع المواسير وشبكات البنية",
    titleEn: "Pipes & Infrastructure Networks",
    category: "مواسير",
    tag: "مشاريع وبنية تحتية",
    tagEn: "Infrastructure & Irrigation",
    desc: "مواسير وقطع شبكات الري والتغذية والصرف عالية التحمل (PVC, HDPE) المعتمدة للمشروعات القومية والإنشائية الكبرى في مصر والشرق الأوسط.",
    descEn: "Heavy-duty PVC and HDPE pipes & fittings certified for national water, drainage, and irrigation projects across Egypt and MENA.",
    ctaLabel: "استكشف كتالوج المواسير",
    ctaLabelEn: "Explore Pipes Catalog",
    image: pipe,
    alt: "مواسير وشبكات البنية التحتية من مجموعة حكيم",
  },
  {
    id: "aluminium",
    title: "قطاع الألومنيوم والقطاعات الهندسية",
    titleEn: "Aluminium Profiles & Systems",
    category: "ألومنيوم",
    tag: "إنشاءات وهندسة معمارية",
    tagEn: "Architectural Engineering",
    desc: "بروفيلات وقطاعات ألومنيوم معمارية وصناعية دقيقة تلبي متطلبات الواجهات الحديثة والمنشآت الهندسية بأعلى كفاءة ميكانيكية ومقاومة للعوامل الجوية.",
    descEn: "Precision architectural and industrial aluminium profiles engineered for modern facades and structures with 265 RAL/anodized finishes.",
    ctaLabel: "تصفح كتالوج الألومنيوم",
    ctaLabelEn: "Explore Aluminium Catalog",
    image: al,
    alt: "بروفيلات وقطاعات ألومنيوم مجموعة حكيم",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.15 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
  },
};

function SectorCard({ sector, isEn }) {
  return (
    <motion.div
      variants={cardVariants}
      className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full overflow-hidden relative"
    >
      {/* Sector Image with Smooth Zoom */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-50 dark:bg-slate-800">
        <img
          src={sector.image}
          alt={sector.alt}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
        />
        {/* Soft gradient bottom fade on image */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

        {/* Sector Tag Badge */}
        <div className={`absolute top-4 ${isEn ? "left-4" : "right-4"}`}>
          <span className="inline-block px-3 py-1 rounded-lg text-xs font-bold bg-white/95 dark:bg-slate-900/90 text-slate-800 dark:text-slate-100 shadow-sm backdrop-blur-sm border border-slate-100 dark:border-slate-700">
            {isEn ? sector.tagEn : sector.tag}
          </span>
        </div>
      </div>

      {/* Content Body */}
      <div className="p-6 sm:p-7 flex-1 flex flex-col">
        <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white group-hover:text-brand-blue dark:group-hover:text-blue-400 transition-colors mb-3">
          {isEn ? sector.titleEn : sector.title}
        </h3>

        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed mb-6 flex-1">
          {isEn ? sector.descEn : sector.desc}
        </p>

        {/* Animated Accent Line */}
        <div className="w-full h-[2px] bg-slate-100 dark:bg-slate-800 mb-5 relative overflow-hidden">
          <div className={`absolute top-0 ${isEn ? "left-0" : "right-0"} h-full w-0 group-hover:w-full bg-brand-blue transition-all duration-400 ease-out`} />
        </div>

        {/* Action Button */}
        <Link
          to={sector.id === "aluminium" ? "/aluminium" : sector.id === "plastic" ? "/products" : `/products?category=${encodeURIComponent(sector.category)}`}
          className="inline-flex items-center justify-between w-full px-4 py-3 rounded-xl text-sm font-bold text-brand-blue dark:text-blue-400 bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 group-hover:bg-brand-blue group-hover:text-white group-hover:border-brand-blue transition-all duration-200"
        >
          <span>{isEn ? sector.ctaLabelEn : sector.ctaLabel}</span>
          <ArrowLeft size={16} className={`transition-transform ${isEn ? "rotate-180 group-hover:translate-x-1" : "group-hover:-translate-x-1"}`} />
        </Link>
      </div>
    </motion.div>
  );
}

export default function Sectors() {
  const { isEn, t } = useLanguage();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const shouldReduceMotion = useReducedMotion();

  return (
    <section id="sectors" dir={isEn ? "ltr" : "rtl"} className="py-20 sm:py-28 bg-[#f8fafc] dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-18">
          <span className="section-badge">
            {t("ركائزنا الإنتاجية", "Our Core Pillars")}
          </span>
          <h2 className="section-title mb-4">
            {t("القطاعات الصناعية الرئيسية", "Key Industrial Sectors")}
          </h2>

          {/* Decorative accent line that draws in */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={inView ? { scaleX: 1 } : { scaleX: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="w-16 h-1 bg-brand-blue mx-auto rounded-full mb-5 origin-center"
          />

          <p className="section-subtitle mx-auto">
            {t(
              "منظومة تصنيع متكاملة تغطي احتياجات كبرى المؤسسات الصناعية وشركات المقاولات وتجارة الجملة عبر خطوط إنتاج حديثة ومواصفات عالمية.",
              "An integrated manufacturing ecosystem serving major industrial enterprises, contractors, and wholesale distributors with modern production lines."
            )}
          </p>
        </div>

        {/* 3 Large Sector Cards */}
        <motion.div
          ref={ref}
          variants={containerVariants}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {sectors.map((sector) => (
            <SectorCard key={sector.id} sector={sector} isEn={isEn} />
          ))}
        </motion.div>

      </div>
    </section>
  );
}