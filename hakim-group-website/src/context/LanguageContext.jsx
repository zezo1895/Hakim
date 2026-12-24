// src/context/LanguageContext.jsx
// Lightweight bilingual AR / EN context with automatic RTL / LTR switching.
import { createContext, useContext, useEffect, useState, useCallback } from "react";

const LANG_KEY = "hakim_site_lang";

const LanguageContext = createContext({
  lang: "ar",
  isEn: false,
  toggleLang: () => {},
  setLang: () => {},
  t: (ar) => ar,
  pick: (obj, field) => obj?.[field] || "",
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved === "en" ? "en" : "ar";
    } catch {
      return "ar";
    }
  });

  const isEn = lang === "en";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isEn ? "ltr" : "rtl";
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {}
  }, [lang, isEn]);

  const setLang = useCallback((next) => {
    setLangState(next === "en" ? "en" : "ar");
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === "ar" ? "en" : "ar"));
  }, []);

  // Inline bilingual helper: t("الرئيسية", "Home")
  const t = useCallback((ar, en) => (lang === "en" && en ? en : ar), [lang]);

  // DB row helper: pick(product, "name") -> uses name_en when lang === "en", fallback to name / name_ar
  const pick = useCallback(
    (obj, field) => {
      if (!obj) return "";
      if (lang === "en") {
        return obj[`${field}_en`] || obj[`${field}_ar`] || obj[field] || "";
      }
      return obj[`${field}_ar`] || obj[field] || obj[`${field}_en`] || "";
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, isEn, toggleLang, setLang, t, pick }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
