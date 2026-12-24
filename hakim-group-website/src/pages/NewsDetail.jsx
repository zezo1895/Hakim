// src/pages/NewsDetail.jsx
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Calendar, ArrowRight } from "lucide-react";
import { API_URL } from "../config/api";

const FALLBACK_MAP = {
  "minister-of-industry-visit-2024": {
    category: "إنجاز",
    title_ar: "زيارة وزير الصناعة لمصانع مجموعة حكيم",
    body_ar: "استضافت مصانع مجموعة حكيم الصناعية بمدينة العاشر من رمضان السيد وزير الصناعة في جولة تفقدية لاستعراض أحدث خطوط الإنتاج، حجم الاستثمارات، معايير الجودة العالمية، ودور المجموعة في دعم التصنيع المحلي والتصدير لأكثر من 25 سوقاً.",
    published_at: "2024-11-26",
  },
  "nfsa-fssc-22000-certifications-2024": {
    category: "شهادات",
    title_ar: "الحصول على شهادتي NFSA وFSSC 22000",
    body_ar: "أعلنت مجموعة حكيم الصناعية نجاحها في الحصول على اعتماد الهيئة القومية لسلامة الغذاء (NFSA) وشهادة FSSC 22000 العالمية، تأكيداً لالتزامها التام بتطبيق أعلى معايير سلامة الغذاء والامتثال الدولي في كافة خطوط إنتاج العبوات.",
    published_at: "2024-12-15",
  },
  "pack-expo-chicago-2026": {
    category: "معارض",
    title_ar: "المشاركة في معرض PACK EXPO Chicago 2026",
    body_ar: "تشارك مجموعة حكيم الصناعية في فعاليات معرض PACK EXPO Chicago 2026 لاستعراض أحدث حلول التعبئة والتغليف الغذائي وقدراتها التصنيعية المتقدمة أمام كبرى الشركات العالمية والمستوردين.",
    published_at: "2025-10-18",
  },
};

export default function NewsDetail() {
  const { slug } = useParams();
  const [article, setArticle] = useState(FALLBACK_MAP[slug] || null);

  useEffect(() => {
    fetch(`${API_URL}/news/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (data && data.title_ar) setArticle(data); })
      .catch(() => {});
  }, [slug]);

  if (!article) {
    return (
      <div dir="rtl" className="pt-28 pb-20 text-center">
        <p className="text-slate-500 mb-4">الخبر غير موجود.</p>
        <Link to="/news" className="text-brand-blue font-bold hover:underline">العودة للأخبار</Link>
      </div>
    );
  }

  return (
    <div dir="rtl" className="pt-20 min-h-screen bg-slate-50">
      <Helmet>
        <title>{article.title_ar} | مجموعة حكيم الصناعية</title>
        <meta name="description" content={article.excerpt_ar || article.body_ar?.slice(0, 150)} />
      </Helmet>

      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <Link to="/news" className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-blue mb-6 hover:underline">
          <ArrowRight size={14} /> العودة للأخبار
        </Link>
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="px-3 py-1 rounded-full bg-blue-50 text-brand-blue font-bold">{article.category}</span>
            <span dir="ltr" className="inline-flex items-center gap-1 font-mono text-slate-400">
              <Calendar size={13} /> {article.published_at}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">{article.title_ar}</h1>
          {article.cover_url && (
            <img src={article.cover_url} alt={article.title_ar} className="w-full rounded-2xl max-h-96 object-cover" />
          )}
          <div className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
            {article.body_ar}
          </div>
        </div>
      </article>
    </div>
  );
}
