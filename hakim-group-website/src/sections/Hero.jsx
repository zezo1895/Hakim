// src/sections/Hero.jsx
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  MessageCircle,
  ArrowLeft,
  Play,
  Pause,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  Factory,
  Award,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useSiteSettings } from "../context/SiteSettingsContext";

const SLIDES = [
  {
    id: "packaging",
    tag: "قطاع التعبئة والتغليف · PACKAGING SOLUTIONS",
    sector: "العبوات ومواد التعبئة",
    title: "حلول متكاملة للعبوات البلاستيكية ومواد التعبئة والتغليف",
    desc: "تصنيع وتوريد تشكيلة متكاملة من العبوات البلاستيكية، حاويات الأغذية، وحلول الكرتون ومواد التعبئة والتغليف لتلبية احتياجات كبرى شركات الأغذية والمصانع والموزعين.",
    highlight: "خامات غذائية وصناعية معتمدة وتوريد مباشر بأعلى جودة",
    image: "/hero-plastic-rv.jpg",
    fallbackImage: "/Generated Image October 13, 2026 - 3_49PM.jpg",
    categoryLink: "/products",
  },
  {
    id: "pipes",
    tag: "قطاع شبكات البنية التحتية · PIPES & FITTINGS",
    sector: "مواسير وشبكات",
    title: "أنظمة مواسير الـ PVC والـ HDPE للمشروعات الكبرى",
    desc: "خطوط سحب وبثق عملاقة لإنتاج مواسير مياه الشرب، الصرف الصحي، وشبكات الري الزراعي المتطورة، مصنعة وفق أعلى المواصفات القياسية للجودة والمتانة.",
    highlight: "معتمدة ومطابقة لمواصفات المشروعات القومية والبنية التحتية",
    image: "/hero-pipes-line.jpg",
    fallbackImage: "/Generated Image October 13, 2026 - 3_47PM.jpg",
    categoryLink: "/products?category=%D9%85%D9%88%D8%A7%D8%B3%D9%8A%D8%B1",
  },
  {
    id: "aluminium",
    tag: "قطاع سحب وتشكيل الألومنيوم · ALUMINIUM EXTRUSION",
    sector: "قطاعات الألومنيوم",
    title: "مكابس بثق وتشكيل قطاعات الألومنيوم المعمارية والصناعية",
    desc: "أفران صهر ومكابس هيدروليكية ثقيلة لتوريد قطاعات الألومنيوم عالية المتانة لواجهات الأبراج، الإنشاءات الحديثة، والتشغيل الصناعي الدقيق.",
    highlight: "سبائك 6063 معتمدة مع معالجة حرارية وتشكيلة 265 تشطيب RAL وأكسدة",
    image: "/hero-aluminium-press.jpg",
    fallbackImage: "/Generated Image October 13, 2026 - 3_42PM.jpg",
    categoryLink: "/aluminium",
  },
];

const AUTOPLAY_INTERVAL = 6000;

export default function Hero() {
  const { settings, buildWhatsAppUrl } = useSiteSettings();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const timerRef = useRef(null);

  const currentSlide = SLIDES[currentIndex];
  const whatsappHref = buildWhatsAppUrl(`أريد طلب تسعير جملة لمنتجات ${currentSlide.sector} من مجموعة حكيم`);

  useEffect(() => {
    if (isPlaying && !isHovered) {
      timerRef.current = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % SLIDES.length);
      }, AUTOPLAY_INTERVAL);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, isHovered, currentIndex]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % SLIDES.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  return (
    <section
      dir="rtl"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative min-h-[86vh] sm:min-h-[92vh] lg:min-h-[95vh] flex items-center overflow-hidden bg-slate-950 pt-28 pb-32 sm:pb-36 select-none"
    >
      {/* 1. Background image synchronized directly to currentSlide.id */}
      <AnimatePresence initial={false}>
        <motion.div
          key={currentSlide.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 z-0"
        >
          <motion.img
            src={currentSlide.image}
            onError={(e) => {
              if (
                e.currentTarget.src.indexOf(encodeURI(currentSlide.fallbackImage)) === -1 &&
                e.currentTarget.src.indexOf(currentSlide.fallbackImage) === -1
              ) {
                e.currentTarget.src = currentSlide.fallbackImage;
              }
            }}
            alt={currentSlide.title}
            initial={{ scale: shouldReduceMotion ? 1 : 1.04 }}
            animate={{ scale: 1 }}
            transition={{ duration: 6, ease: "easeOut" }}
            className="w-full h-full object-cover object-center"
          />

          {/* Strong mobile contrast overlay (390×844) + directional Siemens-style desktop overlay */}
          <div className="absolute inset-0 bg-slate-950/70 sm:bg-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-slate-950/55 sm:bg-gradient-to-l sm:from-slate-950/95 sm:via-slate-950/75 sm:to-slate-950/20" />
          <div className="absolute inset-0 hidden sm:block bg-gradient-to-t from-slate-950/85 via-transparent to-slate-950/40" />

          {/* Subtle engineering grid */}
          <div
            className="absolute inset-0 opacity-[0.035] pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />
        </motion.div>
      </AnimatePresence>

      {/* 2. Synchronized Content Block — tag, title, desc, highlight & CTA always share the exact same slide key */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-2xl lg:max-w-3xl">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentSlide.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Category Tag */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/70 backdrop-blur-md border border-white/20 text-emerald-300 mb-4 text-[11px] sm:text-sm font-semibold tracking-wide max-w-full">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span className="truncate">{currentSlide.tag}</span>
              </div>

              {/* Headline */}
              <h1 className="text-2xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.2] tracking-tight mb-4 sm:mb-5 drop-shadow">
                {currentSlide.title}
              </h1>

              {/* Description */}
              <p className="text-slate-100 text-sm sm:text-lg md:text-xl leading-relaxed mb-5 sm:mb-6 font-normal max-w-2xl">
                {currentSlide.desc}
              </p>

              {/* Highlight */}
              <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-200 font-medium mb-7">
                <ShieldCheck size={17} className="text-emerald-400 shrink-0" />
                <span>{currentSlide.highlight}</span>
              </div>

              {/* Synchronized CTAs */}
              <div className="flex flex-wrap gap-3 sm:gap-4 items-center">
                <motion.a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center gap-2 px-5 py-3 sm:px-6 sm:py-3.5 bg-brand-green hover:bg-brand-greenDark text-white font-bold text-sm sm:text-base rounded-xl shadow-lg shadow-brand-green/25 transition-all duration-200"
                >
                  <MessageCircle size={19} className="shrink-0" />
                  <span>طلب عرض سعر عبر الواتساب</span>
                </motion.a>

                <Link
                  to={currentSlide.categoryLink}
                  className="inline-flex items-center gap-2 px-5 py-3 sm:px-6 sm:py-3.5 bg-slate-900/60 hover:bg-slate-900/80 text-white border border-white/30 backdrop-blur-md font-bold text-sm sm:text-base rounded-xl transition-all duration-200 group"
                >
                  <span>تصفح منتجات {currentSlide.sector}</span>
                  <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Trust KPIs synced from site_settings */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-6 mt-9 pt-6 border-t border-white/20 max-w-xl text-slate-100">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Factory size={15} className="text-sky-300 shrink-0" />
              <span className="text-[11px] sm:text-sm font-semibold">
                {settings.kpis?.factories || 4} مصانع رئيسية
              </span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Award size={15} className="text-amber-300 shrink-0" />
              <span className="text-[11px] sm:text-sm font-semibold">خبرة منذ 1975</span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span className="text-[11px] sm:text-sm font-semibold">
                {settings.kpis?.branches || 31} فرعاً
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Glass Dock Controls — positioned safely clear of floating left buttons on mobile */}
      <div className="absolute bottom-6 sm:bottom-12 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={handleNext}
          aria-label="الشريحة التالية"
          className="w-9 h-9 rounded-full bg-slate-900/65 hover:bg-slate-900/85 backdrop-blur-md border border-white/25 text-white flex items-center justify-center transition-all duration-200 shadow-lg"
        >
          <ChevronRight size={18} />
        </button>

        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-slate-950/65 backdrop-blur-md border border-white/20 shadow-2xl">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? "إيقاف السلايدر مؤقتاً" : "تشغيل السلايدر"}
            className="text-white/90 hover:text-white transition-colors p-1 rounded-full hover:bg-white/10"
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          </button>

          <span className="w-[1px] h-3.5 bg-white/25" />

          <div className="flex items-center gap-1.5">
            {SLIDES.map((slide, index) => {
              const isActive = index === currentIndex;
              return (
                <button
                  type="button"
                  key={slide.id}
                  onClick={() => setCurrentIndex(index)}
                  aria-label={`انتقال إلى ${slide.sector}`}
                  className="relative p-1 focus:outline-none"
                >
                  <motion.div
                    animate={{
                      width: isActive ? 26 : 8,
                      backgroundColor: isActive ? "#ffffff" : "rgba(255, 255, 255, 0.4)",
                    }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="h-2 rounded-full cursor-pointer hover:bg-white/75"
                  />
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handlePrev}
          aria-label="الشريحة السابقة"
          className="w-9 h-9 rounded-full bg-slate-900/65 hover:bg-slate-900/85 backdrop-blur-md border border-white/25 text-white flex items-center justify-center transition-all duration-200 shadow-lg"
        >
          <ChevronLeft size={18} />
        </button>
      </div>
    </section>
  );
}
