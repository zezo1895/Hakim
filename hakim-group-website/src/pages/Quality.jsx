// src/pages/Quality.jsx
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { ShieldCheck, FlaskConical, Truck, Recycle } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

const pillars = [
  {
    icon: ShieldCheck,
    title: "معايير السلامة الغذائية",
    titleEn: "Food Safety Standards",
    text: "جميع منتجات التغليف الغذائي مطابقة لمعايير هيئة الغذاء والدواء المصرية والمواصفات القياسية الدولية.",
    textEn: "All food packaging products comply with Egyptian National Food Safety Authority (NFSA) and international standards.",
  },
  {
    icon: FlaskConical,
    title: "مختبرات الجودة الداخلية",
    titleEn: "In-House Quality Labs",
    text: "نمتلك مختبرات متطورة لاختبار الضغط، المقاومة، والخواص الكيميائية لكل دفعة إنتاجية.",
    textEn: "Advanced laboratories test pressure, durability, thermal resistance, and chemical safety for every production batch.",
  },
  {
    icon: Truck,
    title: "التتبع من المصنع للعميل",
    titleEn: "Factory-to-Customer Traceability",
    text: "نظام متكامل لتتبع الدُفعات وضمان وصول المنتج بنفس جودة خط الإنتاج.",
    textEn: "End-to-end batch traceability ensures every delivery arrives with full production-line quality.",
  },
  {
    icon: Recycle,
    title: "الاستدامة والبيئة",
    titleEn: "Sustainability & Environment",
    text: "نستخدم مواد قابلة لإعادة التدوير ونعمل على تقليل البصمة الكربونية لعملياتنا الإنتاجية.",
    textEn: "Recyclable food-grade materials and continuous efforts to reduce our manufacturing carbon footprint.",
  },
];

export default function Quality() {
  const { isEn, t } = useLanguage();
  return (
    <div dir={isEn ? "ltr" : "rtl"} className="pt-20 min-h-screen">
      <Helmet>
        <title>{t("الجودة والسلامة الصناعية | مجموعة حكيم", "Quality & Industrial Safety | Hakim Group")}</title>
        <meta
          name="description"
          content="منظومة الجودة الشاملة والسلامة الغذائية في مجموعة حكيم. شهادات ISO 9001 و ISO 22000 ومختبرات الفحص الكيميائي والميكانيكي."
        />
        <link rel="canonical" href="https://hakim-chi.vercel.app/quality" />
      </Helmet>
      {/* Header */}
      <section className="bg-brand-blue text-white py-16 px-4 sm:px-6 lg:px-8 text-center">
        <motion.span
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="inline-block px-4 py-1 rounded-full bg-white/10 text-xs font-bold mb-4"
        >
          ISO & HACCP
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="text-3xl sm:text-4xl font-black mb-3"
        >
          {t("الجودة والسلامة", "Quality & Safety")}
        </motion.h1>
        <p className="text-blue-200 text-sm max-w-lg mx-auto">
          {t(
            "التزامنا بالجودة ليس شعاراً — إنه نظام متكامل يبدأ من اختيار المادة الخام ولا ينتهي إلا بوصول المنتج لعميلنا.",
            "Our commitment to quality is not a slogan — it is an integrated system from raw material selection to final customer delivery."
          )}
        </p>
      </section>

      {/* Pillars */}
      <section className="py-16 sm:py-20 bg-gray-50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {pillars.map((p, i) => {
              const Icon = p.icon;
              return (
                <motion.div
                  key={p.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ y: -4 }}
                  className="card p-7 flex gap-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm"
                >
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
                    <Icon size={24} className="text-brand-blue" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 mb-2">{isEn ? p.titleEn : p.title}</h3>
                    <p className="text-gray-500 text-sm leading-relaxed">{isEn ? p.textEn : p.text}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
