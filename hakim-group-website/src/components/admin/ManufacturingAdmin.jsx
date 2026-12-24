// src/components/admin/ManufacturingAdmin.jsx
import { useEffect, useState } from "react";
import { Save, Loader2 } from "lucide-react";
import { adminRequest } from "./adminApi";

export default function ManufacturingAdmin({ onNotify, onAuthExpired }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminRequest("/admin/manufacturing", {}, onAuthExpired)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setContent(data))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await adminRequest(
        "/admin/manufacturing",
        { method: "PUT", body: JSON.stringify(content) },
        onAuthExpired
      );
      if (!res.ok) throw new Error("فشل الحفظ");
      if (onNotify) onNotify("تم حفظ قدرات التصنيع والخط الزمني بنجاح");
    } catch (e) {
      if (onNotify) onNotify(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="py-16 flex justify-center"><Loader2 className="animate-spin text-brand-blue" size={28} /></div>;
  if (!content) return <div className="p-6 text-sm text-slate-500">تعذر تحميل بيانات التصنيع.</div>;

  const updateListItem = (key, idx, field, val) => {
    setContent((prev) => ({
      ...prev,
      [key]: prev[key].map((item, i) => (i === idx ? { ...item, [field]: val } : item)),
    }));
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900">قدرات التصنيع والجودة والخط الزمني</h2>
          <p className="text-xs text-slate-500">تُعرض مباشرة في صفحتي /manufacturing و/about</p>
        </div>
        <button type="button" onClick={handleSave} disabled={saving} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand-blue text-white text-xs font-bold">
          <Save size={14} /> {saving ? "جاري الحفظ..." : "حفظ التعديلات"}
        </button>
      </div>

      {/* Founders Message */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3 text-xs">
        <h3 className="font-bold text-sm text-slate-900">رسالة المؤسسين</h3>
        <textarea rows={2} value={content.founders_message?.ar || ""} onChange={(e) => setContent({ ...content, founders_message: { ...content.founders_message, ar: e.target.value } })} className="w-full border rounded-xl p-3" placeholder="الرسالة بالعربية" />
        <textarea rows={2} dir="ltr" value={content.founders_message?.en || ""} onChange={(e) => setContent({ ...content, founders_message: { ...content.founders_message, en: e.target.value } })} className="w-full border rounded-xl p-3" placeholder="Message in English" />
        <input value={content.founders_message?.signature || ""} onChange={(e) => setContent({ ...content, founders_message: { ...content.founders_message, signature: e.target.value } })} className="w-full border rounded-xl px-3 py-2" placeholder="التوقيع" />
      </div>

      {/* Timeline 1975-2020 */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3 text-xs">
        <h3 className="font-bold text-sm text-slate-900">الخط الزمني (1975–2020)</h3>
        {(content.timeline || []).map((t, i) => (
          <div key={i} className="flex gap-2">
            <input dir="ltr" value={t.year} onChange={(e) => updateListItem("timeline", i, "year", e.target.value)} className="w-24 border rounded-xl px-3 py-2 font-mono font-bold text-center" />
            <input value={t.desc_ar} onChange={(e) => updateListItem("timeline", i, "desc_ar", e.target.value)} className="flex-1 border rounded-xl px-3 py-2" />
          </div>
        ))}
      </div>

      {/* 4 Core Processes */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3 text-xs">
        <h3 className="font-bold text-sm text-slate-900">العمليات التصنيعية الـ 4</h3>
        {(content.processes || []).map((p, i) => (
          <div key={i} className="grid sm:grid-cols-3 gap-2">
            <input value={p.title_ar} onChange={(e) => updateListItem("processes", i, "title_ar", e.target.value)} className="border rounded-xl px-3 py-2 font-bold" />
            <input value={p.desc_ar} onChange={(e) => updateListItem("processes", i, "desc_ar", e.target.value)} className="sm:col-span-2 border rounded-xl px-3 py-2" />
          </div>
        ))}
      </div>

      {/* 6 QC Steps */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3 text-xs">
        <h3 className="font-bold text-sm text-slate-900">مراحل مراقبة الجودة الـ 6 (QC)</h3>
        {(content.qc_steps || []).map((q, i) => (
          <div key={i} className="grid sm:grid-cols-3 gap-2">
            <input value={q.title_ar} onChange={(e) => updateListItem("qc_steps", i, "title_ar", e.target.value)} className="border rounded-xl px-3 py-2 font-bold" />
            <input value={q.desc_ar} onChange={(e) => updateListItem("qc_steps", i, "desc_ar", e.target.value)} className="sm:col-span-2 border rounded-xl px-3 py-2" />
          </div>
        ))}
      </div>
    </div>
  );
}
