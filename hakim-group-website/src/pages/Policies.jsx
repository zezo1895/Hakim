// src/pages/Policies.jsx
import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { ShieldCheck } from "lucide-react";
import { API_URL } from "../config/api";

const FALLBACK_POLICIES = [
  { policy_key: "privacy", title_ar: "سياسة الخصوصية", body_ar: "تلتزم مجموعة حكيم الصناعية بحماية خصوصية بيانات عملائنا وزوار موقعنا. تُستخدم بيانات التواصل وطلبات التسعير فقط للرد على استفساراتكم." },
  { policy_key: "terms", title_ar: "الشروط والأحكام", body_ar: "تخضع جميع طلبات التوريد والتصنيع المخصص للكميات والأسعار المتفق عليها في عرض السعر الرسمي الصادر عن إدارة المبيعات." },
  { policy_key: "refund", title_ar: "سياسة الاستبدال والاسترجاع", body_ar: "يحق للعميل فحص الطلبية عند الاستلام وإبلاغ إدارة خدمة العملاء عن أي عيوب تصنيع خلال 7 أيام عمل." },
  { policy_key: "cookies", title_ar: "سياسة ملفات الارتباط (Cookies)", body_ar: "يستخدم الموقع ذاكرة المتصفح المحلية لحفظ سلة طلب التسعير وتفضيلات الفلاتر لتحسين تجربة التصفح." },
];

export default function Policies() {
  const [policies, setPolicies] = useState(FALLBACK_POLICIES);

  useEffect(() => {
    fetch(`${API_URL}/policies`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (Array.isArray(d) && d.length > 0) setPolicies(d); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.replace("#", "");
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 200);
    }
  }, [policies]);

  return (
    <div dir="rtl" className="pt-20 min-h-screen bg-slate-50">
      <Helmet>
        <title>السياسات القانونية | مجموعة حكيم الصناعية</title>
        <meta name="description" content="سياسة الخصوصية، الشروط والأحكام، سياسة الاستبدال والاسترجاع، وسياسة ملفات الارتباط لمجموعة حكيم الصناعية." />
      </Helmet>

      <section className="bg-brand-blue text-white py-14 px-4 text-center">
        <h1 className="text-3xl font-black mb-2">السياسات القانونية</h1>
        <p className="text-blue-200 text-sm">الخصوصية، الشروط والأحكام، الاسترجاع، وملفات الارتباط.</p>
      </section>

      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        {policies.map((p) => (
          <section key={p.policy_key} id={p.policy_key} className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 scroll-mt-28 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-2">
              <ShieldCheck size={20} className="text-brand-blue" />
              {p.title_ar}
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">{p.body_ar}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
