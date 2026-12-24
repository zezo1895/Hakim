import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import Home from "./pages/Home";
import About from "./pages/About";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import AluminiumCatalog from "./pages/AluminiumCatalog";
import Quality from "./pages/Quality";
import Certificates from "./pages/Certificates";
import Contact from "./pages/Contact";
import Catalogs from "./pages/Catalogs";
import Branches from "./pages/Branches";
import News from "./pages/News";
import NewsDetail from "./pages/NewsDetail";
import Manufacturing from "./pages/Manufacturing";
import Policies from "./pages/Policies";
import NotFound from "./pages/NotFound";

import Admin from "./pages/Admin";
import TVShowcase from "./pages/TVShowcase";
import TVConfig from "./pages/TVConfig";
import TVGate from "./components/TVGate";    
import { HelmetProvider } from "react-helmet-async";
import { QuoteProvider } from "./context/QuoteContext";
import { SiteSettingsProvider } from "./context/SiteSettingsContext";
import { LanguageProvider, useLanguage } from "./context/LanguageContext";
import { ThemeProvider } from "./context/ThemeContext";
import QuoteCart from "./components/QuoteCart";    
import AIChatBot from "./components/AIChatBot";

// ─────────────────────────────────────────────────────────────
// /tv و /tv-config صفحات مستقلة تمامًا عن الموقع الأساسي:
// من غير Navbar ومن غير Footer، Full Screen حقيقي.
// كل صفحات الموقع التانية شغالة زي ما هي بالظبط من غير أي تعديل.
// ─────────────────────────────────────────────────────────────
function AppShell() {
  const location = useLocation();
  const { isEn } = useLanguage();
  const isKiosk = location.pathname.startsWith("/tv");

  if (isKiosk) {
    return (
      <TVGate>
        <Routes>
          <Route path="/tv" element={<TVShowcase />} />
          <Route path="/tv-config" element={<TVConfig />} />
        </Routes>
      </TVGate>
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-arabic bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300" dir={isEn ? "ltr" : "rtl"}>
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <Routes location={location} key={location.pathname}>
            <Route path="/"              element={<Home />} />
            <Route path="/about"         element={<About />} />
            <Route path="/products"      element={<Products />} />
            <Route path="/products/:id"  element={<ProductDetail />} />
            <Route path="/aluminium"     element={<AluminiumCatalog />} />
            <Route path="/quality"       element={<Quality />} />
            <Route path="/certificates"  element={<Certificates />} />
            <Route path="/contact"       element={<Contact />} />
            <Route path="/branches"      element={<Branches />} />
            <Route path="/news"          element={<News />} />
            <Route path="/news/:slug"    element={<NewsDetail />} />
            <Route path="/manufacturing" element={<Manufacturing />} />
            <Route path="/policies"      element={<Policies />} />
            <Route path="/catalogs"      element={<Catalogs />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AnimatePresence>
      </main>
      <Footer />
      <QuoteCart />
      <AIChatBot />
    </div>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <LanguageProvider>
          <SiteSettingsProvider>
            <QuoteProvider>
              <BrowserRouter>
                <ScrollToTop />
                <AppShell />
              </BrowserRouter>
            </QuoteProvider>
          </SiteSettingsProvider>
        </LanguageProvider>
      </ThemeProvider>
    </HelmetProvider>
  );
}