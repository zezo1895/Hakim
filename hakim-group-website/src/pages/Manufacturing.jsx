// src/pages/Manufacturing.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Factory, ShieldCheck, CheckCircle2, ArrowLeft } from "lucide-react";
import { API_URL } from "../config/api";

const FALLBACK = {
  sectors: [
    { name_ar: "التغليف الغذائي (Food Packaging)", materials: "PP, PS, PET + الفوم والورق/الكرافت", applications: "أكواب، أغطية، أطباق، علب، جالونات، أشكال وطباعة مخصصة." },
    { name_ar: "المواسير البلاستيكية (Pipes & Fittings)", materials: "PVC, HDPE", applications: "مياه شرب، صرف صحي، ري زراعي، تجهيزات صناعية بجميع الأقطار." },
    { name_ar: "قطاعات الألومنيوم (Aluminum Profiles)", materials: "سبائك معمارية وصناعية 6063", applications: "نوافذ، أبواب، واجهات Curtain Walls، مطابخ، أنودايز وبودر كوتنج." },
  ],
  processes: [
    { key: "thermoforming", title_ar: "التشكيل الحراري (Thermoforming)", desc_ar: "تشكيل ألواح PET/PP/PS بدقة عالية لعبوات الغذاء." },
    { key: "extrusion", title_ar: "البثق والسحب (Extrusion)", desc_ar: "خطوط سحب المواسير ومكابس بثق قطاعات الألومنيوم." },
    { key: "printing", title_ar: "الطباعة والتشطيب (Printing & Finishing)", desc_ar: "طباعة مخصصة للعبوات + دهان بودر كوتنج/أنودايز." },
    { key: "packaging", title_ar: "التعبئة والتوزيع (Packaging & Distribution)", desc_ar: "تغليف كرتوني آمن وشبكة توزيع تغطي 31 فرعاً." },
  ],
  qc_steps: [
    { num: 1, title_ar: "فحص الخامات الواردة", desc_ar: "اختبار المواد الخام قبل دخولها خط الإنتاج." },
    { num: 2, title_ar: "الفحص أثناء التشغيل", desc_ar: "مراقبة مستمرة لمعايير الجودة في كل مرحلة تصنيع." },
    { num: 3, title_ar: "فحص الأبعاد والمقاسات", desc_ar: "قياسات دقيقة للتأكد من مطابقة المواصفات الهندسية." },
    { num: 4, title_ar: "الفحص البصري والتشطيب", desc_ar: "التحقق من جودة السطح والطباعة والشكل النهائي." },
    { num: 5, title_ar: "فحص التعبئة والتغليف", desc_ar: "مراجعة حماية الكراتين وسلامة الملصقات قبل الشحن." },
    { num: 6, title_ar: "التتبع برقم التشغيلة", desc_ar: "تعريف كامل للباتش وسجلات تتبع الجودة." },
  ],
  custom_steps: [
    { num: 1, title_ar: "إرسال المتطلبات", desc_ar: "المواصفات، الأبعاد، السمك، الكمية، والجدول الزمني." },
    { num: 2, title_ar: "التصميم والمراجعة", desc_ar: "مطابقة الخامة، الطباعة، وعينة هندسية 3D عند اللزوم." },
    { num: 3, title_ar: "التصنيع والتوريد", desc_ar: "إنتاج بكميات تجارية مع حساب مدير مبيعات مخصص." },
  ],
  timeline: [
    { year: "1975", desc_ar: "التأسيس في مصر: بدء تصنيع بلاستيك البوليستيرين (PS) تحت اسم حكيم مصر باكو." },
    { year: "1985", desc_ar: "توسعة خطوط الإنتاج وتطوير القدرات الصناعية." },
    { year: "1995", desc_ar: "دخول قطاعات صناعية جديدة لتغطية احتياجات السوق." },
    { year: "2000", desc_ar: "توسع شبكة الفروع وبدء التصدير للأسواق الإقليمية." },
    { year: "2010", desc_ar: "تحديث المصانع ورفع الطاقة الإنتاجية بالعاشر من رمضان." },
    { year: "2020", desc_ar: "الاعتمادات الدولية والتوسع الحديث في الألومنيوم والتغليف." },
  ],
  founders_message: {
    ar: "الجودة ليست مجرد قسم داخل المصنع — إنها الأساس الذي نبني عليه كل منتج. نصنّع بهدف، نُسلّم بانضباط، وننمو بثقة عملائنا.",
    signature: "أحمد ومحمد حكيم — المؤسسان والمديران التنفيذيان",
  },
};

export default function Manufacturing() {
  const [data, setData] = useState(FALLBACK);
  const [activeProcess, setActiveProcess] = useState(0);

  useEffect(() => {
    fetch(`${API_URL}/manufacturing`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && d.processes) setData(d); })
      .catch(() => {});
  }, []);

  const currentProc = data.processes?.[activeProcess] || data.processes?.[0];

  return (
    <div dir="rtl" className="pt-20 min-h-screen bg-slate-50">
      <Helmet>
        <title>قدرات التصنيع والجودة | مجموعة حكيم الصناعية</title>
        <meta name="description" content="تعرف على قدرات التصنيع في مصانع مجموعة حكيم الـ 4، العمليات الإنتاجية، ومراحل مراقبة الجودة الـ 6." />
        <link rel="canonical" href="https://hakim-chi.vercel.app/manufacturing" />
      </Helmet>

      <section className="bg-brand-blue text-white py-16 px-4 text-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-bold mb-3">
          <Factory size={14} /> 4 مصانع رئيسية بالعاشر من رمضان
        </span>
        <h1 className="text-3xl sm:text-4xl font-black mb-3">قدرات التصنيع ومراقبة الجودة</h1>
        <p className="text-blue-200 text-sm max-w-2xl mx-auto">منظومة إنتاج متكاملة تغطي البلاستيك، المواسير، وقطاعات الألومنيوم وفق أعلى المعايير العالمية.</p>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-14">
        {/* 4 Core Processes Tabs */}
        <section>
          <h2 className="text-2xl font-black text-slate-900 mb-5">العمليات التصنيعية الرئيسية</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {(data.processes || []).map((p, i) => (
              <button
                type="button"
                key={p.key || i}
                onClick={() => setActiveProcess(i)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                  activeProcess === i ? "bg-brand-blue text-white shadow" : "bg-white border border-slate-200 text-slate-700"
                }`}
              >
                {p.title_ar}
              </button>
            ))}
          </div>
          {currentProc && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
              <h3 className="text-lg font-bold text-brand-blue mb-2">{currentProc.title_ar}</h3>
              <p className="text-slate-600 text-sm leading-relaxed">{currentProc.desc_ar}</p>
            </div>
          )}
        </section>

        {/* 6 QC Steps */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <ShieldCheck size={22} className="text-emerald-600" />
            <h2 className="text-2xl font-black text-slate-900">مراحل مراقبة الجودة والاختبار الـ 6</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(data.qc_steps || []).map((s) => (
              <div key={s.num} className="bg-white rounded-2xl border border-slate-200/80 p-5">
                <span className="inline-flex w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 font-black items-center justify-center text-sm mb-3">{s.num}</span>
                <h3 className="font-bold text-slate-900 text-sm mb-1.5">{s.title_ar}</h3>
                <p className="text-slate-500 text-xs leading-relaxed">{s.desc_ar}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Custom B2B Orders */}
        <section className="bg-gradient-to-l from-brand-blue to-slate-900 text-white rounded-3xl p-8">
          <h2 className="text-2xl font-black mb-5">خطوات طلب التصنيع المخصص (B2B)</h2>
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            {(data.custom_steps || []).map((s) => (
              <div key={s.num} className="bg-white/10 backdrop-blur rounded-2xl p-5 border border-white/15">
                <div className="flex items-center gap-2 font-black text-emerald-300 mb-2">
                  <CheckCircle2 size={18} /> خطوة {s.num}
                </div>
                <h3 className="font-bold text-base mb-1">{s.title_ar}</h3>
                <p className="text-blue-100 text-xs leading-relaxed">{s.desc_ar}</p>
              </div>
            ))}
          </div>
          <Link to="/contact" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-green hover:bg-brand-greenDark text-white text-sm font-bold transition">
            <span>اطلب تصنيعاً خاصاً</span>
            <ArrowLeft size={16} />
          </Link>
        </section>

        {/* Timeline 1975-2020 */}
        <section>
          <h2 className="text-2xl font-black text-slate-900 mb-5">رحلة مجموعة حكيم (1975–2020)</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(data.timeline || []).map((t) => (
              <div key={t.year} className="bg-white rounded-2xl border border-slate-200/80 p-5">
                <span dir="ltr" className="text-xl font-black font-mono text-brand-blue block mb-1.5">{t.year}</span>
                <p className="text-slate-600 text-xs leading-relaxed">{t.desc_ar}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Founders Message */}
        {data.founders_message?.ar && (
          <section className="bg-white rounded-3xl border border-slate-200/80 p-8 text-center max-w-3xl mx-auto shadow-sm">
            <p className="text-lg sm:text-xl font-bold text-slate-800 leading-relaxed mb-4">
              «{data.founders_message.ar}»
            </p>
            <p className="text-xs font-bold text-brand-blue">{data.founders_message.signature}</p>
          </section>
        )}
      </div>
    </div>
  );
}
