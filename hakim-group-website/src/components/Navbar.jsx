// src/components/Navbar.jsx
import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useSpring, useReducedMotion } from "framer-motion";
import { Menu, X, Phone, ArrowUpRight, ChevronDown, Box, Package, ShieldCheck, Globe, Sun, Moon } from "lucide-react";
import logo from "../assets/hakim-logo.png";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";

const navLinks = [
  { label: "الرئيسية", labelEn: "Home", to: "/" },
  { label: "عن المجموعة", labelEn: "About", to: "/about" },
  { label: "المنتجات", labelEn: "Products", to: "/products", hasDropdown: true },
  { label: "الكتالوجات", labelEn: "Catalogs", to: "/catalogs" },
  { label: "الجودة والسلامة", labelEn: "Quality", to: "/quality" },
  { label: "الشهادات", labelEn: "Certificates", to: "/certificates" },
  { label: "اتصل بنا", labelEn: "Contact", to: "/contact" },
];

export const productSectors = [
  {
    title: "قطاع العبوات ومواد التعبئة والتغليف",
    titleEn: "Food Packaging & Containers",
    desc: "حلول البلاستيك والفوم والكرتون الغذائي والصناعي",
    descEn: "Food-grade & industrial plastic, foam, and paper solutions",
    to: "/products",
    badge: "بلاستيك وفوم وكرتون",
    badgeEn: "Plastic · Foam · Paper",
    icon: Package,
    color: "text-emerald-600 bg-emerald-50",
  },
  {
    title: "قطاع بروفيلات الألومنيوم والمعاينة 3D",
    titleEn: "Aluminium Profiles & 3D Viewer",
    desc: "بروفيلات معمارية مع فحص الأبعاد وتغيير الألوان 3D",
    descEn: "Architectural profiles with 3D dimensions & 265 finishes",
    to: "/aluminium",
    badge: "معاينة 3D",
    badgeEn: "3D CAD",
    icon: Box,
    color: "text-brand-blue bg-blue-50",
  },
  {
    title: "قطاع المواسير وشبكات البنية التحتية",
    titleEn: "Pipes & Infrastructure Networks",
    desc: "مواسير وقطع شبكات متينة لمشروعات البنية والري",
    descEn: "Durable PVC & HDPE pipes for infrastructure & irrigation",
    to: "/products?category=مواسير",
    badge: "مواسير PVC",
    badgeEn: "PVC / HDPE",
    icon: ShieldCheck,
    color: "text-amber-600 bg-amber-50",
  },
];

export default function Navbar() {
  const { buildWhatsAppUrl } = useSiteSettings();
  const { isEn, toggleLang, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const whatsappUrl = buildWhatsAppUrl(t("أريد طلب تسعير", "I would like to request a quote"));
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [productsDropdownOpen, setProductsDropdownOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(true);
  const dropdownRef = useRef(null);
  const location = useLocation();

  // Close desktop products dropdown on outside click or Escape key
  useEffect(() => {
    if (!productsDropdownOpen) return;
    const onDocClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProductsDropdownOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setProductsDropdownOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [productsDropdownOpen]);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 15);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    const handler = () => { if (window.innerWidth >= 1024) setIsOpen(false); };
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setProductsDropdownOpen(false);
  }, [location.pathname, location.search]);

  return (
    <>
      <header
        dir={isEn ? "ltr" : "rtl"}
        className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-sm border-b border-slate-200/80 dark:border-slate-800 py-2.5"
            : "bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 py-4"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">

            {/* Brand Logo & Name */}
            <Link to="/" className="flex items-center gap-2.5 group shrink-0">
              <img
                src={logo}
                alt={t("شعار مجموعة حكيم الصناعية", "Hakim Group Logo")}
                className={`w-auto object-contain transition-all duration-300 ${
                  scrolled ? "h-10 sm:h-11" : "h-11 sm:h-13"
                }`}
              />
              <div className={`flex flex-col whitespace-nowrap ${isEn ? "border-l pl-2.5" : "border-r pr-2.5"} border-slate-200 dark:border-slate-700`}>
                <span className="text-base sm:text-lg font-black text-brand-blue dark:text-blue-400 tracking-tight leading-none">
                  {t("مجموعة حكيم", "Hakim Group")}
                </span>
                <span className="text-[10px] font-semibold text-slate-400 tracking-wider mt-1">
                  {t("HAKIM GROUP · منذ 1975", "EST. 1975")}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1.5">
              {navLinks.map((link) => {
                const isProducts = link.hasDropdown;
                const active = isProducts
                  ? location.pathname.startsWith("/products") || location.pathname === "/aluminium"
                  : location.pathname === link.to;

                if (isProducts) {
                  return (
                    <div
                      key={link.to}
                      ref={dropdownRef}
                      className="relative"
                    >
                      <button
                        type="button"
                        aria-expanded={productsDropdownOpen}
                        aria-haspopup="menu"
                        onClick={() => setProductsDropdownOpen((v) => !v)}
                        className={`relative px-2.5 xl:px-3.5 py-2 text-[13px] xl:text-sm font-semibold whitespace-nowrap transition-colors duration-200 flex items-center gap-1 rounded-lg ${
                          active ? "text-brand-blue font-bold dark:text-blue-400" : "text-slate-600 dark:text-slate-300 hover:text-brand-blue"
                        }`}
                      >
                        <span>{isEn ? link.labelEn : link.label}</span>
                        <ChevronDown
                          size={14}
                          className={`transition-transform duration-200 ${productsDropdownOpen ? "rotate-180 text-brand-blue" : "text-slate-400"}`}
                        />
                        {active && (
                          <motion.span
                            layoutId={shouldReduceMotion ? undefined : "navbarUnderline"}
                            className="absolute bottom-0 right-3.5 left-3.5 h-[2px] bg-brand-blue rounded-full"
                            transition={{ type: "spring", stiffness: 380, damping: 30 }}
                          />
                        )}
                      </button>

                      {/* Dropdown Menu */}
                      <AnimatePresence>
                        {productsDropdownOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 6, scale: 0.98 }}
                            transition={{ duration: 0.18, ease: "easeOut" }}
                            className={`absolute ${isEn ? "left-0" : "right-0"} top-full pt-2 w-96 z-50`}
                          >
                            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 p-2.5 overflow-hidden">
                              <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                                <span className="text-[11px] font-bold text-slate-400 tracking-wider">
                                  {t("اختر قطاع المنتجات للتصفح", "Choose a product sector")}
                                </span>
                              </div>
                              <div className="space-y-1">
                                {productSectors.map((sector) => {
                                  const SectorIcon = sector.icon;
                                  return (
                                    <Link
                                      key={sector.to}
                                      to={sector.to}
                                      onClick={() => setProductsDropdownOpen(false)}
                                      className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors group"
                                    >
                                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${sector.color} group-hover:scale-105 transition-transform`}>
                                        <SectorIcon size={18} />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-1 mb-0.5">
                                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 group-hover:text-brand-blue transition-colors">
                                            {isEn ? sector.titleEn : sector.title}
                                          </h4>
                                          <span className="text-[10px] font-semibold text-slate-400 shrink-0">
                                            {isEn ? sector.badgeEn : sector.badge}
                                          </span>
                                        </div>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 leading-snug">
                                          {isEn ? sector.descEn : sector.desc}
                                        </p>
                                      </div>
                                    </Link>
                                  );
                                })}
                              </div>

                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }

                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`relative px-2.5 xl:px-3.5 py-2 text-[13px] xl:text-sm font-semibold whitespace-nowrap transition-colors duration-200 ${
                      active ? "text-brand-blue font-bold dark:text-blue-400" : "text-slate-600 dark:text-slate-300 hover:text-brand-blue"
                    }`}
                  >
                    <span>{isEn ? link.labelEn : link.label}</span>
                    {active && (
                      <motion.span
                        layoutId={shouldReduceMotion ? undefined : "navbarUnderline"}
                        className="absolute bottom-0 right-3.5 left-3.5 h-[2px] bg-brand-blue rounded-full"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Actions / Theme Switcher, Language Switcher & CTA Button */}
            <div className="hidden lg:flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? t("التبديل للوضع الفاتح", "Switch to light mode") : t("التبديل للوضع الداكن", "Switch to dark mode")}
                title={isDark ? t("الوضع الفاتح", "Light mode") : t("الوضع الداكن", "Dark mode")}
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-amber-300 hover:border-brand-blue hover:text-brand-blue dark:hover:border-amber-400 transition-colors"
              >
                {isDark ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <button
                type="button"
                onClick={toggleLang}
                aria-label={isEn ? "التبديل للعربية" : "Switch to English"}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-brand-blue hover:text-brand-blue transition-colors"
              >
                <Globe size={14} />
                <span>{isEn ? "AR" : "EN"}</span>
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs xl:text-sm font-bold whitespace-nowrap shrink-0 text-white bg-brand-green hover:bg-brand-greenDark shadow-sm hover:shadow transition-all duration-200"
              >
                <Phone size={15} />
                <span>{t("طلب عرض سعر", "Request Quote")}</span>
                <ArrowUpRight size={14} className="opacity-75 -mr-0.5" />
              </a>
            </div>

            {/* Mobile Menu Trigger (drawer itself owns the single X close button) */}
            <button
              type="button"
              onClick={() => setIsOpen((v) => !v)}
              className={`lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-opacity ${
                isOpen ? "opacity-0 pointer-events-none" : "opacity-100"
              }`}
              aria-label="فتح القائمة"
              aria-expanded={isOpen}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>

        {/* Scroll Progress Bar directly under Navbar */}
        <motion.div
          style={{ scaleX }}
          className="absolute bottom-0 right-0 left-0 h-[2px] bg-brand-blue origin-right"
        />

      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              key="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              key="mobile-drawer"
              dir={isEn ? "ltr" : "rtl"}
              initial={{ x: isEn ? "-100%" : "100%" }}
              animate={{ x: 0 }}
              exit={{ x: isEn ? "-100%" : "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className={`fixed top-0 ${isEn ? "left-0 border-r" : "right-0 border-l"} bottom-0 z-50 w-80 bg-white dark:bg-slate-900 shadow-2xl flex flex-col border-slate-100 dark:border-slate-800 lg:hidden`}
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50">
                <div className="flex items-center gap-2.5">
                  <img src={logo} alt={t("شعار مجموعة حكيم", "Hakim Group Logo")} className="h-9 w-auto object-contain" />
                  <span className="font-extrabold text-sm text-brand-blue dark:text-blue-400">{t("مجموعة حكيم", "Hakim Group")}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="إغلاق القائمة"
                  className="p-2 rounded-xl text-slate-500 hover:bg-white hover:text-slate-800 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-1.5">
                {navLinks.map((link) => {
                  if (link.hasDropdown) {
                    const isProductsActive = location.pathname.startsWith("/products") || location.pathname === "/aluminium";
                    return (
                      <div key={link.to} className="space-y-1">
                        <button
                          type="button"
                          onClick={() => setMobileProductsOpen((v) => !v)}
                          className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                            isProductsActive
                              ? "bg-brand-blue/10 text-brand-blue font-bold"
                              : "text-slate-700 hover:bg-slate-50 hover:text-brand-blue"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span>{isEn ? link.labelEn : link.label}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand-blue/10 text-brand-blue font-bold">
                              قطاعات
                            </span>
                          </span>
                          <ChevronDown
                            size={16}
                            className={`transition-transform duration-200 ${mobileProductsOpen ? "rotate-180 text-brand-blue" : "text-slate-400"}`}
                          />
                        </button>

                        <AnimatePresence>
                          {mobileProductsOpen && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden pr-3 pl-1 space-y-1 border-r-2 border-slate-100 mr-2"
                            >
                              {productSectors.map((sector) => {
                                const SectorIcon = sector.icon;
                                const isSectorActive = location.pathname + location.search === sector.to;
                                return (
                                  <Link
                                    key={sector.to}
                                    to={sector.to}
                                    onClick={() => setIsOpen(false)}
                                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                                      isSectorActive
                                        ? "bg-brand-blue/15 text-brand-blue font-bold"
                                        : "text-slate-600 hover:bg-slate-50 hover:text-brand-blue"
                                    }`}
                                  >
                                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${sector.color}`}>
                                      <SectorIcon size={14} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="font-bold truncate text-slate-800 dark:text-slate-100">{isEn ? sector.titleEn : sector.title}</div>
                                      <div className="text-[10px] text-slate-400 truncate">{isEn ? sector.badgeEn : sector.badge}</div>
                                    </div>
                                  </Link>
                                );
                              })}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  }

                  const active = location.pathname === link.to;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                        active
                          ? "bg-brand-blue/10 text-brand-blue font-bold"
                          : "text-slate-700 hover:bg-slate-50 hover:text-brand-blue"
                      }`}
                    >
                      <span>{isEn ? link.labelEn : link.label}</span>
                      {active && <span className="w-1.5 h-1.5 rounded-full bg-brand-blue" />}
                    </Link>
                  );
                })}
              </nav>

              <div className="p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="flex items-center justify-center gap-1.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-amber-300 text-xs font-bold rounded-xl hover:border-brand-blue"
                  >
                    {isDark ? <Sun size={14} /> : <Moon size={14} />}
                    <span>{isDark ? t("فاتح", "Light") : t("داكن", "Dark")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={toggleLang}
                    className="flex items-center justify-center gap-1.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl hover:border-brand-blue"
                  >
                    <Globe size={14} />
                    <span>{isEn ? "العربية" : "English"}</span>
                  </button>
                </div>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-3 bg-brand-green text-white text-sm font-bold rounded-xl shadow-sm hover:bg-brand-greenDark transition-colors"
                >
                  <Phone size={16} />
                  <span>{t("طلب عرض سعر عبر الواتساب", "Request Quote on WhatsApp")}</span>
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}