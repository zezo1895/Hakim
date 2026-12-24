// src/components/admin/NewsAdmin.jsx
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Upload, ExternalLink, Loader2, X } from "lucide-react";
import { adminRequest, ADMIN_TOKEN_KEY } from "./adminApi";
import { uploadFileToImageKit } from "../../utils/uploadToImageKit";
import { API_URL } from "../../config/api";

const EMPTY = {
  slug: "", category: "إنجاز", title_ar: "", title_en: "",
  excerpt_ar: "", body_ar: "", body_en: "", cover_url: "",
  published_at: new Date().toISOString().slice(0, 10), is_published: true,
};

export default function NewsAdmin({ onNotify, onAuthExpired }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await adminRequest("/admin/news", {}, onAuthExpired).catch(() => null);
    if (res && res.ok) setItems(await res.json());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const token = localStorage.getItem(ADMIN_TOKEN_KEY);
      const uploaded = await uploadFileToImageKit(file, "hakim-group/news", API_URL, token ? { Authorization: `Bearer ${token}` } : {});
      setForm((prev) => ({ ...prev, cover_url: uploaded.url }));
      if (onNotify) onNotify("تم رفع صورة الغلاف بنجاح");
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
      isNew ? "/admin/news" : `/admin/news/${editing}`,
      { method: isNew ? "POST" : "PUT", body: JSON.stringify(form) },
      onAuthExpired
    );
    if (res.ok) { if (onNotify) onNotify("تم حفظ الخبر"); setEditing(null); load(); }
    else { const d = await res.json().catch(() => ({})); if (onNotify) onNotify(d.error || "فشل الحفظ", "error"); }
  };

  const handleDelete = async (n) => {
    if (!window.confirm(`حذف "${n.title_ar}"؟`)) return;
    const res = await adminRequest(`/admin/news/${n.id}`, { method: "DELETE" }, onAuthExpired);
    if (res.ok) { if (onNotify) onNotify("تم الحذف"); load(); }
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900">إدارة الأخبار والمشاريع</h2>
          <p className="text-xs text-slate-500">{items.length} مقال رسمي</p>
        </div>
        <button type="button" onClick={() => { setEditing("new"); setForm(EMPTY); }} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-blue text-white text-xs font-bold">
          <Plus size={14} /> إضافة خبر
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center"><Loader2 className="animate-spin text-brand-blue" size={28} /></div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div key={n.id} className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex-1 min-w-[220px]">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-brand-blue">{n.category}</span>
                  <span dir="ltr" className="text-[11px] font-mono text-slate-400">{n.published_at || "—"}</span>
                  {!n.is_published && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">مسودة</span>}
                </div>
                <h3 className="font-bold text-slate-900 text-sm">{n.title_ar}</h3>
                <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{n.excerpt_ar}</p>
              </div>
              <div className="flex gap-1.5">
                <a href={`/news/${n.slug}`} target="_blank" rel="noreferrer" className="p-2 rounded-lg hover:bg-slate-100 text-slate-600"><ExternalLink size={15} /></a>
                <button type="button" onClick={() => { setEditing(n.id); setForm({ ...EMPTY, ...n }); }} className="p-2 rounded-lg hover:bg-blue-50 text-brand-blue"><Pencil size={15} /></button>
                <button type="button" onClick={() => handleDelete(n)} className="p-2 rounded-lg hover:bg-red-50 text-red-500"><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <form onSubmit={handleSave} onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-black text-base">{editing === "new" ? "إضافة خبر / مشروع" : "تعديل خبر"}</h3>
              <button type="button" onClick={() => setEditing(null)}><X size={18} /></button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <input required placeholder="العنوان بالعربية *" value={form.title_ar} onChange={(e) => setForm({ ...form, title_ar: e.target.value })} className="border rounded-xl px-3 py-2 sm:col-span-2" />
              <input placeholder="العنوان بالإنجليزية" dir="ltr" value={form.title_en || ""} onChange={(e) => setForm({ ...form, title_en: e.target.value })} className="border rounded-xl px-3 py-2 sm:col-span-2" />
              <input required placeholder="slug للرابط (مثال: pack-expo-2026) *" dir="ltr" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="border rounded-xl px-3 py-2 font-mono" />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="border rounded-xl px-3 py-2">
                <option value="إنجاز">إنجاز</option>
                <option value="شهادات">شهادات</option>
                <option value="معارض">معارض</option>
                <option value="أخبار">أخبار</option>
              </select>
              <input type="date" dir="ltr" value={form.published_at || ""} onChange={(e) => setForm({ ...form, published_at: e.target.value })} className="border rounded-xl px-3 py-2 font-mono" />
              <label className="flex items-center gap-2 font-bold px-2">
                <input type="checkbox" checked={Boolean(form.is_published)} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />
                منشور للزوار
              </label>
            </div>
            <input placeholder="ملخص مختصر" value={form.excerpt_ar || ""} onChange={(e) => setForm({ ...form, excerpt_ar: e.target.value })} className="w-full border rounded-xl px-3 py-2" />
            <textarea rows={5} placeholder="نص الخبر بالعربية" value={form.body_ar || ""} onChange={(e) => setForm({ ...form, body_ar: e.target.value })} className="w-full border rounded-xl px-3 py-2" />
            <div className="flex gap-2">
              <input dir="ltr" placeholder="رابط صورة الغلاف" value={form.cover_url || ""} onChange={(e) => setForm({ ...form, cover_url: e.target.value })} className="flex-1 border rounded-xl px-3 py-2 font-mono" />
              <label className="cursor-pointer px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold inline-flex items-center gap-1">
                <Upload size={14} /> رفع صورة
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0])} />
              </label>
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
