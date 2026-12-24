// src/components/QuoteCart.jsx
import React, { useEffect, useState } from "react";
import { useQuote } from "../context/QuoteContext";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { API_URL } from "../config/api";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trash2, Send, ShoppingCart, Plus, Minus, CheckCircle2 } from "lucide-react";

export default function QuoteCart() {
  const {
    cart,
    totalItems,
    removeFromCart,
    incrementQty,
    decrementQty,
    updateQty,
    isCartOpen,
    setIsCartOpen,
    toast,
    dismissToast,
  } = useQuote();
  const { buildWhatsAppUrl } = useSiteSettings();
  const [submitting, setSubmitting] = useState(false);

  // Close with Escape key
  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsCartOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  const handleSendQuote = async () => {
    if (cart.length === 0 || submitting) return;
    setSubmitting(true);

    // Save quote request in backend DB before opening WhatsApp (non-blocking if API not deployed yet)
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      await fetch(`${API_URL}/quotes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          source: "cart",
          items: cart.map((p) => ({
            id: p.id,
            name: p.name,
            code: p.code || null,
            qty: parseInt(p.qty, 10) || 1,
          })),
        }),
      }).catch(() => {});
      clearTimeout(timer);
    } catch {
      // Never block WhatsApp redirect
    }

    let text = "مرحباً، أود الاستفسار عن عرض سعر للمنتجات التالية:\n\n";
    cart.forEach((p, i) => {
      const qty = parseInt(p.qty, 10) || 1;
      text += `${i + 1}- ${p.name} (كود: ${p.code || "بدون"}) — الكمية: ${qty} كرتونة/وحدة\n`;
    });

    window.open(buildWhatsAppUrl(text), "_blank", "noopener,noreferrer");
    setSubmitting(false);
    setIsCartOpen(false);
  };

  return (
    <>
      {/* Lightweight Toast notification (instead of forcing drawer open) */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            dir="rtl"
            className="fixed bottom-20 right-4 left-4 sm:left-auto sm:right-6 sm:bottom-6 z-[70] max-w-sm bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-white/10 flex items-center gap-3"
          >
            <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
            <span className="text-xs sm:text-sm font-semibold flex-1 line-clamp-2">{toast.message}</span>
            <button
              type="button"
              onClick={() => {
                dismissToast();
                setIsCartOpen(true);
              }}
              className="shrink-0 px-2.5 py-1 rounded-lg bg-brand-green hover:bg-brand-greenDark text-white text-xs font-bold transition"
            >
              عرض السلة
            </button>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="إغلاق الإشعار"
              className="p-1 text-slate-400 hover:text-white shrink-0"
            >
              <X size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Button */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setIsCartOpen(true)}
        aria-label="فتح سلة طلب عرض السعر"
        className="fixed bottom-4 left-4 md:bottom-6 md:left-6 z-40 bg-[#25D366] text-white p-3 md:p-4 rounded-full shadow-2xl flex items-center justify-center border-2 border-white"
        title="طلب عرض سعر"
      >
        <ShoppingCart size={22} className="md:w-7 md:h-7" />
        {totalItems > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[11px] font-black min-w-[24px] h-6 md:min-w-[28px] md:h-7 px-1 rounded-full flex items-center justify-center shadow-md border-2 border-white"
          >
            {totalItems}
          </motion.span>
        )}
      </motion.button>

      {/* Cart Sidebar */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="fixed top-0 left-0 bottom-0 w-[92%] max-w-sm bg-white z-[60] shadow-2xl flex flex-col"
              dir="rtl"
            >
              <div className="p-5 flex items-center justify-between border-b border-gray-100 bg-gray-50">
                <h2 className="text-lg font-bold text-brand-blue flex items-center gap-2">
                  <ShoppingCart size={20} className="text-brand-green" />
                  <span>قائمة طلب التسعير</span>
                  {cart.length > 0 && (
                    <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-brand-blue/10 text-brand-blue">
                      {cart.length} صنف
                    </span>
                  )}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  aria-label="إغلاق سلة طلب التسعير"
                  className="p-2 hover:bg-gray-200 rounded-full transition"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-5">
                {cart.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-4">
                    <ShoppingCart size={48} className="opacity-20" />
                    <p className="text-sm text-center">القائمة فارغة. أضف منتجات لطلب عرض سعر.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {cart.map((p) => (
                      <div key={p.id} className="bg-white border border-gray-100 p-3.5 rounded-2xl shadow-sm space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-gray-800 leading-snug">{p.name}</p>
                            {p.code && (
                              <p className="text-xs text-gray-500 mt-1">
                                كود: <span dir="ltr" className="font-mono inline-block">{p.code}</span>
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(p.id)}
                            aria-label={`حذف ${p.name} من السلة`}
                            className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition shrink-0"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>

                        {/* Quantity stepper (+ / -) */}
                        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                          <span className="text-xs font-semibold text-gray-500">الكمية (كرتونة/وحدة):</span>
                          <div className="flex items-center gap-1.5" dir="ltr">
                            <button
                              type="button"
                              onClick={() => decrementQty(p.id)}
                              aria-label="تقليل الكمية"
                              className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 transition"
                            >
                              <Minus size={14} />
                            </button>
                            <input
                              type="number"
                              min={1}
                              max={100000}
                              value={p.qty || 1}
                              onChange={(e) => updateQty(p.id, e.target.value)}
                              aria-label={`كمية ${p.name}`}
                              className="w-14 h-7 text-center text-xs font-bold font-mono border border-gray-200 rounded-lg focus:outline-none focus:border-brand-blue"
                            />
                            <button
                              type="button"
                              onClick={() => incrementQty(p.id)}
                              aria-label="زيادة الكمية"
                              className="w-7 h-7 rounded-lg bg-brand-blue/10 hover:bg-brand-blue/20 flex items-center justify-center text-brand-blue transition"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-4 sm:p-5 border-t border-gray-100 bg-gray-50 space-y-2">
                  <div className="flex items-center justify-between text-xs text-gray-500 px-1">
                    <span>إجمالي الأصناف: {cart.length}</span>
                    <span>إجمالي الكميات: {totalItems}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSendQuote}
                    disabled={submitting}
                    className="w-full flex justify-center items-center gap-2 bg-[#25D366] hover:bg-[#1EBE5D] disabled:opacity-60 text-white py-3.5 rounded-xl font-bold text-base shadow-lg shadow-green-500/30 transition-transform active:scale-95"
                  >
                    <Send size={18} />
                    <span>{submitting ? "جاري تسجيل الطلب..." : "إرسال الطلب عبر واتساب"}</span>
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
