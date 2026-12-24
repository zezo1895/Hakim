// src/components/admin/SettingsPoliciesAdmin.jsx
import { useEffect, useState } from "react";
import { Save, Loader2 } from "lucide-react";
import { adminRequest } from "./adminApi";
import { API_URL } from "../../config/api";
import { useSiteSettings } from "../../context/SiteSettingsContext";

export default function SettingsPoliciesAdmin({ onNotify, onAuthExpired }) {
  const { refreshSettings } = useSiteSettings();
  const [settings, setSettings] = useState(null);
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/settings`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      adminRequest("/admin/policies", {}, onAuthExpired).then((r) => (r.ok ? r.json() : [])).catch(() => []),
    ]).then(([s, p]) => {
      setSettings(s);
      setPolicies(Array.isArray(p) ? p : []);
      setLoading(false);
    });
  }, []);

  const saveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminRequest("/admin/settings", { method: "PUT", body: JSON.stringify(settings) }, onAuthExpired);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "فشل الحفظ");
      await refreshSettings();
      if (onNotify) onNotify("تم حفظ إعدادات الموقع الموحدة");
    } catch (err) {
      if (onNotify) onNotify(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const savePolicy = async (pol) => {
    const res = await adminRequest(`/admin/policies/${pol.policy_key}`, { method: "PUT", body: JSON.stringify(pol) }, onAuthExpired);
    if (res.ok) { if (onNotify) onNotify(`تم حفظ ${pol.title_ar}`); }
    else { if (onNotify) onNotify("فشل حفظ السياسة", "error"); }
  };

  if (loading) return <div className="py-16 flex justify-center"><Loader2 className="animate-spin text-brand-blue" size={28} /></div>;

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
      {settings && (
        <form onSubmit={saveSettings} className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 text-xs">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h2 className="text-lg font-black text-slate-900">إعدادات الموقع الموحدة (Single Source of Truth)</h2>
              <p className="text-slate-500">تُحدِّث تلقائياً الهيدر، الفوتر، اتصل بنا، والواتساب في كل الموقع</p>
            </div>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-blue text-white font-bold">
              <Save size={14} /> {saving ? "جاري الحفظ..." : "حفظ الإعدادات"}
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div><label className="font-bold block mb-1">اسم العلامة (عربي)</label><input value={settings.brand_name_ar || ""} onChange={(e) => setSettings({ ...settings, brand_name_ar: e.target.value })} className="w-full border rounded-xl px-3 py-2" /></div>
            <div><label className="font-bold block mb-1">اسم العلامة (إنجليزي)</label><input dir="ltr" value={settings.brand_name_en || ""} onChange={(e) => setSettings({ ...settings, brand_name_en: e.target.value })} className="w-full border rounded-xl px-3 py-2" /></div>
            <div><label className="font-bold block mb-1">الخط الموحد (+201...)</label><input dir="ltr" value={settings.hotline_mobile || ""} onChange={(e) => setSettings({ ...settings, hotline_mobile: e.target.value })} className="w-full border rounded-xl px-3 py-2 font-mono" /></div>
            <div><label className="font-bold block mb-1">رقم الواتساب (201...)</label><input dir="ltr" value={settings.whatsapp_number || ""} onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })} className="w-full border rounded-xl px-3 py-2 font-mono" /></div>
            <div><label className="font-bold block mb-1">البريد الإلكتروني</label><input dir="ltr" value={settings.email || ""} onChange={(e) => setSettings({ ...settings, email: e.target.value })} className="w-full border rounded-xl px-3 py-2 font-mono" /></div>
            <div><label className="font-bold block mb-1">مواعيد عمل الإدارة</label><input value={settings.working_hours_ar || ""} onChange={(e) => setSettings({ ...settings, working_hours_ar: e.target.value })} className="w-full border rounded-xl px-3 py-2" /></div>
            <div className="sm:col-span-2"><label className="font-bold block mb-1">عنوان المقر الرئيسي</label><input value={settings.hq_address_ar || ""} onChange={(e) => setSettings({ ...settings, hq_address_ar: e.target.value })} className="w-full border rounded-xl px-3 py-2" /></div>
          </div>
          <label className="flex items-center gap-2 font-bold text-slate-700 pt-2">
            <input type="checkbox" checked={Boolean(settings.ai_enabled)} onChange={(e) => setSettings({ ...settings, ai_enabled: e.target.checked })} />
            تفعيل المساعد الذكي للزوار (AI Chat)
          </label>
        </form>
      )}

      {/* Policies Editor */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 text-xs">
        <h3 className="text-lg font-black text-slate-900">السياسات القانونية الـ 4</h3>
        {policies.map((pol, i) => (
          <div key={pol.policy_key} className="border rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-brand-blue">{pol.title_ar} (<code dir="ltr" className="font-mono text-xs">#{pol.policy_key}</code>)</span>
              <button type="button" onClick={() => savePolicy(pol)} className="px-3 py-1.5 rounded-lg bg-brand-blue text-white font-bold">حفظ</button>
            </div>
            <textarea rows={3} value={pol.body_ar || ""} onChange={(e) => setPolicies((prev) => prev.map((x, idx) => (idx === i ? { ...x, body_ar: e.target.value } : x)))} className="w-full border rounded-xl p-2.5" />
          </div>
        ))}
      </div>
    </div>
  );
}
