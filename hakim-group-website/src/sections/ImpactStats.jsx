// src/sections/ImpactStats.jsx
import { useRef, useState, useEffect } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useLanguage } from "../context/LanguageContext";

const impactStats = [
  { value: 2500, suffix: "+", label: "كوادر وفنيين مدربين", labelEn: "Skilled Staff & Engineers", desc: "فريق هندسي وتشغيلي بمعايير عالمية", descEn: "Engineering & operations team to global standards" },
  { value: 250,  suffix: "K+", label: "طن طاقة إنتاجية سنوية", labelEn: "Tons Annual Capacity", desc: "تغطي متطلبات السوق المحلي والإقليمي", descEn: "Serving local and regional demand" },
  { value: 50,   suffix: "K+", label: "طن صادرات صناعية سنوياً", labelEn: "Tons Annual Exports", desc: "نصل بمنتجاتنا لأكثر من 25 سوقاً", descEn: "Exporting to 25+ international markets" },
];

function useCounter(target, isInView, shouldReduceMotion, duration = 1800) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    if (shouldReduceMotion) {
      setCount(target);
      return;
    }

    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [isInView, target, duration, shouldReduceMotion]);

  return count;
}

function ImpactItem({ s, isInView, shouldReduceMotion, index, isEn }) {
  const count = useCounter(s.value, isInView, shouldReduceMotion);

  return (
    <motion.div
      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 24 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.15, ease: [0.22, 1, 0.36, 1] }}
      className="flex-1 flex flex-col items-center text-center px-6 py-8 relative"
    >
      {/* Thin divider line */}
      {index < impactStats.length - 1 && (
        <div className={`hidden sm:block absolute ${isEn ? "right-0" : "left-0"} top-1/2 -translate-y-1/2 w-px h-16 bg-slate-200 dark:bg-slate-700`} />
      )}

      <div className="font-black text-brand-blue dark:text-blue-400 text-4xl sm:text-5xl lg:text-6xl mb-3 tabular-nums tracking-tight">
        {count.toLocaleString(isEn ? "en-US" : "ar-EG")}
        <span className="text-brand-green mr-1 ml-1">{s.suffix}</span>
      </div>

      <h3 className="text-slate-900 dark:text-white text-base sm:text-lg font-bold mb-1">
        {isEn ? s.labelEn : s.label}
      </h3>

      <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm max-w-xs font-normal">
        {isEn ? s.descEn : s.desc}
      </p>
    </motion.div>
  );
}

export default function ImpactStats() {
  const { isEn, t } = useLanguage();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      ref={ref}
      dir={isEn ? "ltr" : "rtl"}
      className="py-18 sm:py-24 bg-white dark:bg-slate-900 border-y border-slate-200/80 dark:border-slate-800"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <span className="section-badge">
            {t("حجم التأثير والقدرة الإنتاجية", "Industrial Scale & Capacity")}
          </span>
          <h2 className="section-title mb-3">
            {t("طاقات تصنيعية تخدم الاقتصاد الوطني", "Manufacturing Power Driving Growth")}
          </h2>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={inView ? { scaleX: 1 } : { scaleX: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="w-16 h-1 bg-brand-blue mx-auto rounded-full origin-center"
          />
        </div>

        {/* Stats Grid on Light/Dark Card */}
        <div className="bg-[#f8fafc] dark:bg-slate-950 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row divide-y sm:divide-y-0 divide-slate-200 dark:divide-slate-800">
            {impactStats.map((s, i) => (
              <ImpactItem
                key={s.label}
                s={s}
                isInView={inView}
                shouldReduceMotion={shouldReduceMotion}
                index={i}
                isEn={isEn}
              />
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
