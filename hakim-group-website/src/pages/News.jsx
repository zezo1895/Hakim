// src/pages/News.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Calendar, ArrowLeft, Newspaper } from "lucide-react";
import { API_URL } from "../config/api";

const FALLBACK_NEWS = [
  {
    slug: "minister-of-industry-visit-2024",
    category: "إنجاز",
    title_ar: "زيارة وزير الصناعة لمصانع مجموعة حكيم",
    excerpt_ar: "استضافة وزير الصناعة لاستعراض حجم الإنتاج ومعايير الجودة والتصنيع المحلي.",
    published_at: "2024-11-26",
  },
  {
    slug: "nfsa-fssc-22000-certifications-2024",
    category: "شهادات",
    title_ar: "الحصول على شهادتي NFSA وFSSC 22000",
    excerpt_ar: "تعزيز الالتزام بسلامة الغذاء والامتثال الدولي في جميع خطوط التغليف الغذائي.",
    published_at: "2024-12-15",
  },
  {
    slug: "pack-expo-chicago-2026",
    category: "معارض",
    title_ar: "المشاركة في معرض PACK EXPO Chicago 2026",
    excerpt_ar: "استعراض أحدث حلول التغليف الغذائي والقدرات التصنيعية أمام السوق العالمي بشيكاغو.",
    published_at: "2025-10-18",
  },
];

export default function News() {
  const [items, setItems] = useState(FALLBACK_NEWS);

  useEffect(() => {
    fetch(`${API_URL}/news`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (Array.isArray(data) && data.length > 0) setItems(data); })
      .catch(() => {});
  }, []);

  return (
    <div dir="rtl" className="pt-20 min-h-screen bg-slate-50">
      <Helmet>
        <title>الأخبار والمشاريع والمعارض | مجموعة حكيم الصناعية</title>
        <meta name="description" content="تابع أحدث أخبار ومشاركات ومعارض وشهادات مجموعة حكيم الصناعية." />
        <link rel="canonical" href="https://hakim-chi.vercel.app/news" />
      </Helmet>

      <section className="bg-brand-blue text-white py-14 px-4 text-center">
        <h1 className="text-3xl sm:text-4xl font-black mb-2">الأخبار والمشاريع</h1>
        <p className="text-blue-200 text-sm max-w-lg mx-auto">أبرز الإنجازات والاعتمادات والمشاركات الدولية لمجموعة حكيم الصناعية.</p>
      </section>

      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((n, i) => (
            <motion.article
              key={n.slug}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-lg transition-all overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/10] bg-gradient-to-br from-brand-blue to-slate-900 flex items-center justify-center relative overflow-hidden">
                {n.cover_url ? (
                  <img src={n.cover_url} alt={n.title_ar} className="w-full h-full object-cover" />
                ) : (
                  <Newspaper size={40} className="text-white/40" />
                )}
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 text-brand-blue text-[11px] font-bold">
                  {n.category}
                </span>
              </div>
              <div className="p-5 flex flex-col flex-1">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-2">
                  <Calendar size={13} />
                  <span dir="ltr" className="font-mono">{n.published_at}</span>
                </div>
                <h2 className="font-bold text-slate-900 text-base mb-2 leading-snug">{n.title_ar}</h2>
                <p className="text-slate-500 text-xs leading-relaxed mb-4 flex-1">{n.excerpt_ar}</p>
                <Link to={`/news/${n.slug}`} className="mt-auto inline-flex items-center gap-1.5 text-xs font-bold text-brand-blue hover:underline">
                  <span>اقرأ التفاصيل</span>
                  <ArrowLeft size={14} />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </section>
    </div>
  );
}
