// src/pages/About.jsx
import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Award, Target, Eye, Quote, X, Factory, MapPin, Users, Globe, Maximize2 } from "lucide-react";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { useLanguage } from "../context/LanguageContext";
import { API_URL } from "../config/api";

import meeting1 from "../assets/photo_1_2026-06-28_23-56-18.jpg";
import chairmanWithMinister from "../assets/photo_2_2026-06-28_23-56-18.jpg";
import meeting2 from "../assets/photo_3_2026-06-28_23-56-18.jpg";

const values = [
  { icon: Award, title: "الجودة أولاً", titleEn: "Quality First", text: "نلتزم بأعلى معايير الجودة والسلامة الغذائية في كل منتج.", textEn: "Committed to the highest quality and food safety standards." },
  { icon: Target, title: "الابتكار المستمر", titleEn: "Continuous Innovation", text: "نستثمر في التقنيات الحديثة لتقديم حلول أفضل لعملائنا.", textEn: "Investing in modern lines for better industrial solutions." },
  { icon: Eye, title: "الشفافية والثقة", titleEn: "Transparency & Trust", text: "نبني علاقات طويلة الأمد قائمة على الصدق والوضوح.", textEn: "Building long-term partnerships based on clarity." },
  { icon: CheckCircle2, title: "الالتزام بالمواعيد", titleEn: "On-Time Delivery", text: "نحترم جدول التسليم ونعتبره عقداً ثانياً مع العميل.", textEn: "Respecting every delivery schedule as a core promise." },
];

const DEFAULT_TIMELINE = [
  { year: "1975", desc_ar: "التأسيس في مصر: بدء تصنيع بلاستيك البوليستيرين (PS) لخدمة السوق المحلي تحت اسم حكيم مصر باكو.", desc_en: "Founded in Egypt: launched polystyrene (PS) manufacturing under Hakim Misr Paco." },
  { year: "1985", desc_ar: "توسعة خطوط الإنتاج وتطوير القدرات الصناعية.", desc_en: "Expanded production lines and industrial manufacturing capabilities." },
  { year: "1995", desc_ar: "دخول قطاعات صناعية جديدة لتغطية احتياجات السوق.", desc_en: "Entered new industrial sectors to serve broader market demand." },
  { year: "2000", desc_ar: "توسع شبكة الفروع وبدء التصدير للأسواق الإقليمية.", desc_en: "Expanded branch network and initiated regional export operations." },
  { year: "2010", desc_ar: "تحديث المصانع ورفع الطاقة الإنتاجية بالعاشر من رمضان.", desc_en: "Modernized factories and scaled output in 10th of Ramadan City." },
  { year: "2020", desc_ar: "الاعتمادات الدولية والتوسع الحديث في الألومنيوم والتغليف.", desc_en: "Achieved global certifications and expanded into aluminium & advanced packaging." },
];

const DEFAULT_FOUNDERS = {
  ar: "الجودة ليست مجرد قسم داخل المصنع — إنها الأساس الذي نبني عليه كل منتج. نصنّع بهدف، نُسلّم بانضباط، وننمو بثقة عملائنا.",
  en: "Quality is not a department — it is the foundation of everything we produce. We manufacture with purpose, deliver with discipline, and grow through trust.",
  signature: "أحمد ومحمد حكيم (Ahmed & Mohamed Hakim) — المؤسسان والمديران التنفيذيان",
  signature_en: "Ahmed & Mohamed Hakim — Founders & Managing Directors",
};

export default function About() {
  const { settings } = useSiteSettings();
  const { isEn, t } = useLanguage();
  const [selectedImg, setSelectedImg] = useState(null);
  const [timeline, setTimeline] = useState(DEFAULT_TIMELINE);
  const [founders, setFounders] = useState(DEFAULT_FOUNDERS);

  useEffect(() => {
    fetch(`${API_URL}/manufacturing`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.timeline?.length) setTimeline(data.timeline);
        if (data?.founders_message?.ar) setFounders(data.founders_message);
      })
      .catch(() => {});
  }, []);

  const kpis = settings.kpis || {};
  const stats = [
    { icon: Factory, label: t("مصانع بالعاشر من رمضان", "Factories (10th of Ramadan)"), value: String(kpis.factories || 4) },
    { icon: MapPin, label: t("فرعاً ومعرضاً", "Branches & Showrooms"), value: String(kpis.branches || 31) },
    { icon: Users, label: t("عميل وشريك نجاح", "Clients & Partners"), value: `${Number(kpis.clients || 4000).toLocaleString()}+` },
    { icon: Globe, label: t("سوق تصدير", "Export Markets"), value: `${kpis.export_markets || 25}+` },
    { icon: Maximize2, label: t("مساحة إنتاجية (م²)", "Production Area (m²)"), value: Number(kpis.area_sqm || 255000).toLocaleString() },
  ];

  return (
    <div dir={isEn ? "ltr" : "rtl"} className="pt-20">
      <Helmet>
        <title>{t("عن مجموعة حكيم الصناعية | ريادة صناعية منذ 1975", "About Hakim Group | Industrial Excellence Since 1975")}</title>
        <meta
          name="description"
          content="تعرف على تاريخ ومسيرة مجموعة حكيم الصناعية منذ عام 1975، 4 مصانع بالعاشر من رمضان، 31 فرعاً، وأكثر من 4000 عميل."
        />
        <link rel="canonical" href="https://hakim-chi.vercel.app/about" />
        <meta property="og:title" content="عن مجموعة حكيم الصناعية | 50 عاماً من الريادة" />
        <meta property="og:url" content="https://hakim-chi.vercel.app/about" />
      </Helmet>

      {/* Hero Section */}
      <section className="bg-brand-blue text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inline-block px-4 py-1 rounded-full bg-white/10 text-xs font-bold mb-5">
            {t("تأسست عام 1975 · 50+ عاماً من الخبرة", "Founded 1975 · 50+ Years of Excellence")}
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-3xl sm:text-4xl font-black mb-5">
            {t("قصة نجاح تمتد لأكثر من 50 عاماً", "A Legacy of Over 50 Years")}
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-blue-200 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            {t(
              `نخدم أكثر من ${Number(kpis.clients || 4000).toLocaleString()} عميل عبر ${kpis.factories || 4} مصانع رئيسية بالعاشر من رمضان و${kpis.branches || 31} فرعاً ومعرضاً في مصر.`,
              `Serving over ${Number(kpis.clients || 4000).toLocaleString()} clients across ${kpis.factories || 4} factories in 10th of Ramadan City and ${kpis.branches || 31} branches nationwide.`
            )}
          </motion.p>
        </div>
      </section>

      {/* Unified Facts KPI Strip */}
      <section className="py-10 px-4 bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="bg-slate-50 rounded-2xl border border-slate-200/70 p-4 text-center">
                <Icon size={20} className="text-brand-blue mx-auto mb-2" />
                <div dir="ltr" className="text-2xl font-black font-mono text-slate-900">{s.value}</div>
                <div className="text-xs font-semibold text-slate-500 mt-1">{s.label}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Founders Message */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-50">
        <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-10 shadow-sm text-center">
          <Quote size={42} className="text-brand-green mx-auto mb-4 opacity-40" />
          <p className="text-gray-800 text-lg sm:text-xl font-bold leading-relaxed mb-4">
            «{isEn ? founders.en : founders.ar}»
          </p>
          <p className="text-brand-blue text-xs sm:text-sm font-bold">{isEn ? (founders.signature_en || "Ahmed & Mohamed Hakim — Founders & Managing Directors") : founders.signature}</p>
        </div>
      </section>

      {/* Chairman & Official Meetings */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <span className="section-badge">{t("قيادة الشركة", "Leadership")}</span>
            <h2 className="section-title">{t("رئيس مجلس الإدارة", "Chairman & Executive Leadership")}</h2>
          </div>

          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} onClick={() => setSelectedImg(chairmanWithMinister)} className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden shadow-2xl cursor-pointer group bg-gray-50">
              <img src={chairmanWithMinister} alt="المهندس أحمد عبد الحكيم هاشم مع وزير العمل" className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500" />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent p-6 sm:p-8">
                <h3 className="text-white text-2xl font-bold mb-1">{t("المهندس أحمد عبد الحكيم هاشم", "Eng. Ahmed Abdel Hakim Hashem")}</h3>
                <p className="text-blue-200 text-sm font-medium">{t("مع معالي وزير العمل محمد جبران", "With H.E. Minister of Labor Mohamed Gebran")}</p>
              </div>
            </motion.div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div onClick={() => setSelectedImg(meeting1)} className="cursor-pointer group">
                <div className="relative aspect-video rounded-2xl overflow-hidden shadow-md mb-2.5 bg-gray-50">
                  <img src={meeting1} alt="اجتماع عمل رسمي لتطوير الصناعة" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <h4 className="font-bold text-sm">{t("اجتماع عمل رسمي", "Official Business Meeting")}</h4>
              </div>
              <div onClick={() => setSelectedImg(meeting2)} className="cursor-pointer group">
                <div className="relative aspect-video rounded-2xl overflow-hidden shadow-md mb-2.5 bg-gray-50">
                  <img src={meeting2} alt="لقاء استراتيجي لتعزيز الشراكات" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <h4 className="font-bold text-sm">{t("لقاء استراتيجي", "Strategic Partnership Meeting")}</h4>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Timeline 1975-2020 */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <span className="section-badge">{t("رحلتنا", "Our Journey")}</span>
            <h2 className="section-title">{t("محطات تاريخية (1975–2020)", "Milestones (1975–2020)")}</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {timeline.map((item) => (
              <div key={item.year} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                <span dir="ltr" className="text-2xl font-black font-mono text-brand-blue block mb-2">{item.year}</span>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">{isEn ? (item.desc_en || DEFAULT_TIMELINE.find((d) => d.year === String(item.year))?.desc_en || item.desc_ar) : item.desc_ar}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <span className="section-badge">{t("قيمنا", "Our Values")}</span>
            <h2 className="section-title">{t("ما الذي يميزنا؟", "What Sets Us Apart")}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => {
              const Icon = v.icon;
              return (
                <motion.div key={v.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="card p-6 text-center bg-slate-50 rounded-2xl border border-slate-200/70">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-4">
                    <Icon size={24} className="text-brand-blue" />
                  </div>
                  <h3 className="font-bold text-gray-800 mb-2">{isEn ? v.titleEn : v.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{isEn ? v.textEn : v.text}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedImg && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedImg(null)} className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 sm:p-6 backdrop-blur-sm cursor-zoom-out">
            <button type="button" onClick={() => setSelectedImg(null)} aria-label="إغلاق معاينة الصورة" className="absolute top-6 left-6 text-white/80 hover:text-white transition-colors p-2 bg-white/10 rounded-full">
              <X size={24} />
            </button>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="max-w-5xl max-h-[85vh] rounded-2xl overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <img src={selectedImg} alt="معاينة الصورة الرسمية" className="w-full h-auto max-h-[85vh] object-contain cursor-default" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
