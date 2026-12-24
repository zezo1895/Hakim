// src/sections/Clients.jsx
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { Building2 } from "lucide-react";
import { API_URL } from "../config/api";
import { useSiteSettings } from "../context/SiteSettingsContext";

// القائمة الرسمية الـ 20 الموثقة للعملاء كـ fallback حتى تحميل الـ API
const DEFAULT_CLIENTS = [
  "Cook Door", "Bazooka", "Tseppas", "Metro Market", "HyperOne",
  "EgyptAir", "Froneri", "Nestlé", "Baskin-Robbins", "Pizza Hut",
  "KFC", "Americana", "Tom & Basal", "Sayed Hanafy", "M'oishî",
  "El Malky", "Madina El Monawara", "Healthy Milk", "Dina Farms", "Prego",
].map((name) => ({ name, logo_url: null }));

function ClientCard({ client }) {
  return (
    <div className="shrink-0 mx-2.5 px-5 py-3 bg-white rounded-xl border border-slate-200/80 shadow-sm hover:border-brand-blue/30 hover:shadow-md transition-all duration-200 flex items-center gap-3 select-none min-w-[160px] justify-center">
      {client.logo_url ? (
        <img
          src={client.logo_url}
          alt={client.name}
          loading="lazy"
          className="h-8 max-w-[110px] object-contain"
        />
      ) : (
        <>
          <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-brand-blue shrink-0">
            <Building2 size={14} />
          </div>
          <span dir="ltr" className="text-xs sm:text-sm font-black text-slate-800 tracking-tight whitespace-nowrap">
            {client.name}
          </span>
        </>
      )}
    </div>
  );
}

export default function Clients() {
  const { settings } = useSiteSettings();
  const [clients, setClients] = useState(DEFAULT_CLIENTS);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    fetch(`${API_URL}/clients`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setClients(data);
      })
      .catch(() => {});
  }, []);

  const marqueeClients = [...clients, ...clients];

  return (
    <section dir="rtl" className="py-14 sm:py-18 bg-slate-50/60 border-b border-slate-200/80 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="section-badge">شركاء النجاح</span>
          <h2 className="section-title mb-3">
            يثق بنا كبرى العلامات والشركات
          </h2>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={inView ? { scaleX: 1 } : { scaleX: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="w-16 h-1 bg-brand-blue mx-auto rounded-full origin-center mb-3"
          />
          <p className="section-subtitle mx-auto">
            أكثر من <span dir="ltr" className="font-bold font-mono">{Number(settings.kpis?.clients || 4000).toLocaleString()}+</span> عميل ومصنع ومطعم يعتمدون على منتجات مجموعة حكيم كشريك توريد استراتيجي.
          </p>
        </div>
      </div>

      {/* Marquee Row — forced dir="ltr" so x: ["0%", "-50%"] loops seamlessly forever */}
      <div ref={ref} dir="ltr" className="relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-12 sm:w-24 bg-gradient-to-l from-slate-50/95 to-transparent z-10 pointer-events-none" />
        <div className="absolute left-0 top-0 bottom-0 w-12 sm:w-24 bg-gradient-to-r from-slate-50/95 to-transparent z-10 pointer-events-none" />

        <motion.div
          animate={shouldReduceMotion ? {} : { x: ["0%", "-50%"] }}
          transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
          className="flex w-max"
        >
          {marqueeClients.map((client, idx) => (
            <ClientCard key={`${client.name}-${idx}`} client={client} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
