// src/sections/Clients.jsx
import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { Building2 } from "lucide-react";
import { API_URL } from "../config/api";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { useLanguage } from "../context/LanguageContext";

// القائمة الرسمية الـ 20 الموثقة للعملاء مع روابط ImageKit كـ fallback فوري حتى تحميل الـ API
const DEFAULT_CLIENTS = [
  { name: "Cook Door", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/cookdoor.webp" },
  { name: "Bazooka", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/bazooka.webp" },
  { name: "Tseppas", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/tseppas.webp" },
  { name: "Metro Market", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/metro-market.webp" },
  { name: "HyperOne", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/1798110894130_hyper1_5hCm5YQ4b.webp" },
  { name: "EgyptAir", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/egyptair.webp" },
  { name: "Froneri", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/froneri.webp" },
  { name: "Nestlé", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/nestle.webp" },
  { name: "Baskin-Robbins", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/baskin-robbins.webp" },
  { name: "Pizza Hut", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/pizza-hut.webp" },
  { name: "KFC", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/kfc.webp" },
  { name: "Americana", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/americana.webp" },
  { name: "Tom & Basal", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/tom-and-basal.webp" },
  { name: "Sayed Hanafy", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/sayed-hanafy.webp" },
  { name: "M'oishî", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/moishy.webp" },
  { name: "El Malky", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/elmalky.webp" },
  { name: "Madina El Monawara", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/madina-el-monawara.jpeg" },
  { name: "Healthy Milk", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/healthy-milk.webp" },
  { name: "Dina Farms", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/dina-farms.webp" },
  { name: "Prego", logo_url: "https://ik.imagekit.io/wdtbpfrpv/hakim-group/clients/prego.webp" },
];

const DEFAULT_LOGO_MAP = Object.fromEntries(
  DEFAULT_CLIENTS.map((c) => [c.name.toLowerCase(), c.logo_url])
);

const LOGO_SCALE = {
  KFC: 1.35,
  "Pizza Hut": 1.15,
  "Baskin-Robbins": 1.15,
  Nestlé: 1.18,
  EgyptAir: 1.2,
  "Madina El Monawara": 1.28,
  "El Malky": 1.2,
  "M'oishî": 1.28,
  "Sayed Hanafy": 1.12,
  "Tom & Basal": 1.15,
  "Metro Market": 0.9,
  Froneri: 0.95,
};

function ClientCard({ client }) {
  const [imgFailed, setImgFailed] = useState(false);
  const scale = LOGO_SCALE[client.name] || 1;
  return (
    <div
      title={client.name}
      className="client-logo-surface shrink-0 mx-3 px-4 py-3 bg-white rounded-2xl border border-slate-200/80 dark:border-slate-700 shadow-sm hover:-translate-y-1.5 hover:border-brand-blue/40 hover:shadow-lg hover:ring-2 hover:ring-brand-blue/10 transition-all duration-300 ease-out flex items-center justify-center select-none w-44 h-24 sm:w-48 sm:h-28 group overflow-hidden"
    >
      {client.logo_url && !imgFailed ? (
        <span
          style={{ transform: `scale(${scale})` }}
          className="flex items-center justify-center w-full h-full"
        >
          <img
            src={client.logo_url}
            alt={client.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="max-h-16 sm:max-h-[72px] max-w-[144px] object-contain transition-transform duration-300 ease-out group-hover:scale-110"
          />
        </span>
      ) : (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-brand-blue shrink-0 transition-transform duration-300 group-hover:scale-110">
            <Building2 size={16} />
          </div>
          <span dir="ltr" className="text-xs sm:text-sm font-black text-slate-800 tracking-tight whitespace-nowrap">
            {client.name}
          </span>
        </div>
      )}
    </div>
  );
}

export default function Clients() {
  const { settings } = useSiteSettings();
  const { isEn, t } = useLanguage();
  const [clients, setClients] = useState(DEFAULT_CLIENTS);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  useEffect(() => {
    fetch(`${API_URL}/clients`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setClients(
            data.map((c) => ({
              ...c,
              logo_url: c.logo_url || DEFAULT_LOGO_MAP[String(c.name || "").toLowerCase()] || null,
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const marqueeClients = [...clients, ...clients];

  return (
    <section dir={isEn ? "ltr" : "rtl"} className="py-14 sm:py-18 bg-slate-50/60 dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="section-badge">{t("شركاء النجاح", "Our Partners")}</span>
          <h2 className="section-title mb-3">
            {t("يثق بنا كبرى العلامات والشركات", "Trusted by Leading Brands")}
          </h2>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={inView ? { scaleX: 1 } : { scaleX: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="w-16 h-1 bg-brand-blue mx-auto rounded-full origin-center mb-3"
          />
          <p className="section-subtitle mx-auto">
            {isEn ? (
              <>Over <span dir="ltr" className="font-bold font-mono">{Number(settings.kpis?.clients || 4000).toLocaleString()}+</span> clients, factories, and restaurants rely on Hakim Group as a strategic supply partner.</>
            ) : (
              <>أكثر من <span dir="ltr" className="font-bold font-mono">{Number(settings.kpis?.clients || 4000).toLocaleString()}+</span> عميل ومصنع ومطعم يعتمدون على منتجات مجموعة حكيم كشريك توريد استراتيجي.</>
            )}
          </p>
        </div>
      </div>

      {/* Marquee Row — forced dir="ltr" so x: ["0%", "-50%"] loops seamlessly forever */}
      <div ref={ref} dir="ltr" className="clients-marquee-wrapper relative overflow-hidden py-3">
        <div className="absolute right-0 top-0 bottom-0 w-12 sm:w-24 bg-gradient-to-l from-slate-50/95 dark:from-slate-950/95 to-transparent z-10 pointer-events-none" />
        <div className="absolute left-0 top-0 bottom-0 w-12 sm:w-24 bg-gradient-to-r from-slate-50/95 dark:from-slate-950/95 to-transparent z-10 pointer-events-none" />

        <div className="clients-marquee-track flex w-max">
          {marqueeClients.map((client, idx) => (
            <ClientCard key={`${client.name}-${idx}`} client={client} />
          ))}
        </div>
      </div>
    </section>
  );
}
