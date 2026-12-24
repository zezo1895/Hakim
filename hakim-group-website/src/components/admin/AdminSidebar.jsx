// src/components/admin/AdminSidebar.jsx
import {
  LayoutDashboard,
  Package,
  MapPin,
  Award,
  FileText,
  Building2,
  Newspaper,
  Factory,
  MessageSquareQuote,
  Settings,
  Bot,
  ShieldCheck,
  ExternalLink,
  LogOut,
  X,
} from "lucide-react";
import { formatRoleLabel } from "./adminApi";

export const ADMIN_SECTIONS = [
  { key: "overview", label: "نظرة عامة وQA", icon: LayoutDashboard, roles: ["super_admin", "editor", "sales"] },
  { key: "products", label: "المنتجات والأغطية", icon: Package, roles: ["super_admin", "editor"] },
  { key: "branches", label: "الفروع والمصانع", icon: MapPin, roles: ["super_admin", "editor"] },
  { key: "certificates", label: "الشهادات والاعتمادات", icon: Award, roles: ["super_admin", "editor"] },
  { key: "catalogues", label: "الكتالوجات والملفات", icon: FileText, roles: ["super_admin", "editor"] },
  { key: "clients", label: "العملاء والشركاء", icon: Building2, roles: ["super_admin", "editor"] },
  { key: "news", label: "الأخبار والمشاريع", icon: Newspaper, roles: ["super_admin", "editor"] },
  { key: "manufacturing", label: "قدرات التصنيع والجودة", icon: Factory, roles: ["super_admin", "editor"] },
  { key: "quotes", label: "طلبات التسعير", icon: MessageSquareQuote, roles: ["super_admin", "editor", "sales"] },
  { key: "settings", label: "الإعدادات والسياسات", icon: Settings, roles: ["super_admin"] },
  { key: "users", label: "المستخدمين والصلاحيات", icon: ShieldCheck, roles: ["super_admin"] },
  { key: "ai-seo", label: "المساعد الذكي والـ SEO", icon: Bot, roles: ["super_admin"] },
];

export default function AdminSidebar({
  activeSection,
  onSelectSection,
  user,
  onLogout,
  mobileOpen = false,
  onCloseMobile,
}) {
  const role = user?.role === "admin" ? "super_admin" : (user?.role || "super_admin");
  const visibleItems = ADMIN_SECTIONS.filter(
    (item) => role === "super_admin" || item.roles.includes(role)
  );

  const sidebarContent = (
    <div dir="rtl" className="flex flex-col h-full bg-slate-900 text-slate-100 w-64 shrink-0">
      {/* Header */}
      <div className="p-5 border-b border-white/10 flex items-center justify-between">
        <div>
          <h2 className="font-black text-base text-white">لوحة إدارة حكيم</h2>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {user?.full_name || "المدير العام"} · {formatRoleLabel(role)}
          </p>
        </div>
        {mobileOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="إغلاق القائمة الجانبية"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 lg:hidden"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.key;
          return (
            <button
              type="button"
              key={item.key}
              onClick={() => {
                onSelectSection(item.key);
                if (onCloseMobile) onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all text-right ${
                active
                  ? "bg-brand-blue text-white shadow-lg shadow-blue-900/30"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={17} className="shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer Actions */}
      <div className="p-3 border-t border-white/10 space-y-1.5">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition"
        >
          <ExternalLink size={14} />
          <span>معاينة الموقع</span>
        </a>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/35 text-red-200 text-xs font-bold transition"
        >
          <LogOut size={14} />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block sticky top-20 h-[calc(100vh-5rem)] shadow-xl">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative z-10 h-full shadow-2xl">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
