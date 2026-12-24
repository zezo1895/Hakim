// src/components/admin/UsersAdmin.jsx
import { useEffect, useState } from "react";
import { Plus, Trash2, ShieldCheck, Loader2, X } from "lucide-react";
import { adminRequest, formatRoleLabel } from "./adminApi";

export default function UsersAdmin({ onNotify, onAuthExpired }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ username: "", full_name: "", password: "", role: "editor" });

  const load = async () => {
    setLoading(true);
    const res = await adminRequest("/admin/users", {}, onAuthExpired).catch(() => null);
    if (res && res.ok) setUsers(await res.json());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const res = await adminRequest("/admin/users", { method: "POST", body: JSON.stringify(form) }, onAuthExpired);
    const d = await res.json().catch(() => ({}));
    if (res.ok) {
      if (onNotify) onNotify("تم إنشاء حساب المستخدم بنجاح");
      setShowAdd(false);
      setForm({ username: "", full_name: "", password: "", role: "editor" });
      load();
    } else {
      if (onNotify) onNotify(d.error || "فشل إنشاء الحساب", "error");
    }
  };

  const handleDelete = async (u) => {
    if (!window.confirm(`حذف حساب "${u.username}"؟`)) return;
    const res = await adminRequest(`/admin/users/${u.id}`, { method: "DELETE" }, onAuthExpired);
    if (res.ok) { if (onNotify) onNotify("تم حذف الحساب"); load(); }
  };

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900">المستخدمين والصلاحيات (RBAC)</h2>
          <p className="text-xs text-slate-500">كلمات المرور تُشفّر بـ bcrypt — متاح فقط للمدير العام</p>
        </div>
        <button type="button" onClick={() => setShowAdd(true)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-blue text-white text-xs font-bold">
          <Plus size={14} /> إضافة مستخدم
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center"><Loader2 className="animate-spin text-brand-blue" size={28} /></div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 divide-y">
          {users.length === 0 ? (
            <p className="p-6 text-center text-xs text-slate-400">لا توجد حسابات إضافية بعد. الدخول الرئيسي يعمل بكود المدير العام (ADMIN_SECRET).</p>
          ) : users.map((u) => (
            <div key={u.id} className="p-4 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-brand-blue flex items-center justify-center"><ShieldCheck size={17} /></div>
                <div>
                  <div className="font-bold text-slate-900">{u.full_name} <span dir="ltr" className="font-mono text-slate-400">(@{u.username})</span></div>
                  <div className="text-brand-blue font-semibold">{formatRoleLabel(u.role)}</div>
                </div>
              </div>
              <button type="button" onClick={() => handleDelete(u)} className="p-2 rounded-lg hover:bg-red-50 text-red-500"><Trash2 size={15} /></button>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <form onSubmit={handleCreate} onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl w-full max-w-md p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-black text-base">إضافة حساب إداري</h3>
              <button type="button" onClick={() => setShowAdd(false)}><X size={18} /></button>
            </div>
            <input required placeholder="اسم المستخدم (إنجليزي)" dir="ltr" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="w-full border rounded-xl px-3 py-2 font-mono" />
            <input required placeholder="الاسم الكامل" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full border rounded-xl px-3 py-2" />
            <input required type="password" minLength={8} placeholder="كلمة المرور (8 أحرف على الأقل)" dir="ltr" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full border rounded-xl px-3 py-2" />
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full border rounded-xl px-3 py-2">
              <option value="editor">محرر محتوى (Editor)</option>
              <option value="sales">فريق المبيعات (Sales — طلبات التسعير فقط)</option>
              <option value="super_admin">مدير عام (Super Admin)</option>
            </select>
            <div className="flex justify-end gap-2 pt-3 border-t">
              <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold">إلغاء</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-brand-blue text-white font-bold">إنشاء</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
