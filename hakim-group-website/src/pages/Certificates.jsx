// src/pages/Certificates.jsx
import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import { Filter, X, ShieldCheck, Award, FileText, Download, ExternalLink, CheckCircle2 } from "lucide-react";
import { API_URL } from "../config/api";
import { useLanguage } from "../context/LanguageContext";

const CATEGORY_MAP = {
  iso: "شهادات الجودة (ISO)",
  food_safety: "السلامة الغذائية",
  env_gov: "شهادات بيئية وحكومية",
};
const CATEGORY_EN = {
  "الكل": "All",
  "شهادات الجودة (ISO)": "Quality (ISO)",
  "السلامة الغذائية": "Food Safety",
  "شهادات بيئية وحكومية": "Gov. & Regulatory",
};
const ACCENTS = {
  iso: "from-brand-blue to-indigo-800",
  food_safety: "from-emerald-600 to-teal-700",
  env_gov: "from-amber-600 to-orange-700",
};

const categories = ["الكل", "شهادات الجودة (ISO)", "السلامة الغذائية", "شهادات بيئية وحكومية"];

// الشهادات الرسمية الـ 4 الموثقة من مجموعة حكيم الصناعية (بدون أي روابط Unsplash)
const certificates = [
  {
    id: "fssc-22000",
    code: "FSSC 22000",
    cat: "السلامة الغذائية",
    title: "شهادة FSSC 22000",
    subtitle: "نظام سلامة الغذاء العالمي",
    issuer: "Accredited Certification Body",
    year: "2024 – 2027",
    accent: "from-emerald-600 to-teal-700",
    description:
      "اعتماد دولي شامل لنظام إدارة سلامة الغذاء يغطي خطوط تصنيع عبوات وأغطية التغليف الغذائي، ويضمن مطابقتها لأعلى معايير المبادرة العالمية لسلامة الغذاء (GFSI).",
    pdfUrl: "https://hakimplast.com/catalogues/fssc-22000-certificate.pdf",
  },
  {
    id: "iso-22000",
    code: "ISO 22000",
    cat: "السلامة الغذائية",
    title: "شهادة ISO 22000",
    subtitle: "نظام إدارة سلامة الغذاء",
    issuer: "Accredited Certification Body",
    year: "2024",
    accent: "from-sky-600 to-brand-blue",
    description:
      "تؤكد التزام مصانع مجموعة حكيم بتطبيق متطلبات المواصفة القياسية الدولية لإدارة سلامة الغذاء في جميع مراحل التعبئة والتغليف الغذائي.",
    pdfUrl: "https://hakimplast.com/catalogues/iso-22000-certificate.pdf",
  },
  {
    id: "iso-9001",
    code: "ISO 9001",
    cat: "شهادات الجودة (ISO)",
    title: "شهادة ISO 9001",
    subtitle: "نظام إدارة الجودة",
    issuer: "Accredited Certification Body",
    year: "2024",
    accent: "from-brand-blue to-indigo-800",
    description:
      "تثبت أن نظام إدارة الجودة بالمجموعة مطابق للمعايير الدولية، وتشمل ضبط جميع مراحل الإنتاج من استقبال الخامة وحتى تسليم المنتج النهائي للعميل.",
    pdfUrl: "https://hakimplast.com/catalogues/iso-9001-certificate.pdf",
  },
  {
    id: "nfsa",
    code: "NFSA",
    cat: "شهادات بيئية وحكومية",
    title: "اعتماد NFSA",
    subtitle: "الهيئة القومية لسلامة الغذاء (مصر)",
    issuer: "الهيئة القومية لسلامة الغذاء - جمهورية مصر العربية",
    year: "2024",
    accent: "from-amber-600 to-orange-700",
    description:
      "اعتماد رسمي من الهيئة القومية لسلامة الغذاء يصرح لمصانع المجموعة بتصنيع وتوريد عبوات وأغطية التعبئة الغذائية المعتمدة داخل السوق المصري وللتصدير.",
    pdfUrl: "https://hakimplast.com/catalogues/nfsa-certificate.pdf",
  },
];

function CertificateVisual({ cert, large = false, isEn = false }) {
  return (
    <div
      className={`relative w-full h-full bg-gradient-to-br ${cert.accent} text-white flex flex-col items-center justify-center overflow-hidden ${large ? "p-10" : "p-6"}`}
    >
      {/* Subtle geometric pattern */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />
      <div className={`relative z-10 flex flex-col items-center text-center`}>
        <div className={`${large ? "w-20 h-20 mb-4" : "w-14 h-14 mb-3"} rounded-2xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center shadow-lg`}>
          <Award size={large ? 40 : 28} className="text-white" />
        </div>
        <span dir="ltr" className={`font-mono font-black tracking-wider ${large ? "text-3xl sm:text-4xl" : "text-2xl"}`}>
          {cert.code}
        </span>
        <span className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-bold">
          <CheckCircle2 size={12} />
          {isEn ? "Official Certificate · PDF" : "شهادة رسمية معتمدة · PDF"}
        </span>
      </div>
    </div>
  );
}

function CertCard({ c, onOpen, index, isEn }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      whileHover={{ y: -5, boxShadow: "0 16px 40px rgba(0,0,0,0.10)" }}
      className="card overflow-hidden flex flex-col h-full group bg-white border border-slate-200/80 rounded-2xl shadow-sm"
    >
      <button
        type="button"
        onClick={() => onOpen(c)}
        aria-label={`عرض تفاصيل ${c.title}`}
        className="relative aspect-[4/3] w-full overflow-hidden text-right cursor-pointer"
      >
        <CertificateVisual cert={c} isEn={isEn} />
      </button>

      <div dir={isEn ? "ltr" : "rtl"} className="p-5 flex flex-col flex-1">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-brand-blue text-[11px] font-semibold mb-3 w-fit">
          <ShieldCheck size={11} />
          {isEn ? (CATEGORY_EN[c.cat] || c.cat) : c.cat}
        </span>
        <h3 className="text-gray-800 font-bold text-base mb-0.5">{isEn ? (c.subtitle || c.title) : c.title}</h3>
        <p className="text-brand-green text-xs font-semibold mb-2">{isEn ? c.code : c.subtitle}</p>
        <p className="text-gray-500 text-xs leading-relaxed mb-4 flex-1">{c.description}</p>

        <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100 mt-auto">
          <button
            type="button"
            onClick={() => onOpen(c)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-blue hover:underline"
          >
            <FileText size={14} />
            <span>{isEn ? "View Details" : "معاينة التفاصيل"}</span>
          </button>
          <a
            href={c.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            download
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-blue/10 hover:bg-brand-blue hover:text-white text-brand-blue text-xs font-bold transition-colors"
          >
            <Download size={13} />
            <span>PDF</span>
          </a>
        </div>
      </div>
    </motion.div>
  );
}

export default function Certificates() {
  const { isEn, t } = useLanguage();
  const [active, setActive] = useState("الكل");
  const [selected, setSelected] = useState(null);
  const [certs, setCerts] = useState(certificates);

  useEffect(() => {
    fetch(`${API_URL}/certificates`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCerts(
            data.map((item) => ({
              id: item.id,
              code: item.code || item.title_ar,
              cat: CATEGORY_MAP[item.category] || item.category || "شهادات الجودة (ISO)",
              title: item.title_ar,
              subtitle: item.title_en || "",
              issuer: item.issuer || "مجموعة حكيم الصناعية",
              year: item.expires_at ? `${item.issued_at || ""} – ${item.expires_at}` : (item.issued_at || "2024"),
              accent: ACCENTS[item.category] || ACCENTS.iso,
              description: item.description_ar || "",
              pdfUrl: item.pdf_url || "#",
              thumbnailUrl: item.thumbnail_url || null,
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const filtered =
    active === "الكل" ? certs : certs.filter((c) => c.cat === active);

  return (
    <div dir={isEn ? "ltr" : "rtl"} className="pt-20 min-h-screen bg-gray-50">
      <Helmet>
        <title>شهادات الاعتماد والجودة الدولية | مجموعة حكيم</title>
        <meta
          name="description"
          content="استعرض شهادات FSSC 22000 و ISO 22000 و ISO 9001 واعتماد الهيئة القومية لسلامة الغذاء NFSA لمصانع مجموعة حكيم الصناعية."
        />
        <link rel="canonical" href="https://hakim-chi.vercel.app/certificates" />
        <meta property="og:title" content="شهادات الاعتماد والجودة | مجموعة حكيم" />
        <meta property="og:description" content="شهادات واعتمادات دولية ومحلية في إدارة الجودة والسلامة الغذائية." />
        <meta property="og:url" content="https://hakim-chi.vercel.app/certificates" />
      </Helmet>

      {/* Header */}
      <section className="bg-brand-blue text-white py-16 px-4 sm:px-6 lg:px-8 text-center">
        <motion.span
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="inline-block px-4 py-1 rounded-full bg-white/10 text-xs font-bold mb-4"
        >
          {t("ثقة موثّقة", "Verified Compliance")}
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="text-3xl sm:text-4xl font-black mb-3"
        >
          {t("شهاداتنا واعتماداتنا الرسمية", "Official Certificates & Approvals")}
        </motion.h1>
        <p className="text-blue-200 text-sm max-w-lg mx-auto">
          {t(
            "مجموعة الشهادات والاعتمادات الدولية والمحلية الرسمية التي تؤكد التزام مجموعة حكيم بأعلى معايير الجودة وسلامة الغذاء في كل خطوط الإنتاج.",
            "International and national certifications confirming Hakim Group's commitment to quality and food safety across every production line."
          )}
        </p>
      </section>

      <section className="py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Filter tabs */}
          <div className="flex items-center gap-2 flex-wrap mb-8">
            <Filter size={16} className="text-gray-400 shrink-0" />
            {categories.map((c) => (
              <motion.button
                type="button"
                key={c}
                onClick={() => setActive(c)}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  active === c
                    ? "bg-brand-blue text-white shadow"
                    : "bg-white text-gray-600 border border-gray-200 hover:border-brand-blue hover:text-brand-blue"
                }`}
              >
                {isEn ? (CATEGORY_EN[c] || c) : c}
              </motion.button>
            ))}
          </div>

          {/* Certificates grid */}
          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <AnimatePresence>
              {filtered.map((c, i) => (
                <CertCard key={c.id} c={c} onOpen={setSelected} index={i} isEn={isEn} />
              ))}
            </AnimatePresence>
          </motion.div>

          {filtered.length === 0 && (
            <p className="text-center text-gray-400 text-sm mt-10">
              {t("لا توجد شهادات في هذا التصنيف حالياً.", "No certificates in this category yet.")}
            </p>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl overflow-hidden max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl"
            >
              <div className="relative h-52 sm:h-60 shrink-0">
                <CertificateVisual cert={selected} large />
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="absolute top-3 left-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow"
                  aria-label="إغلاق"
                >
                  <X size={18} className="text-gray-700" />
                </button>
              </div>
              <div dir="rtl" className="p-6 overflow-y-auto">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-brand-blue text-[11px] font-semibold mb-3 w-fit">
                  <ShieldCheck size={11} />
                  {selected.cat}
                </span>
                <h3 className="text-gray-800 font-extrabold text-xl mb-1">{selected.title}</h3>
                <p className="text-brand-green text-sm font-semibold mb-3">{selected.subtitle}</p>
                <p className="text-gray-600 text-sm leading-relaxed mb-5">{selected.description}</p>

                <div className="flex flex-wrap items-center gap-3 mb-5">
                  <a
                    href={selected.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-blueDark text-white text-sm font-bold transition-colors"
                  >
                    <ExternalLink size={15} />
                    <span>فتح الشهادة (PDF)</span>
                  </a>
                  <a
                    href={selected.pdfUrl}
                    download
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 hover:border-brand-blue text-slate-700 hover:text-brand-blue text-sm font-bold transition-colors"
                  >
                    <Download size={15} />
                    <span>تحميل الملف</span>
                  </a>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-400 border-t border-gray-100 pt-3">
                  <span>الجهة المُصدِرة: {selected.issuer}</span>
                  <span dir="ltr" className="font-mono">{selected.year}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
