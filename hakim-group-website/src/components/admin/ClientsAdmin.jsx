// src/components/admin/ClientsAdmin.jsx
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Upload, Building2, Loader2, X } from "lucide-react";
import { adminRequest, ADMIN_TOKEN_KEY } from "./adminApi";
import { uploadFileToImageKit } from "../../utils/uploadToImageKit";
import { API_URL } from "../../config/api";

const EMPTY = { name: "", logo_url: "", sector: "packaging", website_url: "", is_published: true, sort_order: 0 };

export default function ClientsAdmin({ onNotify, onAuthExpired }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await adminRequest("/admin/clients", {}, onAuthExpired).catch(() => null);
    if (res && res.ok) setItems(await res.json());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const token = localStorage.getItem(ADMIN_TOKEN_KEY);
      const uploaded = await uploadFileToImageKit(file, "hakim-group/clients", API_URL, token ? { Authorization: `Bearer ${token}` } : {});
      setForm((prev) => ({ ...prev, logo_url: uploaded.url }));
      if (onNotify) onNotify("تم رفع شعار العميل بنجاح");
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
      isNew ? "/admin/clients" : `/admin/clients/${editing}`,
      { method: isNew ? "POST" : "PUT", body: JSON.stringify(form) },
      onAuthExpired
    );
    if (res.ok) { if (onNotify) onNotify("تم الحفظ"); setEditing(null); load(); }
    else { const d = await res.json().catch(() => ({})); if (onNotify) onNotify(d.error || "فشل الحفظ", "error"); }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`حذف "${c.name}"؟`)) return;
    const res = await adminRequest(`/admin/clients/${c.id}`, { method: "DELETE" }, onAuthExpired);
    if (res.ok) { if (onNotify) onNotify("تم الحذف"); load(); }
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900">إدارة العملاء والشركاء</h2>
          <p className="text-xs text-slate-500">{items.length} عميل — ارفع شعاراتهم الرسمية (PNG / SVG) للظهور في الصفحة الرئيسية</p>
        </div>
        <button type="button" onClick={() => { setEditing("new"); setForm(EMPTY); }} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-blue text-white text-xs font-bold">
          <Plus size={14} /> إضافة عميل
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center"><Loader2 className="animate-spin text-brand-blue" size={28} /></div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col items-center text-center gap-2">
              <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden p-2">
                {c.logo_url ? <img src={c.logo_url} alt={c.name} className="w-full h-full object-contain" /> : <Building2 size={24} className="text-slate-300" />}
              </div>
              <div className="font-bold text-slate-800 text-sm">{c.name}</div>
              <div className="flex gap-1 mt-auto pt-2">
                <button type="button" onClick={() => { setEditing(c.id); setForm({ ...EMPTY, ...c }); }} className="p-1.5 rounded-lg hover:bg-blue-50 text-brand-blue"><Pencil size={14} /></button>
                <button type="button" onClick={() => handleDelete(c)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <form onSubmit={handleSave} onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl w-full max-w-md p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-black text-base">{editing === "new" ? "إضافة عميل" : "تعديل عميل"}</h3>
              <button type="button" onClick={() => setEditing(null)}><X size={18} /></button>
            </div>
            <input required placeholder="اسم العلامة / الشركة *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border rounded-xl px-3 py-2" />
            <div className="flex gap-2">
              <input dir="ltr" placeholder="رابط الشعار (PNG/SVG)" value={form.logo_url || ""} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} className="flex-1 border rounded-xl px-3 py-2 font-mono" />
              <label className="cursor-pointer px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold inline-flex items-center gap-1">
                <Upload size={14} /> رفع
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0])} />
              </label>
            </div>
            <input type="number" placeholder="ترتيب العرض" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} className="w-full border rounded-xl px-3 py-2" />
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
