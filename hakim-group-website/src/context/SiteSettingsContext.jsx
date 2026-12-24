// src/context/SiteSettingsContext.jsx
// Single Source of Truth for Hakim Group brand info, contacts, KPIs, and feature flags.
import { createContext, useContext, useEffect, useState } from "react";
import { API_URL } from "../config/api";

export const DEFAULT_SITE_SETTINGS = {
  brand_name_ar: "مجموعة حكيم الصناعية",
  brand_name_en: "Hakim Group",
  hq_address_ar: "65 شارع مصطفى النحاس - الحي الثامن - مدينة نصر - القاهرة - 11765 - مصر",
  hq_address_en: "65 Mostafa El-Nahas St., 8th District, Nasr City, Cairo 11765, Egypt",
  factory_address_ar: "المنطقة الصناعية، العاشر من رمضان، الشرقية، مصر",
  factory_address_en: "Industrial Zone, 10th of Ramadan City, Sharqia, Egypt",
  hotline_mobile: "+201144505900",
  whatsapp_number: "201144505900",
  email: "info@hakimplast.net",
  working_hours_ar: "السبت – الخميس: 9:00 صباحاً – 5:00 مساءً",
  working_hours_en: "Saturday – Thursday: 9:00 AM – 5:00 PM",
  socials: {
    facebook: "https://www.facebook.com/share/1BywyvTx9T/?mibextid=wwXIfr",
    instagram: "https://www.instagram.com/hakimgroupofficial",
    linkedin: "https://www.linkedin.com/company/hakim-misr-paco",
  },
  kpis: {
    years: 50,
    clients: 4000,
    branches: 31,
    factories: 4,
    export_markets: 25,
    area_sqm: 255000,
  },
  ai_enabled: true,
};

const SiteSettingsContext = createContext({
  settings: DEFAULT_SITE_SETTINGS,
  loaded: false,
  buildWhatsAppUrl: (text = "") =>
    `https://wa.me/${DEFAULT_SITE_SETTINGS.whatsapp_number}${text ? `?text=${encodeURIComponent(text)}` : ""}`,
  refreshSettings: async () => {},
});

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SITE_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  const fetchSettings = async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(`${API_URL}/settings`, { signal: controller.signal });
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data === "object") {
          setSettings({
            ...DEFAULT_SITE_SETTINGS,
            ...data,
            socials: { ...DEFAULT_SITE_SETTINGS.socials, ...(data.socials || {}) },
            kpis: { ...DEFAULT_SITE_SETTINGS.kpis, ...(data.kpis || {}) },
          });
        }
      }
    } catch {
      // Keep verified DEFAULT_SITE_SETTINGS if API is offline or not yet migrated
    } finally {
      clearTimeout(timer);
      setLoaded(true);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const cleanWhatsapp = String(settings.whatsapp_number || DEFAULT_SITE_SETTINGS.whatsapp_number).replace(/[^\d]/g, "");
  const buildWhatsAppUrl = (text = "") =>
    `https://wa.me/${cleanWhatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

  return (
    <SiteSettingsContext.Provider
      value={{
        settings,
        loaded,
        buildWhatsAppUrl,
        refreshSettings: fetchSettings,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
