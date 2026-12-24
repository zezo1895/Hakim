// src/components/admin/AdminOverview.jsx
import { useEffect, useState } from "react";
import {
  Package,
  MapPin,
  Award,
  FileText,
  Building2,
  Newspaper,
  MessageSquareQuote,
  AlertTriangle,
  Download,
  RefreshCw,
  ShieldCheck,
  EyeOff,
  Loader2,
} from "lucide-react";
import { adminRequest, formatRoleLabel } from "./adminApi";

export default function AdminOverview({ user, onNavigate, onNotify, onAuthExpired }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [migrating, setMigrating] = useState(false);

  const handleRunMigration = async () => {
    setMigrating(true);
    try {
      const res = await adminRequest("/products/migrate-schema", { method: "POST" }, onAuthExpired);
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || "فشل تشغيل Migration");
      if (onNotify) onNotify("تمت تهيئة قاعدة البيانات وزرع البيانات الحقيقية بنجاح!");
      loadOverview();
    } catch (e) {
      if (onNotify) onNotify(e.message || "فشل تهيئة قاعدة البيانات", "error");
    } finally {
      setMigrating(false);
    }
  };

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await adminRequest("/admin/overview", {}, onAuthExpired);
      if (res.ok) {
        setData(await res.json());
      } else {
        setData(null);
      }
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleExportBackup = async () => {
    setExporting(true);
    try {
      const res = await adminRequest("/admin/export-backup", {}, onAuthExpired);
      if (!res.ok) throw new Error("تعذر تصدير النسخة الاحتياطية");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `hakim-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      if (onNotify) onNotify("تم تحميل النسخة الاحتياطية بنجاح");
    } catch (e) {
      if (onNotify) onNotify(e.message || "فشل تصدير النسخة الاحتياطية", "error");
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="animate-spin text-brand-blue" size={30} />
        <span className="text-sm font-bold">جاري تحميل مؤشرات لوحة التحكم...</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-amber-900 space-y-2">
        <h3 className="font-bold text-base">لوحة الإحصائيات بانتظار تحديث الباك إند</h3>
        <p className="text-xs leading-relaxed">
          ارفع تعديلات <code dir="ltr" className="font-mono bg-white/70 px-1.5 rounded">backend/</code> على Vercel ثم نفّذ <code dir="ltr" className="font-mono bg-white/70 px-1.5 rounded">POST /api/products/migrate-schema</code> لتفعيل الجداول والمؤشرات الحية.
        </p>
        <button
          type="button"
          onClick={loadOverview}
          className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700"
        >
          <RefreshCw size={14} /> إعادة المحاولة
        </button>
      </div>
    );
  }

  const k = data.kpis || {};
  const qa = data.qaAlerts || {};
  const isSuper = user?.role === "super_admin" || user?.role === "admin";

  const kpiCards = [
    { label: "منتجات منشورة", value: k.publishedProducts || 0, icon: Package, color: "bg-blue-50 text-brand-blue", target: "products" },
    { label: "مسودات مخفية", value: k.draftProducts || 0, icon: EyeOff, color: "bg-amber-50 text-amber-700", target: "products" },
    { label: "الفروع / المصانع", value: `${k.branchesTotal || 0} / ${k.factoriesTotal || 0}`, icon: MapPin, color: "bg-emerald-50 text-emerald-700", target: "branches" },
    { label: "الشهادات", value: k.certificatesTotal || 0, icon: Award, color: "bg-indigo-50 text-indigo-700", target: "certificates" },
    { label: "الكتالوجات", value: k.cataloguesTotal || 0, icon: FileText, color: "bg-cyan-50 text-cyan-700", target: "catalogues" },
    { label: "العملاء", value: k.clientsTotal || 0, icon: Building2, color: "bg-purple-50 text-purple-700", target: "clients" },
    { label: "الأخبار", value: k.newsTotal || 0, icon: Newspaper, color: "bg-rose-50 text-rose-700", target: "news" },
    { label: "طلبات تسعير جديدة", value: k.newQuotes || 0, icon: MessageSquareQuote, color: "bg-orange-50 text-orange-700", target: "quotes" },
  ];

  const qaItems = [
    { label: "منتجات بدون مقاس أو بمقاس '-'", count: qa.missingSizeProducts || 0, target: "products" },
    { label: "منتجات مسودة / تجريبية", count: qa.draftProducts || 0, target: "products" },
    { label: "منتجات بدون عدد كرتونة (B2B)", count: qa.missingCartonProducts || 0, target: "products" },
    { label: "فروع بدون إحداثيات (lat/lng)", count: qa.branchesMissingCoords || 0, target: "branches" },
    { label: "منتجات بصور مولّدة بالذكاء الاصطناعي", count: qa.aiImageProducts || 0, target: "products" },
  ];

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900">نظرة عامة وتنبيهات جودة البيانات</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            مرحباً {user?.full_name || "المدير العام"} — الدور: {formatRoleLabel(user?.role)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadOverview}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:border-brand-blue"
          >
            <RefreshCw size={14} /> تحديث
          </button>
          {isSuper && (
            <>
              <button
                type="button"
                onClick={handleRunMigration}
                disabled={migrating}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-60"
              >
                <RefreshCw size={14} className={migrating ? "animate-spin" : ""} />
                <span>{migrating ? "جاري التهيئة..." : "تهيئة قاعدة البيانات"}</span>
              </button>
              <button
                type="button"
                onClick={handleExportBackup}
                disabled={exporting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-blue text-white text-xs font-bold hover:bg-brand-blueDark disabled:opacity-60"
              >
                <Download size={14} />
                <span>{exporting ? "جاري التصدير..." : "نسخة احتياطية JSON"}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              type="button"
              key={card.label}
              onClick={() => onNavigate(card.target)}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 text-right hover:shadow-md hover:border-brand-blue/40 transition-all"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${card.color}`}>
                <Icon size={20} />
              </div>
              <div dir="ltr" className="text-2xl font-black text-slate-900 font-mono text-right">
                {card.value}
              </div>
              <div className="text-xs font-semibold text-slate-500 mt-1">{card.label}</div>
            </button>
          );
        })}
      </div>

      {/* Data QA Alerts Widget */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle size={18} className="text-amber-500" />
          <h3 className="font-bold text-slate-900 text-sm">تنبيهات جودة البيانات (Data QA)</h3>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {qaItems.map((q) => (
            <button
              type="button"
              key={q.label}
              onClick={() => onNavigate(q.target)}
              className={`flex items-center justify-between gap-2 p-3.5 rounded-xl border text-right transition ${
                q.count > 0
                  ? "bg-amber-50/70 border-amber-200 hover:bg-amber-50 text-amber-900"
                  : "bg-emerald-50/50 border-emerald-200 text-emerald-800"
              }`}
            >
              <span className="text-xs font-bold leading-snug">{q.label}</span>
              <span
                dir="ltr"
                className={`px-2.5 py-0.5 rounded-full text-xs font-black font-mono shrink-0 ${
                  q.count > 0 ? "bg-amber-200/70 text-amber-950" : "bg-emerald-200/70 text-emerald-950"
                }`}
              >
                {q.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Audit Logs */}
      {isSuper && Array.isArray(data.recentAudit) && data.recentAudit.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck size={18} className="text-brand-blue" />
            <h3 className="font-bold text-slate-900 text-sm">آخر التعديلات الإدارية (Audit Log)</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right">
              <thead className="bg-slate-50 text-slate-500 font-bold">
                <tr>
                  <th className="px-3 py-2">المستخدم</th>
                  <th className="px-3 py-2">الدور</th>
                  <th className="px-3 py-2">الإجراء</th>
                  <th className="px-3 py-2">العنصر</th>
                  <th className="px-3 py-2">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentAudit.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-bold text-slate-800">{log.actor_username}</td>
                    <td className="px-3 py-2 text-slate-500">{formatRoleLabel(log.actor_role)}</td>
                    <td className="px-3 py-2 font-mono text-brand-blue">{log.action}</td>
                    <td className="px-3 py-2 text-slate-600">{log.entity_type}</td>
                    <td dir="ltr" className="px-3 py-2 font-mono text-slate-400">
                      {log.created_at ? new Date(log.created_at).toLocaleString("ar-EG") : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
