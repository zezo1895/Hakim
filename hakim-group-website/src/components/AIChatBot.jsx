// src/components/AIChatBot.jsx
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Bot, User, Sparkles, Loader2, MessageCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { API_URL } from "../config/api";
import { useSiteSettings } from "../context/SiteSettingsContext";

const DEFAULT_WELCOME = "أهلاً بيك في حكيم جروب! 🌟 أنا المساعد الذكي، أقدر أساعدك إزاي في اختيار أنسب خامات التغليف؟";
const REQUEST_TIMEOUT_MS = 15000;

export default function AIChatBot() {
  const { settings, buildWhatsAppUrl } = useSiteSettings();
  const [isOpen, setIsOpen] = useState(false);
  const [aiAvailable, setAiAvailable] = useState(true);
  const [messages, setMessages] = useState([
    { role: "model", text: DEFAULT_WELCOME }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Check AI service health & custom welcome message on mount
  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    const init = async () => {
      try {
        const [healthRes, welcomeRes] = await Promise.all([
          fetch(`${API_URL}/ai/health`, { signal: controller.signal }).catch(() => null),
          fetch(`${API_URL}/ai/welcome`, { signal: controller.signal }).catch(() => null),
        ]);

        if (!mounted) return;

        if (healthRes && healthRes.ok) {
          const health = await healthRes.json().catch(() => null);
          if (health && health.ok === false) {
            setAiAvailable(false);
          } else if (health && health.ok === true) {
            setAiAvailable(true);
          }
        } else if (healthRes && healthRes.status >= 500) {
          setAiAvailable(false);
        }

        if (welcomeRes && welcomeRes.ok) {
          const data = await welcomeRes.json().catch(() => ({}));
          if (data.welcome_message) {
            setMessages([{ role: "model", text: data.welcome_message }]);
          }
        }
      } catch {
        // Silent fallback — keep button usable with graceful WhatsApp fallback on send
      } finally {
        clearTimeout(timer);
      }
    };

    init();
    return () => {
      mounted = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  // Close with Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // If disabled in site_settings or health explicitly reports unavailable, hide floating button cleanly
  if (settings.ai_enabled === false || !aiAvailable) {
    return null;
  }

  const sendMessage = async (e) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim().slice(0, 500);
    setInput("");

    // Optimistic UI update
    const newMessages = [...messages, { role: "user", text: userText }];
    setMessages(newMessages);
    setLoading(true);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(`${API_URL}/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message: userText,
          history: messages,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.text) {
        const fallbackText =
          data.error ||
          "عفواً، المساعد الذكي غير متاح حالياً. يسعدنا مساعدتك فوراً عبر الواتساب.";
        setMessages((prev) => [
          ...prev,
          { role: "model", text: fallbackText, isFallback: true },
        ]);
        return;
      }

      setMessages((prev) => [...prev, { role: "model", text: data.text }]);
    } catch (error) {
      const isAbort = error?.name === "AbortError";
      const fallbackMsg = isAbort
        ? "استغرق المساعد الذكي وقتاً أطول من المعتاد للرد. يمكنك المحاولة مرة أخرى أو التواصل معنا مباشرة عبر الواتساب."
        : "عفواً، تعذر الاتصال بالمساعد الذكي حالياً. يمكنك التواصل معنا مباشرة عبر الواتساب وسيرد عليك فريق المبيعات فوراً.";
      setMessages((prev) => [
        ...prev,
        { role: "model", text: fallbackMsg, isFallback: true },
      ]);
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Action Button — stacked cleanly on left on mobile to avoid overlapping RTL hero/filters/footer */}
      <motion.button
        type="button"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setIsOpen(true)}
        aria-label="فتح المساعد الذكي"
        title="المساعد الذكي"
        className={`fixed bottom-[76px] left-4 md:bottom-6 md:left-24 z-40 bg-gradient-to-r from-blue-600 to-brand-blue text-white p-3 md:p-4 rounded-full shadow-2xl items-center justify-center border-2 border-white/60 ${isOpen ? "hidden" : "flex"}`}
        style={{ boxShadow: "0 6px 24px rgba(59, 130, 246, 0.4)" }}
      >
        <Sparkles className="absolute -top-1 -right-1 text-yellow-300 animate-pulse" size={14} />
        <MessageSquare size={22} className="md:w-7 md:h-7" />
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            className="fixed bottom-4 right-3 left-3 md:bottom-6 md:right-auto md:left-6 md:w-[400px] h-[560px] max-h-[82vh] bg-white rounded-3xl shadow-2xl z-50 flex flex-col overflow-hidden border border-gray-100"
            dir="rtl"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-brand-blue to-blue-600 p-4 text-white flex justify-between items-center shadow-md relative z-10">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm relative">
                  <Bot size={22} />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 border-2 border-brand-blue rounded-full"></span>
                </div>
                <div>
                  <h3 className="font-bold text-base leading-tight">المساعد الذكي</h3>
                  <p className="text-[11px] text-blue-100">يرد فوراً (مدعوم بالذكاء الاصطناعي)</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="إغلاق المساعد الذكي"
                className="p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50/50 flex flex-col gap-4">
              {messages.map((msg, idx) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={idx}
                  className={`flex gap-2.5 max-w-[88%] ${msg.role === "user" ? "self-end flex-row-reverse" : "self-start"}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 ${msg.role === "user" ? "bg-gray-800 text-white" : "bg-brand-blue text-white"}`}>
                    {msg.role === "user" ? <User size={15} /> : <Bot size={15} />}
                  </div>
                  <div className={`p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    msg.role === "user"
                      ? "bg-gray-800 text-white rounded-tl-sm"
                      : msg.isFallback
                        ? "bg-amber-50 text-amber-900 border border-amber-200 rounded-tr-sm"
                        : "bg-white text-gray-800 border border-gray-100 rounded-tr-sm"
                  }`}>
                    {msg.role === "model" ? (
                      <div className="prose prose-sm prose-blue max-w-none">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                        {msg.isFallback && (
                          <a
                            href={buildWhatsAppUrl("مرحباً، أحتاج مساعدة في اختيار المنتجات المناسبة من مجموعة حكيم")}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25D366] text-white text-xs font-bold no-underline hover:bg-[#1EBE5D] transition"
                          >
                            <MessageCircle size={14} />
                            <span>تواصل عبر الواتساب</span>
                          </a>
                        )}
                      </div>
                    ) : (
                      msg.text
                    )}
                  </div>
                </motion.div>
              ))}

              {loading && (
                <div className="flex gap-2.5 max-w-[85%] self-start">
                  <div className="w-8 h-8 rounded-full bg-brand-blue text-white flex items-center justify-center shrink-0 mt-1">
                    <Bot size={15} />
                  </div>
                  <div className="bg-white border border-gray-100 p-3.5 rounded-2xl rounded-tr-sm shadow-sm flex items-center gap-2">
                    <Loader2 className="animate-spin text-brand-blue" size={16} />
                    <span className="text-xs text-gray-500">جاري التفكير...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-3.5 bg-white border-t border-gray-100">
              <form onSubmit={sendMessage} className="flex gap-2 relative">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="اسأل عن أي منتج أو خامة..."
                  maxLength={500}
                  aria-label="رسالتك للمساعد الذكي"
                  className="flex-1 bg-gray-50 border border-gray-200 rounded-full py-2.5 px-4 text-sm focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue transition-all"
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  aria-label="إرسال الرسالة"
                  className="w-11 h-11 bg-brand-blue hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-full flex items-center justify-center shadow-md transition-colors shrink-0"
                >
                  <Send size={17} className="rtl:rotate-180 -ml-0.5" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
