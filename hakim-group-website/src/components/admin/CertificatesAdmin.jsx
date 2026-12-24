// src/components/admin/CertificatesAdmin.jsx
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Upload, ExternalLink, Loader2, X } from "lucide-react";
import { adminRequest, ADMIN_TOKEN_KEY } from "./adminApi";
import { uploadFileToImageKit } from "../../utils/uploadToImageKit";
import { API_URL } from "../../config/api";

const EMPTY = {
  code: "", title_ar: "", title_en: "", category: "food_safety", issuer: "",
  description_ar: "", pdf_url: "", thumbnail_url: "", issued_at: "", expires_at: "",
  is_published: true, sort_order: 0,
};

const CAT_LABELS = { iso: "جودة (ISO)", food_safety: "سلامة الغذاء", env_gov: "بيئية وحكومية" };

export default function CertificatesAdmin({ onNotify, onAuthExpired }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await adminRequest("/admin/certificates", {}, onAuthExpired).catch(() => null);
    if (res && res.ok) setItems(await res.json());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleUpload = async (file, field) => {
    if (!file) return;
    setUploading(true);
    try {
      const token = localStorage.getItem(ADMIN_TOKEN_KEY);
      const uploaded = await uploadFileToImageKit(
        file,
        "hakim-group/certificates",
        API_URL,
        token ? { Authorization: `Bearer ${token}` } : {}
      );
      setForm((prev) => ({ ...prev, [field]: uploaded.url }));
      if (onNotify) onNotify("تم رفع الملف إلى ImageKit بنجاح");
    } catch (e) {
      if (onNotify) onNotify(e.message, "error");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const isNew = editing === "new";
    const res = await adminRequest(
      isNew ? "/admin/certificates" : `/admin/certificates/${editing}`,
      { method: isNew ? "POST" : "PUT", body: JSON.stringify(form) },
      onAuthExpired
    );
    if (res.ok) {
      if (onNotify) onNotify(isNew ? "تمت إضافة الشهادة" : "تم تحديث الشهادة");
      setEditing(null);
      load();
    } else {
      const d = await res.json().catch(() => ({}));
      if (onNotify) onNotify(d.error || "فشل الحفظ", "error");
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`حذف "${c.title_ar}"؟`)) return;
    const res = await adminRequest(`/admin/certificates/${c.id}`, { method: "DELETE" }, onAuthExpired);
    if (res.ok) { if (onNotify) onNotify("تم الحذف"); load(); }
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900">إدارة الشهادات والاعتمادات</h2>
          <p className="text-xs text-slate-500">ارفع ملفات PDF وصور الغلاف مباشرة على ImageKit (بدون أي روابط Unsplash)</p>
        </div>
        <button type="button" onClick={() => { setEditing("new"); setForm(EMPTY); }} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-blue text-white text-xs font-bold">
          <Plus size={14} /> إضافة شهادة
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center"><Loader2 className="animate-spin text-brand-blue" size={28} /></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-brand-blue">{CAT_LABELS[c.category] || c.category}</span>
                  <h3 className="font-bold text-slate-900 mt-1.5 text-sm">{c.title_ar}</h3>
                  <p className="text-[11px] text-slate-500">{c.issuer || "—"}</p>
                </div>
                <div className="flex gap-1">
                  <button type="button" onClick={() => { setEditing(c.id); setForm({ ...EMPTY, ...c }); }} className="p-1.5 rounded-lg hover:bg-blue-50 text-brand-blue"><Pencil size={14} /></button>
                  <button type="button" onClick={() => handleDelete(c)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 size={14} /></button>
                </div>
              </div>
              <div className="text-[11px] text-slate-400 flex justify-between border-t pt-2 mt-auto">
                <span dir="ltr">{c.issued_at || "—"} → {c.expires_at || "—"}</span>
                {c.pdf_url && <a href={c.pdf_url} target="_blank" rel="noreferrer" className="text-brand-blue font-bold inline-flex items-center gap-1"><ExternalLink size={11} /> PDF</a>}
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <form onSubmit={handleSave} onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-black text-base">{editing === "new" ? "إضافة شهادة" : "تعديل شهادة"}</h3>
              <button type="button" onClick={() => setEditing(null)}><X size={18} /></button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <input placeholder="الكود (مثال: FSSC 22000)" dir="ltr" value={form.code || ""} onChange={(e) => setForm({ ...form, code: e.target.value })} className="border rounded-xl px-3 py-2 font-mono" />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="border rounded-xl px-3 py-2">
                <option value="food_safety">سلامة الغذاء</option>
                <option value="iso">شهادات الجودة (ISO)</option>
                <option value="env_gov">بيئية وحكومية</option>
              </select>
              <input required placeholder="العنوان بالعربية *" value={form.title_ar} onChange={(e) => setForm({ ...form, title_ar: e.target.value })} className="border rounded-xl px-3 py-2 sm:col-span-2" />
              <input placeholder="الجهة المُصدِرة" value={form.issuer || ""} onChange={(e) => setForm({ ...form, issuer: e.target.value })} className="border rounded-xl px-3 py-2 sm:col-span-2" />
              <textarea placeholder="الوصف" rows={3} value={form.description_ar || ""} onChange={(e) => setForm({ ...form, description_ar: e.target.value })} className="border rounded-xl px-3 py-2 sm:col-span-2" />
              <input placeholder="تاريخ الإصدار (YYYY-MM-DD)" dir="ltr" value={form.issued_at || ""} onChange={(e) => setForm({ ...form, issued_at: e.target.value })} className="border rounded-xl px-3 py-2 font-mono" />
              <input placeholder="تاريخ الانتهاء (YYYY-MM-DD)" dir="ltr" value={form.expires_at || ""} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} className="border rounded-xl px-3 py-2 font-mono" />
            </div>
            <div className="space-y-2 pt-2">
              <label className="font-bold block">ملف الشهادة (PDF)</label>
              <div className="flex gap-2">
                <input dir="ltr" value={form.pdf_url || ""} onChange={(e) => setForm({ ...form, pdf_url: e.target.value })} placeholder="https://ik.imagekit.io/..." className="flex-1 border rounded-xl px-3 py-2 font-mono" />
                <label className="cursor-pointer px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold inline-flex items-center gap-1">
                  <Upload size={14} /> رفع PDF
                  <input type="file" accept=".pdf,application/pdf" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0], "pdf_url")} />
                </label>
              </div>
              <label className="font-bold block">صورة غلاف (اختياري)</label>
              <div className="flex gap-2">
                <input dir="ltr" value={form.thumbnail_url || ""} onChange={(e) => setForm({ ...form, thumbnail_url: e.target.value })} placeholder="https://ik.imagekit.io/..." className="flex-1 border rounded-xl px-3 py-2 font-mono" />
                <label className="cursor-pointer px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold inline-flex items-center gap-1">
                  <Upload size={14} /> رفع صورة
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0], "thumbnail_url")} />
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold">إلغاء</button>
              <button type="submit" disabled={uploading} className="px-5 py-2 rounded-xl bg-brand-blue text-white font-bold">{uploading ? "جاري الرفع..." : "حفظ"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
