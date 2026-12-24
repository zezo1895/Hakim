// src/components/admin/BranchesAdmin.jsx
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Upload, Download, MapPin, Factory, Loader2, X, CheckCircle2, AlertCircle } from "lucide-react";
import { adminRequest, exportRowsToCsv } from "./adminApi";

const EMPTY_FORM = {
  code: "", type: "branch", name_ar: "", name_en: "", city_ar: "", governorate: "",
  address_ar: "", sectors: ["packaging"], hours: "9:00AM - 9:00PM",
  mobile: "", landline: "", lat: "", lng: "", is_published: true, sort_order: 0,
};

function parseCsvText(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
  return lines.slice(1).map((line) => {
    const vals = line.split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
    const obj = {};
    headers.forEach((h, i) => { obj[h] = vals[i] ?? ""; });
    return obj;
  });
}

export default function BranchesAdmin({ onNotify, onAuthExpired }) {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Import state
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState("");
  const [dryRunResult, setDryRunResult] = useState(null);
  const [importing, setImporting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminRequest("/admin/branches", {}, onAuthExpired);
      if (res.ok) setBranches(await res.json());
    } catch {
      if (onNotify) onNotify("تعذر جلب بيانات الفروع", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openNew = () => {
    setEditing("new");
    setForm(EMPTY_FORM);
  };

  const openEdit = (b) => {
    setEditing(b.id);
    setForm({
      ...EMPTY_FORM,
      ...b,
      sectors: Array.isArray(b.sectors) ? b.sectors : ["packaging"],
      lat: b.lat ?? "",
      lng: b.lng ?? "",
    });
  };

  const toggleSector = (sec) => {
    setForm((prev) => ({
      ...prev,
      sectors: prev.sectors.includes(sec)
        ? prev.sectors.filter((s) => s !== sec)
        : [...prev.sectors, sec],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isNew = editing === "new";
      const res = await adminRequest(
        isNew ? "/admin/branches" : `/admin/branches/${editing}`,
        { method: isNew ? "POST" : "PUT", body: JSON.stringify(form) },
        onAuthExpired
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "فشل الحفظ");
      if (onNotify) onNotify(isNew ? "تمت إضافة الفرع بنجاح" : "تم تحديث بيانات الفرع");
      setEditing(null);
      load();
    } catch (err) {
      if (onNotify) onNotify(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (b) => {
    if (!window.confirm(`هل أنت متأكد من حذف "${b.name_ar}"؟`)) return;
    const res = await adminRequest(`/admin/branches/${b.id}`, { method: "DELETE" }, onAuthExpired);
    if (res.ok) {
      if (onNotify) onNotify("تم حذف الفرع");
      load();
    } else {
      const d = await res.json().catch(() => ({}));
      if (onNotify) onNotify(d.error || "فشل الحذف", "error");
    }
  };

  const handleDryRun = async () => {
    setImporting(true);
    setDryRunResult(null);
    try {
      const raw = importText.trim();
      const rows = raw.startsWith("[") ? JSON.parse(raw) : parseCsvText(raw);
      const res = await adminRequest(
        "/admin/branches/import",
        { method: "POST", body: JSON.stringify({ rows, dryRun: true }) },
        onAuthExpired
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل فحص الملف");
      setDryRunResult({ ...data, _rows: rows });
    } catch (err) {
      if (onNotify) onNotify("تنسيق CSV/JSON غير صحيح: " + err.message, "error");
    } finally {
      setImporting(false);
    }
  };

  const handleCommitImport = async () => {
    if (!dryRunResult?._rows) return;
    setImporting(true);
    try {
      const res = await adminRequest(
        "/admin/branches/import",
        { method: "POST", body: JSON.stringify({ rows: dryRunResult._rows, dryRun: false }) },
        onAuthExpired
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل الاستيراد");
      if (onNotify) onNotify(`تم استيراد ${data.inserted} فرع جديد بنجاح`);
      setShowImport(false);
      setImportText("");
      setDryRunResult(null);
      load();
    } catch (err) {
      if (onNotify) onNotify(err.message, "error");
    } finally {
      setImporting(false);
    }
  };

  const handleExportCsv = () => {
    exportRowsToCsv(
      `hakim-branches-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        { key: "code", label: "code" }, { key: "type", label: "type" },
        { key: "name_ar", label: "name_ar" }, { key: "governorate", label: "governorate" },
        { key: "city_ar", label: "city_ar" }, { key: "address_ar", label: "address_ar" },
        { key: "mobile", label: "mobile" }, { key: "landline", label: "landline" },
        { key: "hours", label: "hours" }, { key: "lat", label: "lat" }, { key: "lng", label: "lng" },
      ],
      branches
    );
  };

  const filtered = branches.filter((b) => {
    const matchType = filterType === "all" || b.type === filterType;
    const q = search.trim().toLowerCase();
    const matchQ = !q || [b.name_ar, b.code, b.city_ar, b.governorate, b.address_ar].some((v) => String(v || "").toLowerCase().includes(q));
    return matchType && matchQ;
  });

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900">إدارة الفروع والمصانع</h2>
          <p className="text-xs text-slate-500">{branches.length} سجل ({branches.filter((b) => b.type === "factory").length} مصانع · {branches.filter((b) => b.type === "branch").length} فروع)</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleExportCsv} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:border-brand-blue">
            <Download size={14} /> تصدير CSV
          </button>
          <button type="button" onClick={() => setShowImport(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700">
            <Upload size={14} /> استيراد JSON / CSV
          </button>
          <button type="button" onClick={openNew} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-blue text-white text-xs font-bold hover:bg-brand-blueDark">
            <Plus size={14} /> إضافة فرع / مصنع
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 items-center bg-white p-3 rounded-2xl border border-slate-200/80">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث بالاسم أو الكود أو المحافظة..."
          className="flex-1 min-w-[200px] border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-brand-blue"
        />
        {[["all", "الكل"], ["factory", "المصانع"], ["branch", "الفروع"]].map(([val, lbl]) => (
          <button key={val} type="button" onClick={() => setFilterType(val)} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${filterType === val ? "bg-brand-blue text-white" : "bg-slate-100 text-slate-600"}`}>
            {lbl}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-16 flex justify-center"><Loader2 className="animate-spin text-brand-blue" size={28} /></div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead className="bg-slate-50 text-slate-500 font-bold">
              <tr>
                <th className="px-3 py-3">الكود</th>
                <th className="px-3 py-3">النوع</th>
                <th className="px-3 py-3">الاسم</th>
                <th className="px-3 py-3">المحافظة</th>
                <th className="px-3 py-3">الموبايل</th>
                <th className="px-3 py-3">GPS</th>
                <th className="px-3 py-3">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td dir="ltr" className="px-3 py-2.5 font-mono font-bold text-slate-600">{b.code}</td>
                  <td className="px-3 py-2.5">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${b.type === "factory" ? "bg-amber-100 text-amber-800" : "bg-blue-50 text-brand-blue"}`}>
                      {b.type === "factory" ? <Factory size={11} /> : <MapPin size={11} />}
                      {b.type === "factory" ? "مصنع" : "فرع"}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-bold text-slate-800">{b.name_ar}</td>
                  <td className="px-3 py-2.5 text-slate-600">{b.governorate || b.city_ar || "—"}</td>
                  <td dir="ltr" className="px-3 py-2.5 font-mono text-slate-600">{b.mobile || "—"}</td>
                  <td className="px-3 py-2.5">
                    {b.lat != null && b.lng != null ? (
                      <span className="text-emerald-600 font-bold">✓</span>
                    ) : (
                      <span className="text-amber-600 font-bold">ناقص</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex gap-1">
                      <button type="button" onClick={() => openEdit(b)} className="p-1.5 rounded-lg hover:bg-blue-50 text-brand-blue"><Pencil size={14} /></button>
                      <button type="button" onClick={() => handleDelete(b)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <form onSubmit={handleSave} onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-black text-lg text-slate-900">{editing === "new" ? "إضافة فرع / مصنع" : "تعديل فرع / مصنع"}</h3>
              <button type="button" onClick={() => setEditing(null)} className="p-1.5 rounded-lg hover:bg-slate-100"><X size={18} /></button>
            </div>
            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-600 block mb-1">الكود *</label>
                <input required dir="ltr" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="w-full border rounded-xl px-3 py-2 font-mono" />
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-1">النوع</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full border rounded-xl px-3 py-2">
                  <option value="branch">فرع</option>
                  <option value="factory">مصنع</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-1">المحافظة</label>
                <input value={form.governorate} onChange={(e) => setForm({ ...form, governorate: e.target.value })} className="w-full border rounded-xl px-3 py-2" />
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-600 block mb-1">الاسم (عربي) *</label>
                <input required value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} className="w-full border rounded-xl px-3 py-2" />
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-1">المدينة</label>
                <input value={form.city_ar} onChange={(e) => setForm({ ...form, city_ar: e.target.value })} className="w-full border rounded-xl px-3 py-2" />
              </div>
              <div className="sm:col-span-3">
                <label className="font-bold text-slate-600 block mb-1">العنوان الكامل *</label>
                <input required value={form.address_ar} onChange={(e) => setForm({ ...form, address_ar: e.target.value })} className="w-full border rounded-xl px-3 py-2" />
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-1">الموبايل (+201...)</label>
                <input dir="ltr" value={form.mobile || ""} onChange={(e) => setForm({ ...form, mobile: e.target.value })} placeholder="+201144505900" className="w-full border rounded-xl px-3 py-2 font-mono" />
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-1">أرضي</label>
                <input dir="ltr" value={form.landline || ""} onChange={(e) => setForm({ ...form, landline: e.target.value })} className="w-full border rounded-xl px-3 py-2 font-mono" />
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-1">مواعيد العمل</label>
                <input dir="ltr" value={form.hours || ""} onChange={(e) => setForm({ ...form, hours: e.target.value })} className="w-full border rounded-xl px-3 py-2 font-mono" />
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-1">Latitude (lat)</label>
                <input dir="ltr" type="number" step="any" value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} className="w-full border rounded-xl px-3 py-2 font-mono" />
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-1">Longitude (lng)</label>
                <input dir="ltr" type="number" step="any" value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} className="w-full border rounded-xl px-3 py-2 font-mono" />
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-1">ترتيب العرض</label>
                <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} className="w-full border rounded-xl px-3 py-2" />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 items-center text-xs">
              <span className="font-bold text-slate-600">القطاعات:</span>
              {[["packaging", "تغليف"], ["pipes", "مواسير"], ["aluminium", "ألومنيوم"]].map(([k, l]) => (
                <button key={k} type="button" onClick={() => toggleSector(k)} className={`px-3 py-1 rounded-full font-bold border ${form.sectors.includes(k) ? "bg-brand-blue text-white border-brand-blue" : "bg-white text-slate-600"}`}>{l}</button>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold">إلغاء</button>
              <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-brand-blue text-white text-xs font-bold">{saving ? "جاري الحفظ..." : "حفظ"}</button>
            </div>
          </form>
        </div>
      )}

      {/* Dry-Run Import Modal */}
      {showImport && (
        <div className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowImport(false)}>
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-black text-lg text-slate-900">استيراد فروع JSON / CSV (مع معاينة قبل الحفظ)</h3>
              <button type="button" onClick={() => setShowImport(false)} className="p-1.5 rounded-lg hover:bg-slate-100"><X size={18} /></button>
            </div>
            <p className="text-xs text-slate-500">الصق مصفوفة JSON أو نص CSV يحتوي الأعمدة: <code dir="ltr" className="font-mono bg-slate-100 px-1 rounded">code,name_ar,governorate,address_ar,mobile,lat,lng</code></p>
            <textarea
              dir="ltr"
              rows={7}
              value={importText}
              onChange={(e) => { setImportText(e.target.value); setDryRunResult(null); }}
              placeholder={'[\n  {"code":"8","name_ar":"فرع ...","governorate":"القاهرة","address_ar":"...","mobile":"+201144505508"}\n]'}
              className="w-full border rounded-xl p-3 font-mono text-xs focus:outline-none focus:border-brand-blue"
            />
            {dryRunResult && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
                <div className="flex flex-wrap gap-3 font-bold">
                  <span className="text-emerald-700 flex items-center gap-1"><CheckCircle2 size={14} /> جديد: {dryRunResult.newRows?.length || 0}</span>
                  <span className="text-amber-700 flex items-center gap-1"><AlertCircle size={14} /> مكرر (سيتم تجاهله): {dryRunResult.duplicateRows?.length || 0}</span>
                  <span className="text-red-600 flex items-center gap-1"><AlertCircle size={14} /> أخطاء: {dryRunResult.errorRows?.length || 0}</span>
                </div>
                {dryRunResult.errorRows?.length > 0 && (
                  <ul className="list-disc pr-5 text-red-700 space-y-0.5">
                    {dryRunResult.errorRows.slice(0, 5).map((er) => <li key={er.row}>سطر {er.row}: {er.reason}</li>)}
                  </ul>
                )}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-3 border-t">
              <button type="button" onClick={handleDryRun} disabled={importing || !importText.trim()} className="px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 disabled:opacity-50">
                فحص ومعاينة (Dry Run)
              </button>
              {dryRunResult && dryRunResult.newRows?.length > 0 && (
                <button type="button" onClick={handleCommitImport} disabled={importing} className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-50">
                  تأكيد استيراد {dryRunResult.newRows.length} فرع
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
