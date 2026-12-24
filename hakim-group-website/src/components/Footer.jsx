// src/components/Footer.jsx
import { Link } from "react-router-dom";
import { Phone, MapPin, Mail, MessageCircle, ArrowUpRight, Clock } from "lucide-react";
import logo from "../assets/hakim-logo.png";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { useLanguage } from "../context/LanguageContext";

const quickLinks = [
  { label: "الصفحة الرئيسية", labelEn: "Home", to: "/" },
  { label: "عن المجموعة", labelEn: "About Us", to: "/about" },
  { label: "كتالوج المنتجات", labelEn: "Products Catalog", to: "/products" },
  { label: "تحميل الكتالوجات (PDF)", labelEn: "Catalog Downloads (PDF)", to: "/catalogs" },
  { label: "الجودة والسلامة", labelEn: "Quality & Safety", to: "/quality" },
  { label: "شهادات الاعتماد", labelEn: "Certificates", to: "/certificates" },
  { label: "خريطة الفروع والمصانع", labelEn: "Branches & Factories", to: "/branches" },
  { label: "قدرات التصنيع والجودة", labelEn: "Manufacturing", to: "/manufacturing" },
  { label: "الأخبار والمشاريع", labelEn: "News & Projects", to: "/news" },
  { label: "تواصل معنا", labelEn: "Contact Us", to: "/contact" },
];

const sectors = [
  { label: "قطاع العبوات ومواد التعبئة والتغليف", labelEn: "Food Packaging & Containers", to: "/products" },
  { label: "مواسير PVC & HDPE وشبكات البنية", labelEn: "PVC & HDPE Pipe Networks", to: "/products?category=%D9%85%D9%88%D8%A7%D8%B3%D9%8A%D8%B1" },
  { label: "بروفيلات الألومنيوم المعمارية والصناعية", labelEn: "Architectural Aluminium Profiles", to: "/aluminium" },
  { label: "طلب تصنيع مواصفات خاصة", labelEn: "Custom Manufacturing Request", to: "/contact" },
];

export default function Footer() {
  const { settings, buildWhatsAppUrl } = useSiteSettings();
  const { isEn, t } = useLanguage();
  const whatsappUrl = buildWhatsAppUrl(t("أريد طلب تسعير جملة من مجموعة حكيم", "I would like a wholesale quote from Hakim Group"));
  const telHref = `tel:${String(settings.hotline_mobile || "").replace(/\s+/g, "")}`;

  return (
    <footer dir={isEn ? "ltr" : "rtl"} className="bg-[#f8fafc] dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-t border-slate-200/80 dark:border-slate-800 pt-16 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-14">

          {/* Column 1: Company Profile */}
          <div className="flex flex-col">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <img
                src={logo}
                alt="شعار مجموعة حكيم"
                className="h-12 w-auto object-contain"
              />
              <div className={`flex flex-col ${isEn ? "border-l pl-3" : "border-r pr-3"} border-slate-200 dark:border-slate-700`}>
                <span className="text-base font-black text-brand-blue dark:text-blue-400 tracking-tight">
                  {t("مجموعة حكيم", "Hakim Group")}
                </span>
                <span className="text-[10px] font-semibold text-slate-400 tracking-wider">
                  {t("HAKIM GROUP · منذ 1975", "INDUSTRIAL GROUP · EST. 1975")}
                </span>
              </div>
            </Link>

            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-5 font-normal">
              {t(
                "صرح صناعي رائد في مصر والشرق الأوسط منذ عام 1975. نقدم حلولاً إنتاجية متقدمة في قطاعات البلاستيك، شبكات البنية التحتية، وبروفيلات الألومنيوم بأعلى مواصفات هندسية.",
                "A leading industrial group in Egypt and the Middle East since 1975, delivering advanced plastic packaging, infrastructure pipes, and architectural aluminium profiles."
              )}
            </p>

            {/* Social Links from site_settings */}
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              {settings.socials?.facebook && (
                <a
                  href={settings.socials.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="صفحة فيسبوك مجموعة حكيم"
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:border-brand-blue hover:text-brand-blue transition-colors"
                >
                  Facebook
                </a>
              )}
              {settings.socials?.instagram && (
                <a
                  href={settings.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="حساب إنستجرام مجموعة حكيم"
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:border-brand-blue hover:text-brand-blue transition-colors"
                >
                  Instagram
                </a>
              )}
              {settings.socials?.linkedin && (
                <a
                  href={settings.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="صفحة لينكدإن مجموعة حكيم"
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:border-brand-blue hover:text-brand-blue transition-colors"
                >
                  LinkedIn
                </a>
              )}
            </div>

            <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 rounded-lg px-3 py-1.5 w-fit">
              <span className="w-2 h-2 rounded-full bg-brand-green" />
              <span>{settings.kpis?.factories || 4} {t("مصانع بالعاشر من رمضان", "factories in 10th of Ramadan")}</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-4 pb-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span>{t("روابط سريعة", "Quick Links")}</span>
              <span className="w-2 h-2 rounded-full bg-brand-blue" />
            </h4>
            <ul className="space-y-2.5">
              {quickLinks.map((l) => (
                <li key={l.label}>
                  <Link
                    to={l.to}
                    className="text-slate-600 dark:text-slate-400 text-sm hover:text-brand-blue dark:hover:text-blue-400 hover:translate-x-1 inline-block transition-all duration-150 font-medium"
                  >
                    {isEn ? l.labelEn : l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Industrial Sectors */}
          <div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-4 pb-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span>{t("القطاعات الإنتاجية", "Industrial Sectors")}</span>
              <span className="w-2 h-2 rounded-full bg-brand-blue" />
            </h4>
            <ul className="space-y-2.5">
              {sectors.map((s) => (
                <li key={s.label}>
                  <Link
                    to={s.to}
                    className="text-slate-600 dark:text-slate-400 text-sm hover:text-brand-blue dark:hover:text-blue-400 hover:translate-x-1 inline-block transition-all duration-150 font-medium"
                  >
                    {isEn ? s.labelEn : s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact & Fast B2B Quotes (Single Source of Truth) */}
          <div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-4 pb-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span>{t("تواصل مع الإدارة", "Contact Management")}</span>
              <span className="w-2 h-2 rounded-full bg-brand-green" />
            </h4>

            <ul className="space-y-3 mb-6">
              <li className="flex items-start gap-2.5 text-slate-600 dark:text-slate-400 text-sm">
                <MapPin size={16} className="mt-0.5 shrink-0 text-brand-blue dark:text-blue-400" />
                <span>{isEn ? (settings.hq_address_en || settings.hq_address_ar) : settings.hq_address_ar}</span>
              </li>
              <li>
                <a
                  href={telHref}
                  className="flex items-center gap-2.5 text-slate-600 dark:text-slate-400 text-sm hover:text-brand-blue transition-colors font-medium"
                >
                  <Phone size={16} className="shrink-0 text-brand-blue dark:text-blue-400" />
                  <span dir="ltr" className="font-mono">{settings.hotline_mobile}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-2.5 text-slate-600 dark:text-slate-400 text-sm hover:text-brand-blue transition-colors font-medium"
                >
                  <Mail size={16} className="shrink-0 text-brand-blue dark:text-blue-400" />
                  <span dir="ltr">{settings.email}</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-slate-500 dark:text-slate-400 text-xs">
                <Clock size={15} className="mt-0.5 shrink-0 text-brand-blue dark:text-blue-400" />
                <span>{isEn ? (settings.working_hours_en || settings.working_hours_ar) : settings.working_hours_ar}</span>
              </li>
            </ul>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full py-3 bg-brand-green text-white text-sm font-bold rounded-xl shadow-sm hover:bg-brand-greenDark transition-colors"
            >
              <MessageCircle size={16} />
              <span>{t("طلب تسعير جملة عبر الواتساب", "Wholesale Quote on WhatsApp")}</span>
              <ArrowUpRight size={14} className="opacity-75" />
            </a>
          </div>

        </div>

        {/* Bottom Sub-footer */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400 font-medium">
          <p>© {new Date().getFullYear()} {isEn ? settings.brand_name_en : `${settings.brand_name_ar} (${settings.brand_name_en})`}. {t("جميع الحقوق محفوظة.", "All rights reserved.")}</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/policies#privacy" className="hover:text-brand-blue transition-colors">{t("الخصوصية", "Privacy")}</Link>
            <Link to="/policies#terms" className="hover:text-brand-blue transition-colors">{t("الشروط والأحكام", "Terms")}</Link>
            <Link to="/policies#refund" className="hover:text-brand-blue transition-colors">{t("الاسترجاع", "Returns")}</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
