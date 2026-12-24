// src/pages/Branches.jsx
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import BranchesMap from "../components/BranchesMap";
import { useSiteSettings } from "../context/SiteSettingsContext";

export default function Branches() {
  const { settings } = useSiteSettings();

  return (
    <div dir="rtl" className="pt-20 min-h-screen bg-slate-50">
      <Helmet>
        <title>خريطة الفروع والمصانع | {settings.brand_name_ar}</title>
        <meta
          name="description"
          content="استعرض فروع ومعارض ومصانع مجموعة حكيم الصناعية على مستوى الجمهورية مع خريطة تفاعلية، عناوين، أرقام هواتف ومواعيد عمل."
        />
        <link rel="canonical" href="https://hakim-chi.vercel.app/branches" />
      </Helmet>

      <section className="bg-brand-blue text-white py-14 px-4 sm:px-6 lg:px-8 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl sm:text-4xl font-black mb-3"
        >
          فروعنا ومصانعنا
        </motion.h1>
        <p className="text-blue-200 text-sm max-w-xl mx-auto">
          {settings.kpis?.factories || 4} مصانع رئيسية بالعاشر من رمضان و{settings.kpis?.branches || 31} فرعاً ومعرضاً لخدمتك في مختلف المحافظات.
        </p>
      </section>

      <BranchesMap className="bg-slate-50" />
    </div>
  );
}
