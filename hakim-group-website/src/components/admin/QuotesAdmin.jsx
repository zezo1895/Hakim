// src/components/admin/QuotesAdmin.jsx
import { useEffect, useState } from "react";
import { Download, RefreshCw, Loader2 } from "lucide-react";
import { adminRequest, exportRowsToCsv } from "./adminApi";

const STATUS_META = {
  new: { label: "جديد", cls: "bg-amber-100 text-amber-800" },
  contacted: { label: "تم التواصل", cls: "bg-blue-100 text-brand-blue" },
  closed: { label: "مغلق", cls: "bg-emerald-100 text-emerald-800" },
};

export default function QuotesAdmin({ onNotify, onAuthExpired }) {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const res = await adminRequest("/admin/quotes", {}, onAuthExpired).catch(() => null);
    if (res && res.ok) setQuotes(await res.json());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    const res = await adminRequest(
      `/admin/quotes/${id}/status`,
      { method: "PATCH", body: JSON.stringify({ status }) },
      onAuthExpired
    );
    if (res.ok) {
      setQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
      if (onNotify) onNotify("تم تحديث حالة الطلب");
    }
  };

  const handleExport = () => {
    exportRowsToCsv(
      `hakim-quotes-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        { key: "created_at", label: "date" }, { key: "source", label: "source" },
        { key: "status", label: "status" }, { key: "name", label: "name" },
        { key: "company", label: "company" }, { key: "phone", label: "phone" },
        { key: "summary", label: "items" }, { key: "message", label: "message" },
      ],
      quotes.map((q) => ({
        ...q,
        summary: (q.items || []).map((i) => `${i.name} x${i.qty}`).join(" | "),
      }))
    );
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900">طلبات التسعير والعملاء</h2>
          <p className="text-xs text-slate-500">{quotes.length} طلب محفوظ في قاعدة البيانات</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border text-xs font-bold"><RefreshCw size={14} /> تحديث</button>
          <button type="button" onClick={handleExport} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"><Download size={14} /> تصدير CSV</button>
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center"><Loader2 className="animate-spin text-brand-blue" size={28} /></div>
      ) : quotes.length === 0 ? (
        <div className="bg-white rounded-2xl border p-10 text-center text-sm text-slate-400">لا توجد طلبات تسعير مسجلة بعد.</div>
      ) : (
        <div className="space-y-3">
          {quotes.map((q) => (
            <div key={q.id} className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full font-bold ${STATUS_META[q.status]?.cls || "bg-slate-100"}`}>{STATUS_META[q.status]?.label || q.status}</span>
                  <span className="font-bold text-slate-800">{q.name || "طلب من السلة"}</span>
                  {q.company && <span className="text-slate-500">· {q.company}</span>}
                  {q.phone && <span dir="ltr" className="font-mono text-brand-blue font-bold">{q.phone}</span>}
                </div>
                <div className="flex items-center gap-2">
                  <span dir="ltr" className="font-mono text-slate-400">{q.created_at ? new Date(q.created_at).toLocaleString("ar-EG") : ""}</span>
                  <select value={q.status} onChange={(e) => updateStatus(q.id, e.target.value)} className="border rounded-lg px-2 py-1 font-bold text-xs">
                    <option value="new">جديد</option>
                    <option value="contacted">تم التواصل</option>
                    <option value="closed">مغلق</option>
                  </select>
                </div>
              </div>
              {Array.isArray(q.items) && q.items.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {q.items.map((item, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 font-semibold text-slate-700">
                      {item.name} {item.code ? `(${item.code})` : ""} × {item.qty || 1}
                    </span>
                  ))}
                </div>
              )}
              {q.message && <p className="text-slate-600 bg-slate-50 rounded-xl p-2.5">{q.message}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
