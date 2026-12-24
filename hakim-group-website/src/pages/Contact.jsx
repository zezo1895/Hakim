// src/pages/Contact.jsx
import { useState } from "react";
import { motion } from "framer-motion";
import { Phone, Mail, MapPin, MessageCircle, Send, Clock } from "lucide-react";
import { Helmet } from "react-helmet-async";
import BranchesMap from "../components/BranchesMap";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { useLanguage } from "../context/LanguageContext";

export default function Contact() {
  const { settings, buildWhatsAppUrl } = useSiteSettings();
  const { isEn, t } = useLanguage();
  const [form, setForm] = useState({ name: "", company: "", phone: "", message: "" });
  const [sent, setSent] = useState(false);

  const handle = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const msg = `مرحباً، أنا ${form.name} من شركة ${form.company}.\nرقم تواصل: ${form.phone}\n${form.message}`;
    window.open(buildWhatsAppUrl(msg), "_blank", "noopener,noreferrer");
    setSent(true);
  };

  const whatsappQuickUrl = buildWhatsAppUrl("مرحباً، أريد التواصل مع فريق المبيعات");
  const telHref = `tel:${String(settings.hotline_mobile || "").replace(/\s+/g, "")}`;

  const inputClass =
    "w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue transition-all bg-white";

  return (
    <div dir={isEn ? "ltr" : "rtl"} className="pt-20 min-h-screen bg-gray-50">
      <Helmet>
        <title>تواصل مع {settings.brand_name_ar} | خريطة الفروع وأرقام المبيعات</title>
        <meta
          name="description"
          content="تواصل مع إدارة مبيعات مجموعة حكيم الصناعية. المقر الرئيسي بمدينة نصر، مصانع العاشر من رمضان، أرقام الهواتف الموحدة، وخدمة العملاء عبر الواتساب."
        />
        <link rel="canonical" href="https://hakim-chi.vercel.app/contact" />
        <meta property="og:title" content="تواصل مع مجموعة حكيم الصناعية | الفروع والمصانع" />
        <meta property="og:description" content="المقر الرئيسي بمدينة نصر ومصانع العاشر من رمضان، أرقام المبيعات المباشرة وخدمة العملاء." />
        <meta property="og:url" content="https://hakim-chi.vercel.app/contact" />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ContactPage",
            "name": "صفحة التواصل مع مجموعة حكيم الصناعية",
            "url": "https://hakim-chi.vercel.app/contact",
            "description": "عناوين المقر الرئيسي والمصانع وأرقام الهواتف وخدمة العملاء لمجموعة حكيم الصناعية",
            "mainEntity": {
              "@type": "Corporation",
              "name": settings.brand_name_ar,
              "telephone": settings.hotline_mobile,
              "email": settings.email,
              "address": {
                "@type": "PostalAddress",
                "streetAddress": settings.hq_address_ar,
                "addressLocality": "القاهرة",
                "addressRegion": "القاهرة",
                "postalCode": "11765",
                "addressCountry": "EG"
              }
            }
          })}
        </script>
      </Helmet>

      {/* Header */}
      <section className="bg-brand-blue text-white py-16 px-4 sm:px-6 lg:px-8 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl sm:text-4xl font-black mb-3"
        >
          {t("تواصل معنا", "Contact Us")}
        </motion.h1>
        <p className="text-blue-200 text-sm max-w-md mx-auto">
          {isEn ? (settings.working_hours_en || settings.working_hours_ar) : settings.working_hours_ar}
        </p>
      </section>

      {/* Contact Form & Quick Info */}
      <section className="py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10">

          {/* Contact info (Single Source of Truth) */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-800 mb-5">{t("معلومات التواصل الرسمية", "Official Contact Info")}</h2>

            <div className="card p-5 flex items-start gap-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                <MapPin size={20} className="text-brand-blue" />
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">{t("المقر الرئيسي", "Headquarters")}</p>
                <p className="text-gray-800 font-semibold text-sm">{isEn ? (settings.hq_address_en || settings.hq_address_ar) : settings.hq_address_ar}</p>
              </div>
            </div>

            <div className="card p-5 flex items-start gap-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                <Phone size={20} className="text-brand-blue" />
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">{t("الخط الموحد والمبيعات", "Sales Hotline")}</p>
                <a href={telHref} className="text-gray-800 hover:text-brand-blue font-semibold text-sm font-mono inline-block" dir="ltr">
                  {settings.hotline_mobile}
                </a>
              </div>
            </div>

            <div className="card p-5 flex items-start gap-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                <Mail size={20} className="text-brand-blue" />
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">{t("البريد الإلكتروني", "Email")}</p>
                <a href={`mailto:${settings.email}`} className="text-gray-800 hover:text-brand-blue font-semibold text-sm inline-block" dir="ltr">
                  {settings.email}
                </a>
              </div>
            </div>

            <div className="card p-5 flex items-start gap-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                <Clock size={20} className="text-brand-blue" />
              </div>
              <div>
                <p className="text-xs text-gray-400 mb-0.5">{t("مواعيد عمل الإدارة", "Working Hours")}</p>
                <p className="text-gray-800 font-semibold text-sm">{isEn ? (settings.working_hours_en || settings.working_hours_ar) : settings.working_hours_ar}</p>
              </div>
            </div>

            {/* WhatsApp quick link */}
            <motion.a
              href={whatsappQuickUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02, boxShadow: "0 8px 28px rgba(45,122,58,0.35)" }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center justify-center gap-3 w-full py-4 bg-brand-green hover:bg-brand-greenDark text-white font-bold rounded-2xl shadow-md transition-colors"
            >
              <MessageCircle size={20} />
              <span>
                {t("واتساب المبيعات الموحد", "Sales WhatsApp")} — <span dir="ltr" className="font-mono">{settings.hotline_mobile}</span>
              </span>
            </motion.a>
          </div>

          {/* Contact form */}
          <div className="card p-7 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <h2 className="text-xl font-bold text-gray-800 mb-6">{t("أرسل رسالة فورية", "Send a Quick Message")}</h2>

            {sent ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-12 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                  <Send size={28} className="text-brand-green" />
                </div>
                <h3 className="font-bold text-gray-800 mb-2">{t("تم تجهيز الرسالة!", "Message ready!")}</h3>
                <p className="text-gray-400 text-sm mb-4">{t("سيتواصل معك فريقنا في أقرب وقت.", "Our team will reply shortly.")}</p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="text-xs font-bold text-brand-blue hover:underline"
                >
                  {t("إرسال رسالة أخرى", "Send another message")}
                </button>
              </motion.div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">{t("الاسم", "Full Name")}</label>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handle}
                      required
                      placeholder={t("اسمك الكامل", "Your full name")}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">{t("الشركة", "Company")}</label>
                    <input
                      name="company"
                      value={form.company}
                      onChange={handle}
                      placeholder={t("اسم شركتك", "Company name")}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">{t("رقم الهاتف", "Phone Number")}</label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handle}
                    required
                    dir="ltr"
                    placeholder="01x xxxx xxxx"
                    className={inputClass + (isEn ? " text-left" : " text-right")}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">{t("رسالتك", "Message")}</label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handle}
                    required
                    rows={4}
                    placeholder={t("اكتب تفاصيل طلبك أو استفسارك...", "Describe your inquiry or order requirements...")}
                    className={inputClass + " resize-none"}
                  />
                </div>

                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02, boxShadow: "0 4px 20px rgba(26,58,107,0.25)" }}
                  whileTap={{ scale: 0.97 }}
                  className="w-full py-3.5 bg-brand-blue text-white font-bold rounded-xl hover:bg-brand-blueDark transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send size={16} />
                  {t("إرسال عبر الواتساب", "Send via WhatsApp")}
                </motion.button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Interactive Branches & Production Complex Map Section */}
      <BranchesMap className="border-t border-slate-200/80 bg-white" />
    </div>
  );
}
