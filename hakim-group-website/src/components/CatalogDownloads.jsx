// src/components/CatalogDownloads.jsx
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSiteSettings } from "../context/SiteSettingsContext";
import {
  FileText,
  Download,
  Eye,
  CheckCircle2,
  BookOpen,
  Package,
  Box,
  ShieldCheck,
  Building2,
  Search,
  MessageCircle,
  ExternalLink,
  X,
  FileCheck2,
  Sparkles,
  ArrowDownToLine,
  SlidersHorizontal
} from "lucide-react";

export const CATALOGS = [
  {
    id: "corporate-profile",
    category: "corporate",
    categoryLabel: "بروفايل المجموعة",
    title: "البروفايل التعريفي الشامل لمجموعة حكيم 2026",
    subtitle: "50 عاماً من الريادة الصناعية والتصنيع المتطور وفق أعلى معايير الجودة العالمية",
    icon: Building2,
    gradient: "from-blue-700 via-indigo-800 to-slate-900",
    badgeColor: "bg-blue-50 text-brand-blue border-blue-200",
    pdfUrl: "/catalogs/hakim-group-corporate-profile.pdf",
    fileName: "Hakim-Group-Corporate-Profile-2026.pdf",
    pages: "28 صفحة",
    size: "4.8 MB",
    version: "إصدار 2026 المحدث",
    iso: "ISO 9001:2015 · ISO 22000",
    description: "مرجع شامل يوثق مسيرة مجموعة حكيم منذ عام 1975، ويستعرض الطاقة الإنتاجية لمجمعات مصانع العاشر من رمضان، الشهادات الدولية، وقائمة كبرى المشروعات القومية والتصديرية.",
    highlights: [
      "تاريخ ونشأة المجموعة والرؤية المستقبلية للتوسع الصناعي",
      "الطاقات الإنتاجية لمجمعات العاشر من رمضان والتقنيات المستخدمة",
      "اعتمادات الجودة والسلامة الغذائية والأيزو وشهادات التصدير",
      "سابقة الأعمال والشراكات مع كبرى الشركات والمشروعات القومية"
    ],
    toc: [
      "الفصل الأول: كلمة رئيس مجلس الإدارة والرؤية الاستراتيجية 2030",
      "الفصل الثاني: البنية التحتية ومجمعات التصنيع بالعاشر من رمضان",
      "الفصل الثالث: منظومة الجودة الشاملة ومختبرات الفحص والرقابة",
      "الفصل الرابع: القطاعات الإنتاجية الثلاثة وسلاسل الإمداد",
      "الفصل الخامس: المسؤولية المجتمعية والمبادرات البيئية والتدوير",
      "الفصل السادس: شبكة التوزيع المحلية ومنافذ التصدير الإقليمية"
    ]
  },
  {
    id: "aluminium-catalog",
    category: "aluminium",
    categoryLabel: "قطاع الألومنيوم 3D",
    title: "كتالوج قطاعات وبروفيلات الألومنيوم الهندسية المعمارية",
    subtitle: "أنظمة المفصلي والجرار والواجهات (Curtain Walls) مع جدول ألوان RAL والوزن الهندسي",
    icon: Box,
    gradient: "from-slate-800 via-blue-900 to-indigo-950",
    badgeColor: "bg-slate-100 text-slate-800 border-slate-300",
    pdfUrl: "/catalogs/hakim-aluminium-profiles-catalog.pdf",
    fileName: "Hakim-Aluminium-Profiles-Catalog-2026.pdf",
    pages: "42 صفحة",
    size: "6.2 MB",
    version: "إصدار العمارة 2026",
    iso: "Qualicoat · EN 12020-2",
    description: "دليل المهندسين والاستشاريين والمصنعين لقطاعات وبروفيلات الألومنيوم؛ يتضمن الأبعاد الدقيقة، عزوم القصور الذاتي (Ix, Iy)، تشطيبات الأنودة والدهان الإلكتروستاتيكي بدرجات RAL.",
    highlights: [
      "أنظمة الأبواب والشبابيك المعمارية (Jumbo, PS, Rock, Panda)",
      "أنظمة الواجهات الزجاجية الهيكلية الكرتن وول (Curtain Wall)",
      "قطاعات المطابخ والتطبيقات الداخلية ذات المقابض المدمجة",
      "كتالوج أكواد ألوان RAL القياسية العالمية لطلاء الألومنيوم"
    ],
    toc: [
      "القسم 1: مقدمة تكنولوجيا سحب الألومنيوم ومواصفات السبائك (6063-T5 / 6061)",
      "القسم 2: أنظمة الأبواب والشبابيك الجرارة ومقاطع المسارات",
      "القسم 3: أنظمة الأبواب والشبابيك المفصلية وتفاصيل العزل الحراري (Thermal Break)",
      "القسم 4: أنظمة الواجهات الكرتن وول والتثبيت الإنشائي",
      "القسم 5: قطاعات المطابخ والديكور الداخلي وبروفيلات LED",
      "القسم 6: جدول الأوزان للمتر الطولي وأكواد ألوان RAL القياسية"
    ]
  },
  {
    id: "plastics-packaging",
    category: "packaging",
    categoryLabel: "البلاستيك والتعبئة",
    title: "كتالوج عبوات البلاستيك والتعبئة والتغليف الغذائي والصناعي",
    subtitle: "حلول متكاملة من خامات PP, PET, HDPE مع مطابقة الأغطية واشتراطات سلامة الغذاء",
    icon: Package,
    gradient: "from-emerald-700 via-teal-800 to-slate-900",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    pdfUrl: "/catalogs/hakim-packaging-plastics-catalog.pdf",
    fileName: "Hakim-Plastics-Packaging-Catalog-2026.pdf",
    pages: "64 صفحة",
    size: "8.5 MB",
    version: "إصدار التعبئة 2026",
    iso: "ISO 22000 · FDA Food Grade",
    description: "الكتالوج الأضخم لعبوات حفظ وتداول الأغذية، عبوات الميكروويف، الأكواب الباردة والساخنة، واللانش بوكس المقسم، مع جداول السعات (بالملليمتر والجرام) والأغطية المتوافقة.",
    highlights: [
      "عبوات البولي بروبلين (PP) الآمنة للحرارة والميكروويف والتجميد",
      "أكواب وعبوات PET فائقة الشفافية للمشروبات والحلويات والصلصات",
      "تشكيلة الأغطية المحكمة والمقاومة للتسريب (مانعة للانسكاب)",
      "إمكانية الطباعة المخصصة وشعار الشركة بتقنية IML المتطورة"
    ],
    toc: [
      "الباب 1: شهادات المطابقة لسلامة الغذاء وخلو الخامات من BPA",
      "الباب 2: الأكواب البلاستيكية الشفافة والملونة والمدرجة",
      "الباب 3: علب وحاويات الميكروويف المقاومة للحرارة والدهون",
      "الباب 4: اللانش بوكس المقسم (خانة، خانتين، 3 خانات)",
      "الباب 5: أطباق الفوم والكرتون والعبوات المجهزة للمطاعم",
      "الباب 6: جدول مطابقة الأغطية وسعات العبوات القياسية"
    ]
  },
  {
    id: "pipes-infrastructure",
    category: "pipes",
    categoryLabel: "شبكات المواسير والبنية",
    title: "الكتالوج الفني لمواسير PVC & HDPE وشبكات البنية التحتية",
    subtitle: "مواسير مياه الشرب، الصرف الصحي، وشبكات الري الزراعي بضغوط تشغيلية من PN6 حتى PN16",
    icon: ShieldCheck,
    gradient: "from-amber-600 via-orange-700 to-slate-900",
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
    pdfUrl: "/catalogs/hakim-pipes-infrastructure-catalog.pdf",
    fileName: "Hakim-Pipes-Infrastructure-Catalog-2026.pdf",
    pages: "36 صفحة",
    size: "5.1 MB",
    version: "إصدار البنية التحتية 2026",
    iso: "ES 848 · EN 1401 · ISO 4427",
    description: "دليل المواصفات القياسية لمشروعات المرافق والبنية التحتية وشبكات الري القومية؛ يشمل حسابات الضغوط، سمك الجدران، وصلات الجوانات المرنة، وقطع التوصيل بالحقن.",
    highlights: [
      "مواسير PVC-U لخطوط الطرد والانحدار والصرف الصحي ومياه الشرب",
      "مواسير البولي إيثيلين عالي الكثافة (HDPE 100) للمشروعات الكبرى",
      "شبكات الري بالتنقيط والرشاشات الزراعية المقاومة للأشعة فوق البنفسجية",
      "قطع ومستلزمات التوصيل المتكاملة واختبارات الضغط الهيدروستاتيكي"
    ],
    toc: [
      "الجزء 1: المواصفات القياسية المصرية والأوروبية المعتمدة لخطوط الأنابيب",
      "الجزء 2: مواسير PVC-U لشبكات مياه الشرب المضغوطة (PN6, PN10, PN16)",
      "الجزء 3: مواسير الانحدار والصرف الصحي وفق مواصفة EN 1401",
      "الجزء 4: مواسير HDPE 100 لشبكات الغاز والمياه والري الحديث",
      "الجزء 5: قطع وتجهيزات التوصيل واللحام الحراري (Butt Fusion & Electrofusion)",
      "الجزء 6: إرشادات الدفن، اختبارات الضغط الموقعي، وجداول الفقد الهيدروليكي"
    ]
  }
];

export default function CatalogDownloads({ className = "", defaultCategory = "all" }) {
  const { buildWhatsAppUrl } = useSiteSettings();
  const [selectedCategory, setSelectedCategory] = useState(defaultCategory);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeModalCatalog, setActiveModalCatalog] = useState(null);

  const categories = [
    { id: "all", label: "جميع الكتالوجات (4)" },
    { id: "corporate", label: "بروفايل الشركة" },
    { id: "aluminium", label: "الألومنيوم المعماري 3D" },
    { id: "packaging", label: "البلاستيك والتعبئة" },
    { id: "pipes", label: "المواسير والبنية التحتية" }
  ];

  const filteredCatalogs = CATALOGS.filter((cat) => {
    const matchesCat = selectedCategory === "all" || cat.category === selectedCategory;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      cat.title.toLowerCase().includes(query) ||
      cat.subtitle.toLowerCase().includes(query) ||
      cat.description.toLowerCase().includes(query) ||
      cat.highlights.some((h) => h.toLowerCase().includes(query));
    return matchesCat && matchesSearch;
  });

  const handleDownload = (catalog) => {
    // Direct browser trigger to download PDF
    const link = document.createElement("a");
    link.href = catalog.pdfUrl;
    link.download = catalog.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getWhatsappUrl = (catalog) => {
    const text = `مرحباً مجموعة حكيم الصناعية، أرغب في طلب نسخة مطبوعة أو الاستفسار عن المنتجات الواردة في "${catalog.title}"`;
    return buildWhatsAppUrl(text);
  };

  return (
    <section dir="rtl" id="catalogs" className={`py-14 sm:py-18 bg-slate-50/70 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-blue/10 border border-brand-blue/20 text-brand-blue text-xs font-bold mb-3 shadow-xs">
            <ArrowDownToLine size={14} className="text-brand-blue animate-pulse" />
            <span>المكتبة الفنية والكتالوجات المجمعة 2026</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight mb-3">
            تحميل الكتالوجات الفنية المجمعة (PDF)
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            احصل على النسخ الرسمية الكاملة من كتالوجات مجموعة حكيم الصناعية؛ تشمل المواصفات الفنية المعتمدة، جداول الأوزان، المقاسات الدقيقة، وشهادات الجودة لجميع قطاعاتنا الإنتاجية.
          </p>
        </div>

        {/* Filter Tabs & Search Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8 bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCategory(c.id)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === c.id
                    ? "bg-brand-blue text-white shadow-xs"
                    : "text-slate-600 hover:text-brand-blue hover:bg-slate-100"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالكتالوج أو المنتج..."
              className="w-full pr-10 pl-8 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue bg-slate-50/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
              >
                <X size={14} />
              </button>
            )}
          </div>

        </div>

        {/* Catalogs Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 mb-12">
          {filteredCatalogs.map((catalog) => {
            const Icon = catalog.icon;
            return (
              <div
                key={catalog.id}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between group"
              >
                {/* Visual Header Banner with Gradient */}
                <div className={`p-6 sm:p-7 bg-gradient-to-r ${catalog.gradient} text-white relative overflow-hidden`}>
                  {/* Subtle Background Pattern */}
                  <div className="absolute -left-10 -bottom-10 opacity-10 pointer-events-none">
                    <Icon size={160} />
                  </div>

                  <div className="relative z-10 flex items-start justify-between gap-4 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center shrink-0">
                      <Icon size={24} className="text-white" />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 justify-end">
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white">
                        {catalog.version}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-black/25 text-white/90">
                        {catalog.pages}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-black/25 text-white/90">
                        {catalog.size}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-lg sm:text-xl font-black text-white mb-2 leading-snug">
                    {catalog.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-white/80 line-clamp-2 leading-relaxed font-normal">
                    {catalog.subtitle}
                  </p>
                </div>

                {/* Content Body */}
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                  <div>
                    {/* ISO / Standard Badge */}
                    <div className="flex items-center gap-2 mb-4">
                      <FileCheck2 size={15} className="text-brand-green shrink-0" />
                      <span className="text-xs font-bold text-slate-700">المعايير المعتمدة:</span>
                      <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-md">
                        {catalog.iso}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5 font-normal">
                      {catalog.description}
                    </p>

                    {/* Key Highlights */}
                    <div className="mb-6 space-y-2">
                      <p className="text-xs font-bold text-slate-800">أبرز محتويات الكتالوج:</p>
                      {catalog.highlights.map((h, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-slate-600">
                          <CheckCircle2 size={14} className="text-brand-blue shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-2.5">
                    
                    {/* Direct Download Button */}
                    <button
                      type="button"
                      onClick={() => handleDownload(catalog)}
                      className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-brand-blue hover:bg-brand-blueDark text-white text-xs sm:text-sm font-bold shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer group"
                    >
                      <Download size={16} className="group-hover:-translate-y-0.5 transition-transform" />
                      <span>تحميل الكتالوج (PDF)</span>
                    </button>

                    {/* Quick Preview Modal Button */}
                    <button
                      type="button"
                      onClick={() => setActiveModalCatalog(catalog)}
                      className="w-full sm:w-auto py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Eye size={15} />
                      <span>معاينة الفهرس</span>
                    </button>

                    {/* WhatsApp Inquiry Button */}
                    <a
                      href={getWhatsappUrl(catalog)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors flex items-center justify-center cursor-pointer"
                      title="طلب تسعير بالكتالوج عبر الواتساب"
                    >
                      <MessageCircle size={17} />
                    </a>

                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* No Results Message */}
        {filteredCatalogs.length === 0 && (
          <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-8">
            <BookOpen size={40} className="mx-auto text-slate-300 mb-3" />
            <h4 className="text-base font-bold text-slate-800 mb-1">لم نجد كتالوجات مطابقة لبحثك</h4>
            <p className="text-xs text-slate-500 mb-4">جرب البحث بكلمة أخرى مثل "ألومنيوم" أو "مواسير" أو "بلاستيك".</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSearchQuery("");
              }}
              className="px-4 py-2 bg-brand-blue text-white text-xs font-bold rounded-xl"
            >
              عرض جميع الكتالوجات
            </button>
          </div>
        )}

        {/* Corporate Support Banner */}
        <div className="bg-gradient-to-r from-brand-blue to-indigo-900 rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
          <div className="text-right">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-blue-200 text-xs font-bold mb-2">
              <Sparkles size={13} />
              <span>خدمة المشروعات الكبرى والمناقصات (B2B)</span>
            </div>
            <h3 className="text-lg sm:text-xl font-black mb-1">
              هل تحتاج لمواصفات هندسية خاصة أو كميات توريد بالملايين؟
            </h3>
            <p className="text-xs sm:text-sm text-blue-100 max-w-2xl font-normal leading-relaxed">
              فريق الاستشارات الفنية والتصميم الهندسي بمجموعة حكيم على أتم الاستعداد لدراسة متطلبات مشروعك، تصميم اسطمبات مخصصة، وإعداد عروض أسعار تفصيلية خلال 24 ساعة.
            </p>
          </div>

          <a
            href={buildWhatsAppUrl("أرغب في استشارة هندسية خاصة وتوريد لمشروع صناعي")}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 py-3.5 px-6 rounded-2xl bg-white text-brand-blue hover:bg-blue-50 text-xs sm:text-sm font-black transition-all shadow-md flex items-center gap-2"
          >
            <MessageCircle size={18} className="text-brand-green" />
            <span>طلب استشارة هندسية فورية</span>
          </a>
        </div>

      </div>

      {/* Quick Preview Modal */}
      <AnimatePresence>
        {activeModalCatalog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-hidden shadow-2xl flex flex-col border border-slate-200 text-right"
            >
              {/* Modal Header */}
              <div className={`p-6 bg-gradient-to-r ${activeModalCatalog.gradient} text-white relative flex items-start justify-between gap-4`}>
                <div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/20 border border-white/30 text-white mb-2 inline-block">
                    {activeModalCatalog.categoryLabel}
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-white mb-1">
                    {activeModalCatalog.title}
                  </h3>
                  <p className="text-xs text-white/80">{activeModalCatalog.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModalCatalog(null)}
                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors shrink-0"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Scrollable Body */}
              <div className="p-6 overflow-y-auto space-y-6">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-2">
                    <BookOpen size={15} className="text-brand-blue" />
                    <span>فهرس موضوعات الكتالوج:</span>
                  </h4>
                  <ul className="space-y-2.5">
                    {activeModalCatalog.toc.map((chapter, i) => (
                      <li key={i} className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200/80 flex items-center gap-3">
                        <span className="w-5 h-5 rounded-full bg-brand-blue/10 text-brand-blue font-bold text-[10px] flex items-center justify-center shrink-0">
                          {i + 1}
                        </span>
                        <span>{chapter}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80">
                  <h4 className="text-xs font-bold text-brand-blue mb-1">معلومات الملف والمواصفات:</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-700 mt-2">
                    <div>
                      <span className="text-slate-400 block text-[10px]">عدد الصفحات:</span>
                      <span className="font-bold">{activeModalCatalog.pages}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">حجم الملف:</span>
                      <span className="font-bold">{activeModalCatalog.size}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">الإصدار:</span>
                      <span className="font-bold">{activeModalCatalog.version}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">الاعتمادات:</span>
                      <span className="font-bold">{activeModalCatalog.iso}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setActiveModalCatalog(null)}
                  className="py-2.5 px-4 text-xs font-bold text-slate-600 hover:text-slate-800"
                >
                  إغلاق
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleDownload(activeModalCatalog);
                    setActiveModalCatalog(null);
                  }}
                  className="py-2.5 px-6 rounded-xl bg-brand-blue hover:bg-brand-blueDark text-white text-xs sm:text-sm font-bold shadow-sm transition-colors flex items-center gap-2"
                >
                  <Download size={15} />
                  <span>تحميل الملف الآن (PDF)</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
