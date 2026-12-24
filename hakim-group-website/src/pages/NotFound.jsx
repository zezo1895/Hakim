// src/pages/NotFound.jsx
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Home, Package, Box, ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div dir="rtl" className="pt-28 pb-20 px-4 min-h-[75vh] bg-[#f8fafc] flex items-center justify-center">
      <Helmet>
        <title>404 — الصفحة غير موجودة | مجموعة حكيم الصناعية</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>

      <div className="max-w-lg w-full text-center bg-white rounded-3xl border border-slate-200/80 shadow-sm p-8 sm:p-12">
        <div dir="ltr" className="text-6xl sm:text-7xl font-black text-brand-blue font-mono tracking-tight mb-3">
          404
        </div>
        <h1 className="text-2xl font-black text-slate-900 mb-3">
          الصفحة غير موجودة
        </h1>
        <p className="text-slate-500 text-sm leading-relaxed mb-8">
          عذراً، الرابط الذي تحاول الوصول إليه غير متاح أو ربما تم نقله. يمكنك العودة إلى الصفحة الرئيسية أو تصفح كتالوج المنتجات.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-blue hover:bg-brand-blueDark text-white text-sm font-bold transition-colors"
          >
            <Home size={16} />
            <span>الرئيسية</span>
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold transition-colors"
          >
            <Package size={16} />
            <span>المنتجات</span>
          </Link>
          <Link
            to="/aluminium"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 hover:border-brand-blue text-slate-700 hover:text-brand-blue text-sm font-bold transition-colors"
          >
            <Box size={16} />
            <span>الألومنيوم 3D</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => window.history.back()}
          className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-brand-blue transition-colors"
        >
          <ArrowRight size={14} />
          <span>العودة للصفحة السابقة</span>
        </button>
      </div>
    </div>
  );
}
