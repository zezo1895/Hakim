// src/pages/Products.jsx
import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useSearchParams, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Snowflake, Layers, Tag as TagIcon, ChevronLeft, ChevronRight, ZoomIn, Search, X } from "lucide-react";
import Loader from "../components/Loader";
import ProductSkeleton from "../components/ProductSkeleton";
import { getCachedProducts } from "../services/productCache";
import { isAluminiumProduct } from "./AluminiumCatalog";
import { API_URL } from "../config/api";
import { useLanguage } from "../context/LanguageContext";

const ITEMS_PER_PAGE = 21;

const TEMP_OPTIONS = [
  { value: "الكل", label: "الكل" },
  { value: "-20_120", label: "PP (-20°C إلى 120°C)", mat: "PP", min: "-20°C", max: "120°C", isNumeric: true },
  { value: "-40_70", label: "PET (-40°C إلى 70°C)", mat: "PET", min: "-40°C", max: "70°C", isNumeric: true },
  { value: "-10_85", label: "PS (-10°C إلى 85°C)", mat: "PS", min: "-10°C", max: "85°C", isNumeric: true },
  { value: "-10_65", label: "K-RESIN (-10°C إلى 65°C)", mat: "K-RESIN", min: "-10°C", max: "65°C", isNumeric: true },
];

const PLASTIC_TEMP_MATERIALS = new Set(["PP", "PET", "PS", "K-RESIN"]);

// Derive numeric thermal range (°C) for each product (never displays material names like "ورق" or "كرافت")
function getTempRangeInfo(product) {
  if (product?.temp_range && /°C|℃|C/i.test(product.temp_range)) {
    return { bucket: null, label: product.temp_range, isNumeric: true };
  }
  const mat = String(product?.material_name || "").trim().toUpperCase();
  if (mat === "PP") {
    return { bucket: "-20_120", label: "-20°C → 120°C", isNumeric: true };
  }
  if (mat === "PET") {
    return { bucket: "-40_70", label: "-40°C → 70°C", isNumeric: true };
  }
  if (mat === "PS") {
    return { bucket: "-10_85", label: "-10°C → 85°C", isNumeric: true };
  }
  if (mat === "K-RESIN" || mat === "KRESIN") {
    return { bucket: "-10_65", label: "-10°C → 65°C", isNumeric: true };
  }
  const t = product?.temp || "both";
  if (t === "hot") return { bucket: "-20_120", label: "ساخن", isNumeric: false };
  if (t === "cold") return { bucket: "-40_70", label: "بارد", isNumeric: false };
  return { bucket: null, label: "ساخن وبارد", isNumeric: false };
}

// Clean display of product size (never show stray "-" or empty dash)
function formatProductSize(size) {
  if (!size) return null;
  const cleaned = String(size).replace(/\s+/g, " ").trim();
  if (!cleaned || cleaned === "-") return null;
  return cleaned;
}

// حالة الحرارة مع الأرقام المئوية (°C)
const LABEL_EN_MAP = {
  "الكل": "All",
  "فوم": "Foam",
  "كرتون": "Paper / Carton",
  "بلاستيك": "Plastic",
  "مواسير": "Pipes",
  "طبق": "Plate",
  "قالب": "Tray",
  "كوب": "Cup",
  "غطاء": "Lid",
  "جالون": "Gallon",
  "سلطانية": "Bowl",
  "علبة": "Container",
  "ادوات مائدة": "Cutlery",
  "مستديرة": "Round",
  "فوم امتصاص": "Absorbent Foam",
  "فوم عادى": "Regular Foam",
  "ورق": "Paper",
  "كرافت": "Kraft",
};

const translateLabel = (val, isEn) => (isEn ? LABEL_EN_MAP[val] || val : val);

function TempBadge({ product, isEn = false }) {
  const temp = product?.temp || "both";
  const rangeInfo = getTempRangeInfo(product);

  if (rangeInfo.isNumeric) {
    const color =
      rangeInfo.bucket === "-20_120"
        ? "text-orange-600"
        : rangeInfo.bucket === "-40_70" || rangeInfo.bucket === "-10_65"
          ? "text-sky-600"
          : "text-emerald-700";
    return (
      <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${color}`}>
        {rangeInfo.bucket === "-20_120" ? (
          <Flame size={13} className="text-orange-500 shrink-0" />
        ) : rangeInfo.bucket === "-40_70" || rangeInfo.bucket === "-10_65" ? (
          <Snowflake size={13} className="text-sky-500 shrink-0" />
        ) : (
          <span className="inline-flex items-center -space-x-1 -space-x-reverse shrink-0">
            <Flame size={12} className="text-orange-500" />
            <Snowflake size={12} className="text-sky-500" />
          </span>
        )}
        <span dir="ltr" style={{ direction: "ltr", unicodeBidi: "isolate" }} className="font-mono">
          {rangeInfo.label}
        </span>
      </span>
    );
  }

  if (temp === "both") {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
        <span className="inline-flex items-center -space-x-1 -space-x-reverse">
          <Flame size={13} className="text-orange-500" />
          <Snowflake size={13} className="text-sky-500" />
        </span>
        {isEn ? "Hot & Cold" : "ساخن وبارد"}
      </span>
    );
  }
  const isHot = temp === "hot";
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${isHot ? "text-orange-600" : "text-sky-600"}`}>
      {isHot ? <Flame size={14} /> : <Snowflake size={14} />}
      {isHot ? (isEn ? "Hot" : "ساخن") : (isEn ? "Cold" : "بارد")}
    </span>
  );
}

// Filter row with toggle-off on second click and faded disabled state (never hides buttons / zero layout shift)
function FilterRow({ label, options, active, onChange, displayMapper, disabled = false, isOptionDisabled, isEn = false }) {
  return (
    <div className={`flex items-start gap-3 flex-wrap sm:flex-nowrap mb-4 last:mb-0 transition-opacity duration-200 ${disabled ? "opacity-40" : "opacity-100"}`}>
      <span className="text-xs font-bold text-gray-500 pt-2 shrink-0 w-24">{label}</span>
      <div className="flex items-center gap-2 flex-wrap">
        {options.map((opt) => {
          const val = typeof opt === "object" ? opt.value : opt;
          const text = typeof opt === "object" ? opt.label : (displayMapper ? displayMapper(opt) : opt);
          const optDisabled = disabled || (typeof isOptionDisabled === "function" ? isOptionDisabled(val) : false);
          const isActive = !optDisabled && active === val;
          return (
            <motion.button
              type="button"
              key={val}
              disabled={optDisabled}
              aria-pressed={isActive}
              aria-disabled={optDisabled}
              onClick={() => {
                if (optDisabled) return;
                onChange(isActive && val !== "الكل" ? "الكل" : val);
              }}
              whileHover={optDisabled ? undefined : { scale: 1.03 }}
              whileTap={optDisabled ? undefined : { scale: 0.96 }}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                optDisabled
                  ? "bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 border border-slate-200/70 dark:border-slate-700/60 opacity-50 cursor-not-allowed"
                  : isActive
                    ? "bg-brand-blue text-white shadow-sm"
                    : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-brand-blue hover:text-brand-blue cursor-pointer"
              }`}
            >
              {typeof opt === "object" && opt.isNumeric ? (
                <span dir="ltr" style={{ direction: "ltr", unicodeBidi: "isolate" }} className="inline-flex items-center gap-1 font-mono whitespace-nowrap">
                  <span>{opt.mat}</span>
                  <span dir="ltr" style={{ direction: "ltr", unicodeBidi: "isolate" }}>({opt.min}</span>
                  <span dir={isEn ? "ltr" : "rtl"} className="font-sans">{isEn ? "to" : "إلى"}</span>
                  <span dir="ltr" style={{ direction: "ltr", unicodeBidi: "isolate" }}>{opt.max})</span>
                </span>
              ) : (
                text
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = [];
  const maxVisible = 5;
  let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  let end = Math.min(totalPages, start + maxVisible - 1);
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }
  for (let i = start; i <= end; i++) pages.push(i);

  return (
    <div className="flex items-center justify-center gap-2 mt-10 flex-wrap" dir="ltr">
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200 text-gray-500 disabled:opacity-30 disabled:cursor-not-allowed hover:border-brand-blue hover:text-brand-blue transition-all"
        aria-label="الصفحة السابقة"
      >
        <ChevronLeft size={16} />
      </button>

      {start > 1 && (
        <>
          <button
            type="button"
            onClick={() => onPageChange(1)}
            className="w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200 text-sm font-bold text-gray-600 hover:border-brand-blue hover:text-brand-blue transition-all"
          >
            1
          </button>
          {start > 2 && <span className="text-gray-300 px-1">...</span>}
        </>
      )}

      {pages.map((p) => (
        <button
          type="button"
          key={p}
          onClick={() => onPageChange(p)}
          className={`w-9 h-9 flex items-center justify-center rounded-xl text-sm font-bold transition-all ${
            p === currentPage
              ? "bg-brand-blue text-white shadow"
              : "border border-gray-200 text-gray-600 hover:border-brand-blue hover:text-brand-blue"
          }`}
        >
          {p}
        </button>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && <span className="text-gray-300 px-1">...</span>}
          <button
            type="button"
            onClick={() => onPageChange(totalPages)}
            className="w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200 text-sm font-bold text-gray-600 hover:border-brand-blue hover:text-brand-blue transition-all"
          >
            {totalPages}
          </button>
        </>
      )}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200 text-gray-500 disabled:opacity-30 disabled:cursor-not-allowed hover:border-brand-blue hover:text-brand-blue transition-all"
        aria-label="الصفحة التالية"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

export default function Products() {
  const routerLocation = useLocation();
  const { pick, t, isEn } = useLanguage();

  useEffect(() => {
    if (routerLocation.hash === "#catalogs") {
      setTimeout(() => {
        document.getElementById("catalogs")?.scrollIntoView({ behavior: "smooth" });
      }, 350);
    }
  }, [routerLocation.hash]);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchParams, setSearchParams] = useSearchParams();

  const getInitialState = () => {
    let saved = {};
    try {
      saved = JSON.parse(sessionStorage.getItem("hakim_catalog_state") || "{}");
    } catch {}

    const urlCat = searchParams.get("category");
    const urlPage = parseInt(searchParams.get("page"), 10);
    const urlMat = searchParams.get("material");
    const urlTemp = searchParams.get("temp");
    const urlType = searchParams.get("type");
    const urlQuery = searchParams.get("q");

    return {
      category: urlCat !== null ? urlCat : "الكل",
      page: urlPage && !isNaN(urlPage) && urlPage > 0 ? urlPage : (saved.page || 1),
      material: urlMat !== null ? urlMat : (saved.material || "الكل"),
      temp: urlTemp !== null ? urlTemp : (saved.temp || "الكل"),
      type: urlType !== null ? urlType : (saved.type || "الكل"),
      search: urlQuery !== null ? urlQuery : (saved.search || ""),
    };
  };

  const [initial] = useState(getInitialState);
  const [activeCategory, setActiveCategory] = useState(initial.category);
  const [activeMaterial, setActiveMaterial] = useState(initial.material);
  const [activeTemp, setActiveTemp] = useState(initial.temp);
  const [activeType, setActiveType] = useState(initial.type);
  const [searchTerm, setSearchTerm] = useState(initial.search);
  const [currentPage, setCurrentPage] = useState(initial.page);

  const [categoriesList, setCategoriesList] = useState(["الكل"]);
  const [allMaterialsList, setAllMaterialsList] = useState(["الكل"]);
  const [typesList, setTypesList] = useState(["الكل"]);

  const syncStateToUrl = (newCat, newMat, newTemp, newType, newSearch, newPage) => {
    const params = {};
    if (newCat && newCat !== "الكل") params.category = newCat;
    if (newMat && newMat !== "الكل") params.material = newMat;
    if (newTemp && newTemp !== "الكل") params.temp = newTemp;
    if (newType && newType !== "الكل") params.type = newType;
    if (newSearch && newSearch.trim()) params.q = newSearch.trim();
    if (newPage && newPage > 1) params.page = String(newPage);

    setSearchParams(params, { replace: true });

    try {
      sessionStorage.setItem(
        "hakim_catalog_state",
        JSON.stringify({
          category: newCat,
          material: newMat,
          temp: newTemp,
          type: newType,
          search: newSearch,
          page: newPage,
        })
      );
    } catch {}
  };

  const handleCategoryChange = (c) => {
    setActiveCategory(c);
    // Reset sub-filters when switching sector so hidden filters never leave stale empty results
    setActiveMaterial("الكل");
    setActiveTemp("الكل");
    setCurrentPage(1);
    syncStateToUrl(c, "الكل", "الكل", activeType, searchTerm, 1);
  };

  const handleMaterialChange = (m) => {
    setActiveMaterial(m);
    setCurrentPage(1);
    syncStateToUrl(activeCategory, m, activeTemp, activeType, searchTerm, 1);
  };

  const handleTempChange = (t) => {
    setActiveTemp(t);
    setCurrentPage(1);
    syncStateToUrl(activeCategory, activeMaterial, t, activeType, searchTerm, 1);
  };

  const handleTypeChange = (t) => {
    setActiveType(t);
    setCurrentPage(1);
    syncStateToUrl(activeCategory, activeMaterial, activeTemp, t, searchTerm, 1);
  };

  const handleSearchChange = (val) => {
    setSearchTerm(val);
    setCurrentPage(1);
    syncStateToUrl(activeCategory, activeMaterial, activeTemp, activeType, val, 1);
  };

  const handleResetFilters = () => {
    setActiveCategory("الكل");
    setActiveMaterial("الكل");
    setActiveTemp("الكل");
    setActiveType("الكل");
    setSearchTerm("");
    setCurrentPage(1);
    syncStateToUrl("الكل", "الكل", "الكل", "الكل", "", 1);
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    syncStateToUrl(activeCategory, activeMaterial, activeTemp, activeType, searchTerm, page);
    document.getElementById("products-grid-top")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const categoryFromUrl = searchParams.get("category");
  useEffect(() => {
    const targetCat = categoryFromUrl || "الكل";
    if (targetCat !== activeCategory) {
      setActiveCategory(targetCat);
      setActiveMaterial("الكل");
      setActiveTemp("الكل");
      setCurrentPage(1);
      syncStateToUrl(targetCat, "الكل", "الكل", activeType, searchTerm, 1);
    }
  }, [categoryFromUrl]);

  useEffect(() => {
    let isMounted = true;
    const fetchProducts = async () => {
      try {
        const data = await getCachedProducts(API_URL);
        if (!isMounted) return;

        const packagingProducts = Array.isArray(data)
          ? data.filter((p) => !isAluminiumProduct(p) && p.is_published !== 0 && p.is_published !== false)
          : [];
        setProducts(packagingProducts);

        if (packagingProducts.length > 0) {
          const cats = [...new Set(packagingProducts.map((p) => p.material_category).filter(Boolean))];
          const mats = [
            ...new Set(
              packagingProducts
                .map((p) => p.material_name)
                .filter((m) => Boolean(m) && !PLASTIC_TEMP_MATERIALS.has(String(m).trim().toUpperCase()))
            ),
          ];
          const types = [...new Set(packagingProducts.map((p) => p.type_name).filter(Boolean))];
          setCategoriesList(["الكل", ...cats]);
          setAllMaterialsList(["الكل", ...mats]);
          setTypesList(["الكل", ...types]);
        }
      } catch (err) {
        if (!isMounted) return;
        console.error("Error fetching products:", err);
        setError("فشل تحميل المنتجات. يرجى المحاولة مرة أخرى.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  // Compute which materials & types belong to the selected sector (others stay visible in a faded disabled state)
  const sectorProducts =
    activeCategory === "الكل"
      ? products
      : products.filter((p) => p.material_category === activeCategory);

  const sectorMaterialsSet = new Set(
    sectorProducts
      .map((p) => p.material_name)
      .filter((m) => Boolean(m) && !PLASTIC_TEMP_MATERIALS.has(String(m).trim().toUpperCase()))
  );

  const sectorTypesSet = new Set(
    sectorProducts.map((p) => p.type_name).filter(Boolean)
  );

  const isTempRowDisabled = activeCategory !== "بلاستيك";
  const isMaterialRowDisabled = activeCategory === "الكل" || activeCategory === "بلاستيك" || sectorMaterialsSet.size === 0;

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filtered = products.filter((p) => {
    const rangeInfo = getTempRangeInfo(p);
    const matchTemp =
      activeTemp === "الكل" ||
      rangeInfo.bucket === activeTemp;
    return (
      (activeCategory === "الكل" || p.material_category === activeCategory) &&
      (activeMaterial === "الكل" || p.material_name === activeMaterial) &&
      matchTemp &&
      (activeType === "الكل" || p.type_name === activeType) &&
      (normalizedSearch === "" ||
        p.name?.toLowerCase().includes(normalizedSearch) ||
        p.name_en?.toLowerCase().includes(normalizedSearch) ||
        p.code?.toLowerCase().includes(normalizedSearch))
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    const handler = setTimeout(() => {
      if (normalizedSearch && filtered.length === 0) {
        fetch(`${API_URL}/products/analytics/search`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: normalizedSearch }),
        }).catch(() => {});
      }
    }, 1000);
    return () => clearTimeout(handler);
  }, [normalizedSearch, filtered.length]);

  if (loading) {
    return (
      <div dir={isEn ? "ltr" : "rtl"} className="pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto min-h-screen">
        <div className="h-8 w-56 rounded-xl bg-slate-200 animate-pulse mx-auto mb-8" />
        <ProductSkeleton count={9} />
      </div>
    );
  }

  if (error) {
    return (
      <div dir="rtl" className="pt-20 min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">😅</div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">عذراً!</h3>
          <p className="text-gray-500">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 bg-brand-blue text-white rounded-xl hover:opacity-90 transition"
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  const hasActiveFilters =
    activeCategory !== "الكل" ||
    activeMaterial !== "الكل" ||
    activeTemp !== "الكل" ||
    activeType !== "الكل" ||
    normalizedSearch !== "";

  return (
    <div dir={isEn ? "ltr" : "rtl"} className="pt-20 min-h-screen bg-[#f8fafc] dark:bg-slate-950">
      <Helmet>
        <title>{activeCategory === "الكل" ? t("كتالوج المنتجات الصناعية | مجموعة حكيم", "Industrial Products Catalog | Hakim Group") : t(`كتالوج ${activeCategory} | مجموعة حكيم`, `${translateLabel(activeCategory, true)} Catalog | Hakim Group`)}</title>
        <meta
          name="description"
          content="تصفح جميع منتجات مجموعة حكيم الصناعية: عبوات التعبئة والتغليف، مواسير PVC & HDPE، وبروفيلات الألومنيوم مع المواصفات الفنية والمقاسات."
        />
        <link rel="canonical" href="https://hakim-chi.vercel.app/products" />
        <meta property="og:title" content="كتالوج المنتجات الصناعية | مجموعة حكيم" />
        <meta property="og:description" content="تصفح منتجات مجموعة حكيم الصناعية مع المواصفات الكاملة وتحميل الكتالوجات PDF." />
        <meta property="og:url" content="https://hakim-chi.vercel.app/products" />
      </Helmet>

      <section className="bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <span className="section-badge">{t("الكتالوج الرقمي", "Digital Catalog")}</span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mb-3">
            {activeCategory === "الكل"
              ? t("كتالوج المنتجات الصناعية", "Industrial Products Catalog")
              : t(`كتالوج ${activeCategory}`, `${translateLabel(activeCategory, true)} Catalog`)}
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            {t(
              "تصفح منتجات مجموعة حكيم في قطاعات البلاستيك، الفوم، الكرتون، والمواسير بالمواصفات الفنية والمقاسات الكاملة.",
              "Explore Hakim Group products across Plastic, Foam, Paper/Carton, and Pipes with complete technical specs."
            )}
          </p>
          <p className="text-slate-400 text-xs mt-2 font-medium">
            {products.length} {t("منتج متاح", "products available")}
          </p>
        </div>
      </section>

      <section className="py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Search box */}
          <div className="relative mb-5">
            <Search size={18} className={`absolute top-1/2 -translate-y-1/2 ${isEn ? "left-4" : "right-4"} text-gray-400`} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={t("ابحث باسم المنتج أو الكود...", "Search by product name or code...")}
              aria-label={t("بحث في المنتجات", "Search products")}
              className={`w-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl py-3 ${isEn ? "pl-11 pr-10" : "pr-11 pl-10"} text-sm text-gray-700 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-blue/40 focus:border-brand-blue transition`}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                className={`absolute top-1/2 -translate-y-1/2 ${isEn ? "right-4" : "left-4"} text-gray-400 hover:text-gray-600`}
                aria-label={t("مسح البحث", "Clear search")}
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Temp & Material rows show/hide per sector; ONLY Type row keeps all buttons visible with faded disabled state */}
          <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl p-4 sm:p-5 mb-8">
            <FilterRow
              label={t("القطاع", "Sector")}
              options={categoriesList}
              active={activeCategory}
              onChange={handleCategoryChange}
              displayMapper={(v) => translateLabel(v, isEn)}
              isEn={isEn}
            />
            {!isTempRowDisabled && (
              <FilterRow
                label={t("درجة الحرارة", "Temperature")}
                options={TEMP_OPTIONS.map((opt) => opt.value === "الكل" ? { ...opt, label: t("الكل", "All") } : opt)}
                active={activeTemp}
                onChange={handleTempChange}
                isEn={isEn}
              />
            )}
            {!isMaterialRowDisabled && (
              <FilterRow
                label={t("الخامة", "Material")}
                options={["الكل", ...sectorMaterialsSet]}
                active={activeMaterial}
                onChange={handleMaterialChange}
                displayMapper={(v) => translateLabel(v, isEn)}
                isEn={isEn}
              />
            )}
            <FilterRow
              label={t("النوع", "Type")}
              options={typesList}
              active={activeType}
              onChange={handleTypeChange}
              displayMapper={(v) => translateLabel(v, isEn)}
              isEn={isEn}
              isOptionDisabled={(val) => activeCategory !== "الكل" && val !== "الكل" && !sectorTypesSet.has(val)}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 dark:text-slate-400 mt-4 pt-3 border-t border-gray-100 dark:border-slate-800">
              <span>
                <strong className="text-gray-800 dark:text-white">{filtered.length}</strong> {t("منتج مطابق", "matching products")}
                {activeCategory !== "الكل" && ` · ${translateLabel(activeCategory, isEn)}`}
                {activeMaterial !== "الكل" && ` · ${t("خامة ", "")}${translateLabel(activeMaterial, isEn)}`}
                        {activeTemp !== "الكل" && ` · ${isEn ? (TEMP_OPTIONS.find((x) => x.value === activeTemp)?.label || activeTemp).replace("إلى", "to") : (TEMP_OPTIONS.find((x) => x.value === activeTemp)?.label || activeTemp)}`}
                {activeType !== "الكل" && ` · ${translateLabel(activeType, isEn)}`}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-brand-blue dark:text-blue-400 font-bold hover:underline"
                >
                  {t("مسح كل الفلاتر", "Clear all filters")}
                </button>
              )}
            </div>
          </div>

          <div id="products-grid-top" />

          {/* Product grid */}
          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {paginated.map((p) => {
                const cleanSize = formatProductSize(p.size);
                return (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.25 }}
                    whileHover={{ y: -5, boxShadow: "0 16px 40px rgba(0,0,0,0.10)" }}
                    className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col h-full group"
                  >
                    <Link to={`/products/${p.id}`} className="flex flex-col flex-1 h-full">
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-50">
                        {p.images && p.images.length > 0 ? (
                          <>
                            <img
                              src={p.images[0].url || p.images[0]}
                              alt={p.name}
                              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                              loading="lazy"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = "/placeholder-image.jpg";
                              }}
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 flex items-center justify-center pointer-events-none">
                              <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg">
                                <ZoomIn size={24} className="text-brand-blue" />
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-gray-50">
                            <span className="text-gray-400 text-sm">لا توجد صورة</span>
                          </div>
                        )}

                        {cleanSize && (
                          <span className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-sm text-xs font-bold text-gray-700 shadow-md border border-gray-100">
                            {cleanSize}
                          </span>
                        )}
                        {p.code && (
                          <span
                            dir="ltr"
                            className="absolute bottom-3 right-3 px-3 py-1 rounded bg-black/70 text-white text-[10px] font-mono tracking-wider"
                          >
                            {p.code}
                          </span>
                        )}
                      </div>

                      <div className="p-5 flex flex-col flex-1">
                        <div className="flex items-center gap-1.5 mb-3 flex-wrap">
                          {p.material_name && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-brand-blue dark:text-blue-300 text-[11px] font-semibold">
                              <Layers size={10} />
                              {translateLabel(p.material_name, isEn)}
                            </span>
                          )}
                          {p.type_name && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-300 text-[11px] font-semibold">
                              <TagIcon size={10} />
                              {translateLabel(p.type_name, isEn)}
                            </span>
                          )}
                          {p.material_category && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-300 text-[10px] font-semibold">
                              {translateLabel(p.material_category, isEn)}
                            </span>
                          )}
                        </div>
                        <h3 className="text-gray-800 dark:text-slate-100 font-bold text-sm mb-2 line-clamp-2">{pick(p, "name")}</h3>

                        <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100 dark:border-slate-800">
                          <TempBadge product={p} isEn={isEn} />
                          <span className="flex items-center gap-1 text-xs font-semibold text-brand-green hover:text-brand-blue transition-colors">
                            {t("التفاصيل", "Details")}
                            <ChevronLeft size={14} className={isEn ? "rotate-180" : ""} />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-gray-400 text-sm">
                {searchTerm
                  ? t(`لا توجد نتائج مطابقة لـ "${searchTerm}"`, `No results matching "${searchTerm}"`)
                  : t("لا توجد منتجات مطابقة للفلاتر الحالية.", "No products match the selected filters.")}
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 text-brand-blue dark:text-blue-400 text-sm font-bold hover:underline"
              >
                {t("عرض جميع المنتجات", "Show all products")}
              </button>
            </div>
          )}

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      </section>
    </div>
  );
}
