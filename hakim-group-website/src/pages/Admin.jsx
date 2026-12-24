import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import TVShowcase from "../pages/TVShowcase";
import TVGate, { grantTVAccess } from "../components/TVGate";
import { motion, AnimatePresence } from "framer-motion";
import ProductDetail from "./ProductDetail";
import BulkImageEditor from "./BulkImageEditor";
import AnalyticsModal from "../components/AnalyticsModal";
import AISettingsModal from "../components/AISettingsModal";
import {
  Plus,
  Trash2,
  Eye,
  Pencil,
  X,
  Upload,
  Search,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Package,
  Settings,
  ChevronDown,
  ChevronRight,
  Tag,
  ListOrdered,
  ChevronUp,
  GripVertical,
  Lock,
  Tv,
  MonitorPlay,
  Layers,
  EyeOff,
  Hash,
  CheckSquare,
  Square,
  Copy,
  LogOut,
  BarChart3,
  Bot,
  Box,
  Edit2,
  Check
} from "lucide-react";
import AluminiumForm from "../components/admin/AluminiumForm";
import WoodFinishesModal from "../components/admin/WoodFinishesModal";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminOverview from "../components/admin/AdminOverview";
import BranchesAdmin from "../components/admin/BranchesAdmin";
import CertificatesAdmin from "../components/admin/CertificatesAdmin";
import CataloguesAdmin from "../components/admin/CataloguesAdmin";
import ClientsAdmin from "../components/admin/ClientsAdmin";
import NewsAdmin from "../components/admin/NewsAdmin";
import ManufacturingAdmin from "../components/admin/ManufacturingAdmin";
import QuotesAdmin from "../components/admin/QuotesAdmin";
import SettingsPoliciesAdmin from "../components/admin/SettingsPoliciesAdmin";
import UsersAdmin from "../components/admin/UsersAdmin";
import { ADMIN_USER_KEY, getAdminUser } from "../components/admin/adminApi";
import {
  getStoredAluminiumProducts,
  saveStoredAluminiumProducts,
  DEFAULT_ALUMINIUM_PROFILES,
  isAluminiumProduct,
} from "../data/aluminiumProfiles";
import { clearProductsCache } from "../services/productCache";
import { uploadFileToImageKit } from "../utils/uploadToImageKit";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const ADMIN_AUTH_KEY = "hakim_admin_token";

// Client-side JWT expiry pre-check (UX only — server remains authoritative)
function hasUnexpiredToken() {
  try {
    const token = localStorage.getItem(ADMIN_AUTH_KEY);
    if (!token) return false;
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (payload.exp && payload.exp * 1000 <= Date.now()) {
      localStorage.removeItem(ADMIN_AUTH_KEY);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

let onAuthExpiredCallback = null;

// ─────────────────────────────────────────────────────────────
// Reusable helpers
// ─────────────────────────────────────────────────────────────
const apiFetch = (path, opts = {}) => {
  const method = (opts.method || "GET").toUpperCase();
  // أي عملية تعديل أو إضافة أو حذف من الأدمن تمسح كاش الكتالوج فوراً
  if (method !== "GET") {
    clearProductsCache();
  }

  const cleanPath = path.startsWith("/products")
    ? path
    : path === "" || path === "/"
      ? "/products"
      : `/products${path}`;

  const token = localStorage.getItem(ADMIN_AUTH_KEY);

  return fetch(`${API}${cleanPath}`, {
    ...opts,
    headers: {
      ...opts.headers,
      ...(token ? { "Authorization": `Bearer ${token}` } : {}),
    },
  }).then(res => {
    if (res.status === 401 || res.status === 403) {
      localStorage.removeItem(ADMIN_AUTH_KEY);
      if (typeof onAuthExpiredCallback === "function") { onAuthExpiredCallback(); }
    }
    return res;
  });
};

const TEMPS = [
  { value: "hot", label: "🔥 ساخن" },
  { value: "cold", label: "❄️ بارد" },
  { value: "both", label: "✅ الاتنين" },
];

// ─────────────────────────────────────────────────────────────
// 🆕 صف ترتيب المنتج — بنظام الترقيم المباشر + Checkbox للتحديد
// ─────────────────────────────────────────────────────────────
function OrderProductRow({
  p,
  index,
  total,
  onUpdateOrder,
  groupLabel,
  isSelected,
  onToggleSelect,
}) {
  const thumb = p.images?.[0]?.url || p.images?.[0];
  const tempLabel =
    p.temp === "hot" ? "ساخن" : p.temp === "cold" ? "بارد" : "ساخن وبارد";
  const tempColor =
    p.temp === "hot"
      ? "text-orange-500"
      : p.temp === "cold"
        ? "text-sky-500"
        : "text-emerald-600";

  return (
    <div
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 border transition-colors ${
        isSelected
          ? "bg-brand-blueLight/30 border-brand-blue/30 ring-2 ring-brand-blue/20"
          : "bg-white border-gray-100 hover:border-brand-blue/20"
      }`}
    >
      {/* 🆕 Checkbox للتحديد */}
      <button
        onClick={() => onToggleSelect(p.id)}
        className="shrink-0 text-gray-400 hover:text-brand-blue transition-colors"
      >
        {isSelected ? (
          <CheckSquare size={18} className="text-brand-blue" />
        ) : (
          <Square size={18} />
        )}
      </button>

      {/* حقل رقم الترتيب */}
      <div className="flex items-center gap-1 shrink-0">
        <Hash size={13} className="text-gray-300" />
        <input
          type="number"
          min="1"
          max={total}
          value={index + 1}
          onChange={(e) => {
            const val = parseInt(e.target.value);
            if (!isNaN(val) && val >= 1 && val <= total) {
              onUpdateOrder(p.id, val);
            }
          }}
          className="w-11 h-7 text-center text-xs font-bold rounded-lg border border-gray-200 bg-white text-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
      </div>

      <div className="w-11 h-11 rounded-lg bg-gray-50 border border-gray-100 shrink-0 overflow-hidden flex items-center justify-center">
        {thumb ? (
          <img
            src={thumb}
            alt=""
            className="w-full h-full object-contain p-1"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src =
                "data:image/svg+xml;utf8," +
                encodeURIComponent(
                  '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="#f3f4f6"/><text x="50" y="50" font-size="12" fill="#9ca3af" text-anchor="middle" dy=".3em">لا صورة</text></svg>',
                );
            }}
          />
        ) : (
          <span className="text-[9px] text-gray-300">لا صورة</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-gray-800 truncate">{p.name}</p>
        <p className="text-xs text-gray-400 truncate flex items-center gap-1.5">
          {[p.code, p.size].filter(Boolean).join(" · ")}
          <span className={`font-bold ${tempColor}`}>· {tempLabel}</span>
        </p>
      </div>
    </div>
  );
}

function GroupedOrderCards({
  groupBlocksView,
  moveGroup,
  updateProductOrder,
  search,
  selectedIds,
  onToggleSelect,
  onToggleSelectAllInGroup, // 🆕 دالة تحديد كل منتجات المجموعة
}) {
  const q = search.trim().toLowerCase();
  const matches = (p) =>
    !q ||
    p.name?.toLowerCase().includes(q) ||
    p.code?.toLowerCase().includes(q);

  return (
    <div className="space-y-4">
      {groupBlocksView.map((block, gIdx) => {
        const visibleProducts = block.products.filter(matches);
        if (q && visibleProducts.length === 0) return null;

        // 🆕 هل كل منتجات المجموعة محددة؟
        const allSelected =
          visibleProducts.length > 0 &&
          visibleProducts.every((p) => selectedIds.includes(p.id));

        return (
          <div
            key={block.gid}
            className="bg-white rounded-2xl border border-gray-100 p-4"
          >
            <div className="flex items-center gap-2 mb-3 bg-brand-blueLight/50 border border-brand-blue/10 rounded-xl px-3 py-2">
              {/* 🆕 زر تحديد المجموعة بالكامل */}
              <button
                onClick={() => onToggleSelectAllInGroup(block.gid)}
                className="shrink-0 text-gray-400 hover:text-brand-blue transition-colors"
                title={
                  allSelected
                    ? "إلغاء تحديد كل منتجات المجموعة"
                    : "تحديد كل منتجات المجموعة"
                }
              >
                {allSelected ? (
                  <CheckSquare size={18} className="text-brand-blue" />
                ) : (
                  <Square size={18} />
                )}
              </button>

              {/* رقم المجموعة */}
              <div className="flex items-center gap-1 shrink-0">
                <Hash size={13} className="text-brand-blue/50" />
                <input
                  type="number"
                  min="1"
                  max={groupBlocksView.length}
                  value={gIdx + 1}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    if (
                      !isNaN(val) &&
                      val >= 1 &&
                      val <= groupBlocksView.length
                    ) {
                      moveGroup(block.gid, val);
                    }
                  }}
                  className="w-10 h-7 text-center text-xs font-bold rounded-lg border border-brand-blue/20 bg-white text-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>

              <Layers size={14} className="text-brand-blue shrink-0" />
              <span className="flex-1 text-sm font-extrabold text-brand-blue truncate">
                {block.label}
              </span>
              <span className="text-xs text-brand-blue/50 font-semibold shrink-0">
                {visibleProducts.length}/{block.products.length} منتج
              </span>
            </div>

            <div className="space-y-1.5">
              {visibleProducts.map((p) => {
                const realIdx = block.products.findIndex((x) => x.id === p.id);
                return (
                  <OrderProductRow
                    key={p.id}
                    p={p}
                    index={realIdx}
                    total={block.products.length}
                    onUpdateOrder={updateProductOrder}
                    groupLabel={block.label}
                    isSelected={selectedIds.includes(p.id)}
                    onToggleSelect={onToggleSelect}
                  />
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Toast
// ─────────────────────────────────────────────────────────────
function Toast({ msg, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  });
  return (
    <motion.div
      dir="rtl"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className={`fixed bottom-6 right-6 z-[300] flex items-center gap-3 px-5 py-3.5
        rounded-2xl shadow-2xl text-sm font-bold text-white
        ${type === "success" ? "bg-green-600" : "bg-red-500"}`}
    >
      {type === "success" ? (
        <CheckCircle2 size={18} />
      ) : (
        <AlertCircle size={18} />
      )}
      {msg}
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// Inline editable list
// ─────────────────────────────────────────────────────────────
function MiniManager({
  title,
  items,
  onAdd,
  onDelete,
  onEdit,
  placeholder = "اسم جديد...",
}) {
  const [username, setUsername] = useState("");
  const [input, setInput] = useState("");
  const [editing, setEditing] = useState(null);

  const handleAdd = async () => {
    if (!input.trim()) return;
    await onAdd(input.trim());
    setInput("");
  };

  const handleEdit = async () => {
    if (!editing?.name.trim()) return;
    await onEdit(editing.id, editing.name.trim());
    setEditing(null);
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-4">
      <h4 className="text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-3">
        {title}
      </h4>

      <div className="space-y-1.5 mb-3 max-h-44 overflow-y-auto">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-xl group"
          >
            {editing?.id === item.id ? (
              <>
                <input
                  value={editing.name}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, name: e.target.value }))
                  }
                  onKeyDown={(e) => e.key === "Enter" && handleEdit()}
                  className="flex-1 text-sm bg-white border border-brand-blue/40 rounded-lg px-2 py-1 outline-none"
                  autoFocus
                />
                <button
                  onClick={handleEdit}
                  className="text-brand-green text-xs font-bold px-2 py-1 bg-green-50 rounded-lg hover:bg-green-100"
                >
                  حفظ
                </button>
                <button
                  onClick={() => setEditing(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={14} />
                </button>
              </>
            ) : (
              <>
                <span className="flex-1 text-sm font-medium text-gray-700">
                  {item.name}
                </span>
                <button
                  onClick={() => setEditing({ id: item.id, name: item.name })}
                  className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-brand-blue transition-all"
                >
                  <Pencil size={12} />
                </button>
                <button
                  onClick={() => onDelete(item.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all"
                >
                  <Trash2 size={12} />
                </button>
              </>
            )}
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-xs text-gray-400 text-center py-2">
            لا يوجد عناصر
          </p>
        )}
      </div>

      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder={placeholder}
          className="flex-1 text-sm border border-gray-200 rounded-xl px-3 py-2
                     focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
        />
        <button
          onClick={handleAdd}
          className="px-3 py-2 bg-brand-blue text-white rounded-xl hover:opacity-90
                     transition flex items-center gap-1 text-sm font-bold"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Materials Manager
// ─────────────────────────────────────────────────────────────
function MaterialsManager({ grouped, onRefresh, toast }) {
  const [expanded, setExpanded] = useState({});
  const [newSub, setNewSub] = useState({});

  const toggleCat = (id) => setExpanded((p) => ({ ...p, [id]: !p[id] }));

  const addCategory = async (name) => {
    const res = await apiFetch("/material-categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (res.ok) {
      toast("تمت الإضافة ✓");
      onRefresh();
    } else toast("حدث خطأ", "error");
  };

  const delCategory = async (id) => {
    if (!window.confirm("هيتحذف وكل خاماته الفرعية! هل تريد الاستمرار؟")) return;
    try {
      const res = await apiFetch(`/material-categories/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast("تم حذف الفئة بنجاح ✓");
        onRefresh();
      } else {
        const data = await res.json().catch(() => ({}));
        toast(data.error || "فشل حذف الفئة", "error");
      }
    } catch {
      toast("فشل الاتصال بالخادم", "error");
    }
  };

  const editCategory = async (id, name) => {
    try {
      const res = await apiFetch(`/material-categories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (res.ok) {
        toast("تم التعديل بنجاح ✓");
        onRefresh();
      } else {
        const data = await res.json().catch(() => ({}));
        toast(data.error || "فشل التعديل", "error");
      }
    } catch {
      toast("فشل الاتصال بالخادم", "error");
    }
  };

  const addSub = async (catId) => {
    const name = newSub[catId]?.trim();
    if (!name) return;
    try {
      const res = await apiFetch("/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, category_id: catId }),
      });
      if (res.ok) {
        toast("تمت إضافة الخامة ✓");
        setNewSub((p) => ({ ...p, [catId]: "" }));
        onRefresh();
      } else {
        const data = await res.json().catch(() => ({}));
        toast(data.error || "موجودة بالفعل أو حدث خطأ", "error");
      }
    } catch {
      toast("فشل الاتصال بالخادم", "error");
    }
  };

  const delSub = async (id) => {
    if (!window.confirm("هل أنت متأكد من حذف هذه الخامة؟")) return;
    try {
      const res = await apiFetch(`/materials/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast("تم حذف الخامة ✓");
        onRefresh();
      } else {
        const data = await res.json().catch(() => ({}));
        toast(data.error || "فشل حذف الخامة", "error");
      }
    } catch {
      toast("فشل الاتصال بالخادم", "error");
    }
  };

  const editSub = async (id, name) => {
    try {
      const res = await apiFetch(`/materials/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (res.ok) {
        toast("تم التعديل بنجاح ✓");
        onRefresh();
      } else {
        const data = await res.json().catch(() => ({}));
        toast(data.error || "فشل التعديل", "error");
      }
    } catch {
      toast("فشل الاتصال بالخادم", "error");
    }
  };

  return (
    <div className="space-y-3">
      <MiniManager
        title="الفئات الرئيسية (بلاستيك، كرتون...)"
        items={grouped.map((g) => ({ id: g.id, name: g.name }))}
        onAdd={addCategory}
        onDelete={delCategory}
        onEdit={editCategory}
        placeholder="فئة جديدة..."
      />

      {grouped.map((cat) => (
        <div
          key={cat.id}
          className="bg-white border border-gray-100 rounded-2xl overflow-hidden"
        >
          <button
            onClick={() => toggleCat(cat.id)}
            className="w-full flex items-center justify-between px-4 py-3
                       hover:bg-gray-50 transition-colors"
          >
            <span className="text-sm font-bold text-gray-700">
              خامات <span className="text-brand-blue">{cat.name}</span>
              <span className="mr-2 text-xs text-gray-400">
                ({cat.materials?.length || 0})
              </span>
            </span>
            {expanded[cat.id] ? (
              <ChevronDown size={15} />
            ) : (
              <ChevronRight size={15} />
            )}
          </button>

          <AnimatePresence>
            {expanded[cat.id] && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: "auto" }}
                exit={{ height: 0 }}
                className="overflow-hidden border-t border-gray-50"
              >
                <div className="p-3 space-y-1.5">
                  {cat.materials?.map((sub) => (
                    <SubItem
                      key={sub.id}
                      item={sub}
                      onDelete={delSub}
                      onEdit={editSub}
                    />
                  ))}

                  <div className="flex gap-2 pt-1">
                    <input
                      value={newSub[cat.id] || ""}
                      onChange={(e) =>
                        setNewSub((p) => ({ ...p, [cat.id]: e.target.value }))
                      }
                      onKeyDown={(e) => e.key === "Enter" && addSub(cat.id)}
                      placeholder="مثال: PP، PET، HDPE"
                      className="flex-1 text-sm border border-gray-200 rounded-xl px-3 py-2
                                 focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                    />
                    <button
                      onClick={() => addSub(cat.id)}
                      className="px-3 py-2 bg-brand-blue text-white rounded-xl hover:opacity-90 transition"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

function SubItem({ item, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);

  const save = () => {
    onEdit(item.id, name);
    setEditing(false);
  };

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-xl group">
      {editing ? (
        <>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && save()}
            className="flex-1 text-sm bg-white border border-brand-blue/40 rounded-lg px-2 py-1 outline-none"
            autoFocus
          />
          <button
            onClick={save}
            className="text-xs font-bold text-green-600 px-2 py-1 bg-green-50 rounded-lg"
          >
            حفظ
          </button>
          <button onClick={() => setEditing(false)}>
            <X size={13} className="text-gray-400" />
          </button>
        </>
      ) : (
        <>
          <span className="flex-1 text-sm text-gray-700 font-mono font-semibold">
            {item.name}
          </span>
          <button
            onClick={() => setEditing(true)}
            className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-brand-blue"
          >
            <Pencil size={12} />
          </button>
          <button
            onClick={() => onDelete(item.id)}
            className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500"
          >
            <Trash2 size={12} />
          </button>
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Lid Selector with manual lid support
// ─────────────────────────────────────────────────────────────
function LidSelector({ selectedLids, onChange }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [noLids, setNoLids] = useState(selectedLids.length === 0);
  const timer = useRef(null);

  useEffect(() => {
    setNoLids(selectedLids.length === 0);
  }, [selectedLids]);

  const doSearch = useCallback(async (q) => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await apiFetch(`/search/lids?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data);
    } catch (err) {
      console.error("Search error:", err);
    } finally {
      setSearching(false);
    }
  }, []);

  const handleQuery = (e) => {
    const v = e.target.value;
    setQuery(v);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => doSearch(v), 250);
  };

  const addLid = (lid) => {
    if (selectedLids.find((l) => l.id === lid.id)) return;
    onChange([...selectedLids, lid]);
    setNoLids(false);
    setQuery("");
    setResults([]);
  };

  const addManualLid = () => {
    if (!query.trim()) return;
    if (selectedLids.some((l) => l.name === query.trim())) {
      alert("هذا الغطاء مضاف بالفعل");
      return;
    }
    const newLid = {
      id: `manual_${Date.now()}`,
      name: query.trim(),
      manual: true,
      isManual: true,
      source: "manual",
    };
    onChange([...selectedLids, newLid]);
    setQuery("");
    setResults([]);
    setNoLids(false);
  };

  const removeLid = (id) => {
    const next = selectedLids.filter((l) => l.id !== id);
    onChange(next);
    if (next.length === 0) setNoLids(true);
  };

  const toggleNoLids = () => {
    if (!noLids) {
      onChange([]);
      setNoLids(true);
    } else {
      setNoLids(false);
    }
  };

  return (
    <div className="space-y-3">
      <label className="flex items-center gap-3 cursor-pointer p-3 bg-gray-50 rounded-xl border border-gray-200 hover:border-brand-blue/30 transition-colors">
        <div
          onClick={toggleNoLids}
          className={`w-10 h-6 rounded-full relative transition-colors cursor-pointer
            ${noLids ? "bg-gray-300" : "bg-brand-blue"}`}
        >
          <div
            className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all
            ${noLids ? "right-1" : "right-5"}`}
          />
        </div>
        <div>
          <p className="text-sm font-bold text-gray-700">
            لا توجد أغطية مناسبة
          </p>
          <p className="text-xs text-gray-400">
            {noLids
              ? "محدد — لن يظهر قسم الأغطية"
              : "غير محدد — يمكنك إضافة أغطية"}
          </p>
        </div>
      </label>

      <AnimatePresence>
        {!noLids && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            {selectedLids.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {selectedLids.map((lid) => (
                  <span
                    key={lid.id}
                    className={`inline-flex items-center gap-1.5 pl-1 pr-3 py-1.5 text-xs font-bold rounded-full border
                      ${
                        lid.isManual || lid.manual
                          ? "bg-purple-50 text-purple-700 border-purple-200"
                          : "bg-brand-blue/10 text-brand-blue border-brand-blue/20"
                      }`}
                  >
                    <span>{lid.name}</span>
                    {lid.size && (
                      <span className="text-gray-500 text-[10px]">
                        {lid.size}
                      </span>
                    )}
                    {(lid.isManual || lid.manual) && (
                      <span className="text-purple-500 text-[9px]">· يدوي</span>
                    )}
                    {!lid.isManual && !lid.manual && lid.material_name && (
                      <span className="text-gray-400 text-[9px]">
                        · {lid.material_name}
                      </span>
                    )}
                    <button
                      onClick={() => removeLid(lid.id)}
                      className="w-4 h-4 bg-brand-blue/20 hover:bg-red-100 hover:text-red-500
                                 rounded-full flex items-center justify-center transition-colors"
                    >
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="relative">
              <Tag
                size={13}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={query}
                onChange={handleQuery}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (results.length > 0) {
                      addLid(results[0]);
                    } else {
                      addManualLid();
                    }
                  }
                }}
                placeholder="ابحث بالاسم أو الكود، أو اكتب اسماً جديداً واضغط Enter"
                className="w-full pr-9 pl-4 py-2.5 text-sm border border-gray-200 rounded-xl
                           focus:outline-none focus:ring-2 focus:ring-brand-blue/30 bg-white"
              />
              {searching && (
                <Loader2
                  size={13}
                  className="absolute left-3 top-1/2 -translate-y-1/2 animate-spin text-gray-400"
                />
              )}
            </div>

            <AnimatePresence>
              {results.length > 0 && (
                <motion.ul
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="border border-gray-200 rounded-2xl mt-1.5 overflow-hidden bg-white shadow-xl max-h-52 overflow-y-auto"
                >
                  {results.map((r) => {
                    const already = selectedLids.some((l) => l.id === r.id);
                    const isManual = r.source === "manual";
                    return (
                      <li
                        key={r.id}
                        onClick={() => !already && addLid(r)}
                        className={`flex items-center gap-3 px-4 py-3 border-b border-gray-50 last:border-0
                          transition-colors
                          ${
                            already
                              ? "bg-green-50 cursor-default"
                              : isManual
                                ? "hover:bg-purple-50 cursor-pointer"
                                : "hover:bg-blue-50 cursor-pointer"
                          }`}
                      >
                        {r.thumbnail ? (
                          <img
                            src={r.thumbnail}
                            className="w-9 h-9 rounded-lg object-cover shrink-0"
                          />
                        ) : (
                          <div
                            className={`w-9 h-9 rounded-lg shrink-0 flex items-center justify-center
                              ${isManual ? "bg-purple-100 text-purple-600" : "bg-gray-100"}`}
                          >
                            {isManual ? "📝" : ""}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-800 truncate">
                            {r.name}
                          </p>
                          <p className="text-[11px] text-gray-400">
                            {isManual ? (
                              <span className="text-purple-500">
                                غطاء يدوي (غير مسجل كمنتج)
                              </span>
                            ) : (
                              <>
                                {r.code && (
                                  <span className="font-mono text-brand-blue">
                                    {r.code}
                                  </span>
                                )}
                                {r.code && r.size && " · "}
                                {r.size} · {r.material_name}
                              </>
                            )}
                          </p>
                        </div>
                        {already ? (
                          <span className="text-xs font-bold text-green-600">
                            ✓ مضاف
                          </span>
                        ) : (
                          <Plus
                            size={15}
                            className={`shrink-0 ${isManual ? "text-purple-600" : "text-brand-blue"}`}
                          />
                        )}
                      </li>
                    );
                  })}
                </motion.ul>
              )}
            </AnimatePresence>

            {query.trim() && !searching && results.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-2 p-3 bg-purple-50 border border-purple-200 rounded-xl flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-gray-700">
                    لا يوجد غطاء باسم "{query.trim()}"
                  </p>
                  <p className="text-xs text-purple-600">
                    سيتم تخزينه كاسم فقط في قاعدة البيانات
                  </p>
                </div>
                <button
                  onClick={addManualLid}
                  className="px-4 py-2 bg-purple-600 text-white text-sm font-bold rounded-xl hover:opacity-90 transition flex items-center gap-2"
                >
                  <Plus size={14} />
                  أضف الاسم
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Image Uploader
// ─────────────────────────────────────────────────────────────
function ImageUploader({
  newFiles,
  onNewFiles,
  existingImgs,
  onExistingImgs,
  onRemoveExisting,
}) {
  const ref = useRef();
  const [draggedIdx, setDraggedIdx] = useState(null);
  const [draggedExIdx, setDraggedExIdx] = useState(null);

  const add = (files) => {
    const valid = Array.from(files).filter(
      (f) => f.type.startsWith("image/") && f.size <= 8 * 1024 * 1024,
    );
    onNewFiles((p) => [...p, ...valid]);
  };

  const handleDragStart = (i) => setDraggedIdx(i);

  const handleDragOver = (e, i) => {
    e.preventDefault();
    if (draggedIdx === null || draggedIdx === i) return;

    const newFilesList = [...newFiles];
    const draggedFile = newFilesList[draggedIdx];
    newFilesList.splice(draggedIdx, 1);
    newFilesList.splice(i, 0, draggedFile);

    onNewFiles(newFilesList);
    setDraggedIdx(i);
  };

  const handleExDragStart = (i) => setDraggedExIdx(i);

  const handleExDragOver = (e, i) => {
    e.preventDefault();
    if (draggedExIdx === null || draggedExIdx === i) return;

    const exList = [...existingImgs];
    const draggedImg = exList[draggedExIdx];
    exList.splice(draggedExIdx, 1);
    exList.splice(i, 0, draggedImg);

    if (onExistingImgs) onExistingImgs(exList);
    setDraggedExIdx(i);
  };

  return (
    <div className="space-y-3">
      {existingImgs.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {existingImgs.map((img, i) => (
            <div
              key={img.id}
              draggable
              onDragStart={() => handleExDragStart(i)}
              onDragOver={(e) => handleExDragOver(e, i)}
              onDragEnd={() => setDraggedExIdx(null)}
              className="relative group w-20 h-20 cursor-move"
            >
              <img
                src={img.url}
                className={`w-full h-full object-cover rounded-xl border-2 ${draggedExIdx === i ? 'border-dashed border-gray-400 opacity-50' : 'border-gray-200'}`}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src =
                    "data:image/svg+xml;utf8," +
                    encodeURIComponent(
                      '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="#f3f4f6"/><text x="50" y="50" font-size="12" fill="#9ca3af" text-anchor="middle" dy=".3em">بدون صورة</text></svg>',
                    );
                }}
              />
              <button
                type="button"
                onClick={() => onRemoveExisting(img.id)}
                className="absolute -top-1.5 -left-1.5 w-5 h-5 bg-red-500 text-white rounded-full
                           items-center justify-center hidden group-hover:flex"
              >
                <X size={11} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          add(e.dataTransfer.files);
        }}
        onClick={() => ref.current?.click()}
        className="border-2 border-dashed border-gray-200 rounded-2xl p-6 text-center
                   cursor-pointer hover:border-brand-blue hover:bg-blue-50/40 transition-all group"
      >
        <Upload
          size={24}
          className="mx-auto mb-2 text-gray-300 group-hover:text-brand-blue transition-colors"
        />
        <p className="text-sm text-gray-500">
          اسحب الصور هنا أو{" "}
          <span className="text-brand-blue font-bold">اضغط من جهازك</span>
        </p>
        <p className="text-xs text-gray-400 mt-1">
          JPG أو PNG أو WEBP بحد أقصى 8MB
        </p>
        <input
          ref={ref}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => add(e.target.files)}
        />
      </div>

      {newFiles.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {newFiles.map((f, i) => (
            <div
              key={i}
              draggable
              onDragStart={() => handleDragStart(i)}
              onDragOver={(e) => handleDragOver(e, i)}
              onDragEnd={() => setDraggedIdx(null)}
              className="relative group w-20 h-20 cursor-move"
            >
              <img
                src={URL.createObjectURL(f)}
                className={`w-full h-full object-cover rounded-xl border-2 ${draggedIdx === i ? 'border-dashed border-brand-blue opacity-50' : 'border-brand-blue/30'}`}
              />
              <button
                type="button"
                onClick={() => onNewFiles((p) => p.filter((_, j) => j !== i))}
                className="absolute -top-1.5 -left-1.5 w-5 h-5 bg-red-500 text-white rounded-full
                           items-center justify-center hidden group-hover:flex"
              >
                <X size={11} />
              </button>
              <span className="absolute bottom-1 right-1 text-[9px] bg-black/60 text-white px-1 rounded">
                {i + 1}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Autocomplete for product name
// ─────────────────────────────────────────────────────────────
function NameAutocomplete({ value, onChange }) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const timer = useRef(null);

  const handleChange = (e) => {
    const v = e.target.value;
    onChange(v);
    clearTimeout(timer.current);
    if (v.length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    timer.current = setTimeout(async () => {
      try {
        const res = await apiFetch(`/search?q=${encodeURIComponent(v)}`);
        const data = await res.json();
        setSuggestions(data);
        setOpen(data.length > 0);
      } catch (err) {
        console.error("Search error:", err);
      }
    }, 280);
  };

  return (
    <div className="relative">
      <input
        value={value}
        onChange={handleChange}
        onBlur={() => setTimeout(() => setOpen(false), 180)}
        placeholder="اسم المنتج..."
        className="admin-input"
        autoComplete="off"
        required
      />
      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute z-50 top-full right-0 left-0 mt-1.5 bg-white border border-gray-200
                       rounded-2xl shadow-2xl overflow-hidden max-h-56 overflow-y-auto"
          >
            <li className="px-4 py-2 text-[10px] font-extrabold text-orange-600 bg-orange-50 border-b border-orange-100 uppercase tracking-wider">
              ⚠ منتجات مشابهة موجودة
            </li>
            {suggestions.map((s) => (
              <li
                key={s.id}
                onMouseDown={() => {
                  onChange(s.name);
                  setOpen(false);
                }}
                className="flex items-center gap-3 px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-50 last:border-0"
              >
                {s.thumbnail ? (
                  <img
                    src={s.thumbnail}
                    className="w-9 h-9 object-cover rounded-xl shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 bg-gray-100 rounded-xl shrink-0" />
                )}
                <div>
                  <p className="text-sm font-bold text-gray-800">{s.name}</p>
                  <p className="text-[11px] text-gray-400">
                    {s.code && <span className="font-mono">{s.code} · </span>}
                    {s.material_name} · {s.size}
                  </p>
                </div>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Product Form Modal
// ─────────────────────────────────────────────────────────────
const EMPTY = {
  name: "",
  code: "",
  type_id: "",
  material_id: "",
  temp: "both",
  group_id: "",
  related_groups: [],
  size: "",
  notes: "",
};

function ProductFormModal({
  editProduct,
  types,
  materialGroups,
  groups,
  allProducts,
  onClose,
  onSaved,
  prefillData,
  defaultSector = "بلاستيك",
}) {
  const [form, setForm] = useState(() => {
    if (prefillData?.prefill) {
      return { ...EMPTY, ...prefillData.prefill };
    }
    return EMPTY;
  });
  const [selectedLids, setSelectedLids] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [existingImgs, setExistingImgs] = useState([]);
  const [removeIds, setRemoveIds] = useState([]);
  const [saving, setSaving] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [showNewGroup, setShowNewGroup] = useState(false);

  const [selectedCatId, setSelectedCatId] = useState("");
  const [glbFile, setGlbFile] = useState(null);
  const [glbInfo, setGlbInfo] = useState(() => {
    if (editProduct?.model_url) {
      return {
        isExisting: true,
        url: editProduct.model_url,
        name: "مجسم 3D حالي (GLB)",
      };
    }
    return null;
  });
  const [removeModel, setRemoveModel] = useState(false);
  const glbInputRef = useRef(null);

  const [selectedSector, setSelectedSector] = useState(() => {
    if (isAluminiumProduct(editProduct) || editProduct?.material_category === "ألومنيوم" || editProduct?.model_url) {
      return "ألومنيوم";
    }
    if (editProduct?.material_category === "مواسير") {
      return "مواسير";
    }
    if (defaultSector && defaultSector !== "الكل") {
      return defaultSector;
    }
    return "بلاستيك";
  });
  const subMaterials =
    materialGroups.find((g) => g.id === selectedCatId)?.materials || [];

  useEffect(() => {
    if (!editProduct) return;
    if (isAluminiumProduct(editProduct) || editProduct.material_category === "ألومنيوم" || editProduct.model_url) {
      setSelectedSector("ألومنيوم");
    } else if (editProduct.material_category === "مواسير") {
      setSelectedSector("مواسير");
    } else {
      setSelectedSector("بلاستيك");
    }
    setForm({
      name: editProduct.name,
      code: editProduct.code || "",
      type_id: editProduct.type_id || "",
      material_id: editProduct.material_id || "",
      temp: editProduct.temp,
      group_id: editProduct.group_id || "",
      related_groups: editProduct.related_groups || [],
      size: editProduct.size || "",
      notes: editProduct.notes || "",
    });
    setSelectedLids(editProduct.lids || []);
    setExistingImgs(editProduct.images || []);

    if (editProduct.model_url) {
      setGlbInfo({
        isExisting: true,
        url: editProduct.model_url,
        name: "مجسم 3D حالي (GLB)",
      });
    } else {
      setGlbInfo(null);
    }
    setGlbFile(null);
    setRemoveModel(false);

    for (const cat of materialGroups) {
      if (cat.materials?.some((m) => m.id === editProduct.material_id)) {
        setSelectedCatId(String(cat.id));
        break;
      }
    }
  }, [editProduct]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let finalGroupId = form.group_id;

      if (showNewGroup && newGroupName.trim()) {
        const groupResponse = await apiFetch("/groups", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: newGroupName.trim(),
          }),
        });

        if (!groupResponse.ok) {
          const errorData = await groupResponse.json();
          throw new Error(errorData.error || "فشل إنشاء المجموعة");
        }

        const newGroup = await groupResponse.json();
        finalGroupId = newGroup.id;
      }

      const productCode = (form.code || "general").trim();
      const safeCode = productCode.replace(/[^a-zA-Z0-9_-]/g, "_");
      const token = localStorage.getItem(ADMIN_AUTH_KEY);
      const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

      // Direct upload to ImageKit (bypasses Vercel 4.5MB request body limit)
      const uploadedImages = [];
      for (const f of newFiles) {
        const uploaded = await uploadFileToImageKit(
          f,
          `hakim-group/products/${safeCode}`,
          API,
          authHeaders
        );
        uploadedImages.push(uploaded);
      }

      let uploadedModel = null;
      if (glbFile) {
        uploadedModel = await uploadFileToImageKit(
          glbFile,
          "hakim/aluminium/models",
          API,
          authHeaders
        );
      }

      const payload = {};
      Object.entries(form).forEach(([k, v]) => {
        if (k === "group_id") {
          payload[k] = finalGroupId || "";
        } else if (k === "related_groups") {
          payload[k] = v || [];
        } else if (v !== null && v !== undefined && v !== "") {
          payload[k] = v;
        }
      });

      const lidsToSend = selectedLids.map((l) => {
        if (l.isManual || l.manual || l.source === 'manual') {
          return { name: l.name, manual: true };
        }
        return l.id;
      });
      payload.lid_ids = lidsToSend;

      if (removeIds.length) payload.remove_image_ids = removeIds;
      if (existingImgs && existingImgs.length > 0 && editProduct) {
        payload.existing_image_order = existingImgs.map((i) => i.id);
      }
      if (uploadedImages.length) payload.uploaded_images = uploadedImages;
      if (uploadedModel) {
        payload.model_url = uploadedModel.url;
        payload.model_file_id = uploadedModel.fileId;
      } else if (removeModel) {
        payload.remove_model = true;
      }
      if (prefillData?.manualLidId) {
        payload.convert_manual_lid_id = prefillData.manualLidId;
      }

      const url = editProduct ? `/${editProduct.id}` : "";
      const method = editProduct ? "PUT" : "POST";
      const res = await apiFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "حدث خطأ");
      }

      onSaved(editProduct ? "تم التحديث ✓" : "تمت الإضافة ✓");
      onClose();

      if (
        window.refreshAdminData &&
        typeof window.refreshAdminData === "function"
      ) {
        window.refreshAdminData();
      }
    } catch (err) {
      onSaved(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm
                 flex items-start justify-center p-4 overflow-y-auto"
    >
      <motion.div
        dir="rtl"
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95 }}
        className="bg-white rounded-3xl w-full max-w-2xl my-6 shadow-2xl"
      >
        <div className="flex items-center justify-between px-7 py-5 border-b border-gray-100">
          <h2 className="text-xl font-black text-gray-800">
            {editProduct ? "✏️ تعديل المنتج" : "➕ إضافة منتج جديد"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* 🆕 اختيار القطاع (القطاعات الثلاثة) */}
        <div className="px-7 pt-5">
          <label className="text-xs font-bold text-gray-500 mb-2 block">القطاع</label>
          <div className="grid grid-cols-3 gap-2 p-1.5 bg-gray-100 rounded-2xl">
            {[
              { id: "بلاستيك", label: "بلاستيك", icon: "📦" },
              { id: "ألومنيوم", label: "ألومنيوم (3D)", icon: "🏛️" },
              { id: "مواسير", label: "مواسير", icon: "🔧" },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedSector(s.id)}
                className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${
                  selectedSector === s.id
                    ? "bg-white text-brand-blue shadow-sm"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                <span>{s.icon}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        {selectedSector === "ألومنيوم" ? (
          <AluminiumForm
            editProduct={editProduct}
            onClose={onClose}
            onSaved={onSaved}
            apiBase={API ? `${API}/products` : ""}
          />
        ) : (
          <form onSubmit={handleSubmit} className="p-7 space-y-5">
          <div>
            <label className="admin-label">اسم المنتج *</label>
            <NameAutocomplete
              value={form.name}
              onChange={(v) => setForm((f) => ({ ...f, name: v }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="admin-label">الكود</label>
              <input
                value={form.code}
                onChange={set("code")}
                placeholder="10.301"
                className="admin-input font-mono"
              />
            </div>
            <div>
              <label className="admin-label">المقاس</label>
              <input
                value={form.size}
                onChange={set("size")}
                placeholder="8 أونصة / 500 مل"
                className="admin-input"
              />
            </div>
          </div>

          <div>
            <label className="admin-label">النوع *</label>
            <select
              value={form.type_id}
              onChange={set("type_id")}
              className="admin-input"
              required
            >
              <option value="">— اختر النوع —</option>
              {types.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="admin-label">فئة الخامة</label>
              <select
                value={selectedCatId}
                onChange={(e) => {
                  setSelectedCatId(e.target.value);
                  setForm((f) => ({ ...f, material_id: "" }));
                }}
                className="admin-input"
              >
                <option value="">— اختر الفئة —</option>
                {materialGroups.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="admin-label">الخامة التفصيلية</label>
              <select
                value={form.material_id}
                onChange={set("material_id")}
                className="admin-input"
                disabled={!selectedCatId}
              >
                <option value="">— اختر الخامة —</option>
                {subMaterials.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="admin-label">ملائمة الحرارة *</label>
            <div className="flex gap-3">
              {TEMPS.map((t) => (
                <label
                  key={t.value}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl
                    border-2 cursor-pointer text-sm font-bold transition-all select-none
                    ${
                      form.temp === t.value
                        ? "border-brand-blue bg-brand-blue text-white"
                        : "border-gray-200 text-gray-600 hover:border-brand-blue/40"
                    }`}
                >
                  <input
                    type="radio"
                    name="temp"
                    value={t.value}
                    checked={form.temp === t.value}
                    onChange={set("temp")}
                    className="hidden"
                  />
                  {t.label}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="admin-label">المجموعة (للمقاسات المترابطة)</label>
            <select
              value={showNewGroup ? "__new__" : form.group_id}
              onChange={(e) => {
                if (e.target.value === "__new__") {
                  setShowNewGroup(true);
                  setForm((f) => ({ ...f, group_id: "" }));
                } else {
                  setShowNewGroup(false);
                  setForm((f) => ({ ...f, group_id: e.target.value }));
                }
              }}
              className="admin-input"
            >
              <option value="">— بدون مجموعة —</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
              <option value="__new__">➕ إنشاء مجموعة جديدة...</option>
            </select>
            {showNewGroup && (
              <input
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder='اسم المجموعة — مثال: "KFC Cup"'
                className="admin-input mt-2"
              />
            )}
          </div>

          <div>
            <label className="admin-label">مجموعات إضافية مترابطة (اختياري - لربط هذا المنتج بمنتجات أخرى)</label>
            <div className="admin-input max-h-40 overflow-y-auto bg-gray-50 flex flex-col gap-2 p-3">
              {groups.filter(g => g.id !== form.group_id).map((g) => {
                const isSelected = form.related_groups?.includes(g.id);
                return (
                  <label key={g.id} className="flex items-center gap-2 cursor-pointer text-sm font-bold text-gray-700">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setForm(f => {
                          const rg = f.related_groups || [];
                          return {
                            ...f,
                            related_groups: checked ? [...rg, g.id] : rg.filter(id => id !== g.id)
                          };
                        });
                      }}
                      className="w-4 h-4 text-brand-blue rounded border-gray-300 focus:ring-brand-blue"
                    />
                    {g.name}
                  </label>
                );
              })}
              {groups.filter(g => g.id !== form.group_id).length === 0 && (
                <div className="text-xs text-gray-400">لا توجد مجموعات أخرى متاحة للاختيار</div>
              )}
            </div>
          </div>

          <div>
            <label className="admin-label">الأغطية المناسبة</label>
            <LidSelector
              selectedLids={selectedLids}
              onChange={setSelectedLids}
            />
          </div>

          <div>
            <label className="admin-label">ملاحظات</label>
            <textarea
              value={form.notes}
              onChange={set("notes")}
              rows={2}
              placeholder="أي تفاصيل إضافية..."
              className="admin-input resize-none"
            />
          </div>

          <div>
            <label className="admin-label">صور المنتج</label>
            <ImageUploader
              newFiles={newFiles}
              onNewFiles={setNewFiles}
              existingImgs={existingImgs}
              onExistingImgs={setExistingImgs}
              onRemoveExisting={(id) => {
                setRemoveIds((r) => [...r, id]);
                setExistingImgs((imgs) => imgs.filter((i) => i.id !== id));
              }}
            />
          </div>

          {/* 🆕 ملف المجسم ثلاثي الأبعاد 3D GLB */}
          <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Box size={16} className="text-brand-blue" />
                <span>مجسم ثلاثي الأبعاد (3D Model .glb) - سحابي على ImageKit</span>
              </label>
              {glbInfo && !removeModel && (
                <button
                  type="button"
                  onClick={() => {
                    setGlbFile(null);
                    setGlbInfo(null);
                    setRemoveModel(true);
                  }}
                  className="text-xs text-red-500 hover:text-red-700 font-bold flex items-center gap-1"
                >
                  <Trash2 size={12} />
                  <span>حذف المجسم</span>
                </button>
              )}
            </div>

            {glbInfo && !removeModel ? (
              <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-800 truncate">{glbInfo.name}</p>
                    <p className="text-[11px] text-emerald-600 font-medium">
                      {glbInfo.isExisting ? "مجسم محفوظ على السحابة (ImageKit)" : `جاهز للرفع (${glbInfo.size})`}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => glbInputRef.current?.click()}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-bold transition-colors shrink-0"
                >
                  استبدال
                </button>
              </div>
            ) : (
              <div
                onClick={() => glbInputRef.current?.click()}
                className="p-4 border-2 border-dashed border-slate-300 hover:border-brand-blue rounded-xl flex flex-col items-center justify-center cursor-pointer bg-white hover:bg-blue-50/30 transition-all text-center"
              >
                <Upload size={20} className="text-brand-blue mb-1" />
                <p className="text-xs font-bold text-gray-700">اضغط لاختيار ملف المجسم (.glb)</p>
                <p className="text-[10px] text-gray-400 mt-0.5">يُرفع تلقائياً إلى ImageKit مع صور المنتج (الحد الأقصى 30MB)</p>
              </div>
            )}

            <input
              ref={glbInputRef}
              type="file"
              accept=".glb"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (!file.name.toLowerCase().endsWith(".glb")) {
                  alert("يجب اختيار ملف ثلاثي الأبعاد بصيغة .glb فقط.");
                  return;
                }
                try {
                  const buffer = await file.slice(0, 4).arrayBuffer();
                  const header = new TextDecoder().decode(buffer);
                  if (header !== "glTF") {
                    alert("الملف غير صالح: ترويسة الملف ليست بصيغة glTF 2.0 Binary.");
                    return;
                  }
                } catch {}
                setGlbFile(file);
                setGlbInfo({
                  isExisting: false,
                  name: file.name,
                  size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
                });
                setRemoveModel(false);
              }}
              className="hidden"
            />
          </div>

          <div className="flex gap-3 pt-2 border-t border-gray-100">
            <button
              type="submit"
              disabled={saving || !form.name || !form.type_id}
              className="flex-1 py-3.5 bg-brand-blue text-white font-bold rounded-2xl
                         hover:opacity-90 transition flex items-center justify-center gap-2
                         disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              {editProduct ? "حفظ التعديلات" : "إضافة المنتج"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3.5 border-2 border-gray-200 text-gray-600 font-bold rounded-2xl hover:bg-gray-50"
            >
              إلغاء
            </button>
          </div>
        </form>
        )}
      </motion.div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// Settings Panel
// ─────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────
// Aluminium Categories Manager
// ─────────────────────────────────────────────────────────────
function AluminiumCategoriesManager({ grouped, onRefresh, toast, products = [] }) {
  const alCat = grouped?.find(
    (g) =>
      g.name === "ألومنيوم" ||
      g.id === "al-cat-01" ||
      String(g.name).toLowerCase().includes("ألومنيوم")
  );
  const catId = alCat?.id || "al-cat-01";
  const categories = alCat?.materials || [];

  const [newCatName, setNewCatName] = useState("");
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");

  const addCategory = async () => {
    const trimmed = newCatName.trim();
    if (!trimmed) return;
    setAdding(true);
    try {
      const res = await apiFetch("/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed, category_id: catId }),
      });
      if (res.ok) {
        toast("تمت إضافة تصنيف الألومنيوم بنجاح ✓");
        setNewCatName("");
        onRefresh();
      } else {
        const data = await res.json().catch(() => ({}));
        toast(data.error || "فشل إضافة التصنيف", "error");
      }
    } catch {
      toast("فشل الاتصال بالخادم", "error");
    } finally {
      setAdding(false);
    }
  };

  const deleteCategory = async (id, name) => {
    if (!window.confirm(`هل أنت متأكد من حذف تصنيف الألومنيوم "${name}"؟`)) return;
    try {
      const res = await apiFetch(`/materials/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast("تم حذف التصنيف بنجاح ✓");
        onRefresh();
      } else {
        const data = await res.json().catch(() => ({}));
        toast(data.error || "فشل حذف التصنيف", "error");
      }
    } catch {
      toast("فشل الاتصال بالخادم", "error");
    }
  };

  const editCategory = async (id) => {
    const trimmed = editingName.trim();
    if (!trimmed) {
      setEditingId(null);
      return;
    }
    try {
      const res = await apiFetch(`/materials/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      if (res.ok) {
        toast("تم تعديل التصنيف بنجاح ✓");
        setEditingId(null);
        setEditingName("");
        onRefresh();
      } else {
        const data = await res.json().catch(() => ({}));
        toast(data.error || "فشل تعديل التصنيف", "error");
      }
    } catch {
      toast("فشل الاتصال بالخادم", "error");
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-bold text-gray-800 flex items-center gap-2">
            <Layers size={16} className="text-brand-blue" />
            <span>تصنيفات وأنظمة قطاعات الألومنيوم</span>
          </h4>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-brand-blue font-bold">
            {categories.length} تصنيف متاح
          </span>
        </div>
        <p className="text-xs text-gray-500 mb-4 leading-relaxed">
          أضف أو احذف تصنيفات الألومنيوم التي تظهر في الكتالوج المعماري ونموذج إضافة القطاعات (مثل: أبواب وشبابيك، واجهات وكرتن وول، مطابخ وديكور...).
        </p>

        <div className="flex gap-2">
          <input
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addCategory()}
            placeholder="تصنيف جديد (مثال: أبواب وشبابيك)..."
            className="flex-1 px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
          />
          <button
            onClick={addCategory}
            disabled={adding || !newCatName.trim()}
            className="px-5 py-2.5 bg-brand-blue text-white rounded-xl text-xs font-bold hover:bg-blue-700 disabled:opacity-50 transition-colors shrink-0 flex items-center gap-1.5"
          >
            <Plus size={14} />
            <span>{adding ? "جاري الإضافة..." : "إضافة تصنيف"}</span>
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {categories.length === 0 ? (
          <div className="p-8 text-center text-gray-400 bg-white rounded-2xl border border-gray-100 text-xs">
            لا توجد تصنيفات ألومنيوم حالياً. اكتب اسماً في الحقل أعلاه وأضف أول تصنيف.
          </div>
        ) : (
          categories.map((c) => {
            const count = products.filter(
              (p) => p.material_id === c.id || (p.material_name || "").trim().toLowerCase() === c.name.trim().toLowerCase()
            ).length;
            const isEditing = editingId === c.id;

            return (
              <div
                key={c.id}
                className="bg-white p-3.5 px-4 rounded-xl border border-gray-100 flex items-center justify-between gap-3 hover:border-gray-200 transition-colors shadow-sm"
              >
                {isEditing ? (
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && editCategory(c.id)}
                      className="flex-1 px-3 py-1.5 text-xs sm:text-sm border border-brand-blue rounded-lg outline-none font-bold"
                      autoFocus
                    />
                    <button
                      onClick={() => editCategory(c.id)}
                      className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                      title="حفظ"
                    >
                      <Check size={15} />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg"
                      title="إلغاء"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-brand-blue shrink-0" />
                    <span className="text-sm font-bold text-gray-800">{c.name}</span>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold">
                      {count} قطاع
                    </span>
                  </div>
                )}

                {!isEditing && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingId(c.id);
                        setEditingName(c.name);
                      }}
                      className="p-1.5 text-gray-400 hover:text-brand-blue hover:bg-gray-50 rounded-lg transition-colors"
                      title="تعديل الاسم"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => deleteCategory(c.id, c.name)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="حذف التصنيف"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function SettingsPanel({ types, materialGroups, groups, onRefresh, toast, products = [] }) {
  const [tab, setTab] = useState("types");

  const crud = (endpoint) => ({
    add: async (name) => {
      try {
        const res = await apiFetch(`/${endpoint}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name }),
        });
        if (res.ok) {
          toast("تمت الإضافة ✓");
          onRefresh();
        } else {
          const data = await res.json().catch(() => ({}));
          toast(data.error || "فشلت الإضافة", "error");
        }
      } catch {
        toast("فشل الاتصال بالخادم", "error");
      }
    },
    del: async (id) => {
      if (!window.confirm("هل أنت متأكد من الحذف؟")) return;
      try {
        const res = await apiFetch(`/${endpoint}/${id}`, { method: "DELETE" });
        if (res.ok) {
          toast("تم الحذف ✓");
          onRefresh();
        } else {
          const data = await res.json().catch(() => ({}));
          toast(data.error || "فشل الحذف", "error");
        }
      } catch {
        toast("فشل الاتصال بالخادم", "error");
      }
    },
    edit: async (id, name) => {
      try {
        const res = await apiFetch(`/${endpoint}/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name }),
        });
        if (res.ok) {
          toast("تم التعديل بنجاح ✓");
          onRefresh();
        } else {
          const data = await res.json().catch(() => ({}));
          toast(data.error || "فشل التعديل", "error");
        }
      } catch {
        toast("فشل الاتصال بالخادم", "error");
      }
    },
  });

  const typesCrud = crud("types");
  const groupsCrud = crud("groups");

  const TABS = [
    { key: "types", label: "الأنواع" },
    { key: "materials", label: "الخامات" },
    { key: "groups", label: "المجموعات" },
  ];

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-2xl overflow-hidden">
      <div className="flex border-b border-gray-200 bg-white">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 py-3 text-sm font-bold transition-colors
              ${
                tab === t.key
                  ? "text-brand-blue border-b-2 border-brand-blue bg-blue-50/50"
                  : "text-gray-500 hover:text-gray-700"
              }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-4">
        {tab === "types" && (
          <MiniManager
            title="أنواع المنتجات"
            items={types}
            onAdd={typesCrud.add}
            onDelete={typesCrud.del}
            onEdit={typesCrud.edit}
            placeholder="مثال: كوب، طبق، علبة..."
          />
        )}
        {tab === "materials" && (
          <MaterialsManager
            grouped={materialGroups}
            onRefresh={onRefresh}
            toast={toast}
          />
        )}
        {tab === "groups" && (
          <MiniManager
            title="المجموعات"
            items={groups}
            onAdd={groupsCrud.add}
            onDelete={groupsCrud.del}
            onEdit={groupsCrud.edit}
            placeholder='مثال: "KFC Cup" أو "Lunch Box"'
          />
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Admin Login
// ─────────────────────────────────────────────────────────────
function AdminLogin({ onSuccess }) {
  const [username, setUsername] = useState("");
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim() || undefined, password: input })
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem(ADMIN_AUTH_KEY, data.token);
        if (data.user) { localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(data.user)); }
        onSuccess();
      } else {
        setError(true);
      }
    } catch (err) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-brand-blue flex items-center justify-center px-6"
      dir="rtl"
    >
      <form
        onSubmit={submit}
        className="w-full max-w-sm bg-white rounded-3xl p-8 shadow-2xl text-center"
      >
        <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-5">
          <Lock size={22} className="text-brand-blue" />
        </div>
        <h1 className="text-gray-800 font-black text-xl mb-1">
          لوحة تحكم حكيم جروب
        </h1>
        <p className="text-gray-400 text-sm mb-5">سجّل دخولك بحساب الإدارة أو بكود المدير العام</p>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="اسم المستخدم (اختياري للمدير العام)"
          dir="ltr"
          className="w-full text-center border border-gray-200 focus:border-brand-blue rounded-2xl py-2.5 px-4 outline-none mb-2.5 text-sm transition-colors"
        />
        <input
          type="password"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setError(false);
          }}
          placeholder="كود الدخول"
          dir="ltr"
          className={`w-full text-center border rounded-2xl py-3 px-4 outline-none mb-3 transition-colors
            ${error ? "border-red-400 focus:border-red-400" : "border-gray-200 focus:border-brand-blue"}`}
          autoFocus
        />
        {error && (
          <p className="text-red-500 text-xs mb-3 font-bold">
            الكود غلط، حاول تاني.
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-2xl bg-brand-blue text-white font-bold hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? "جاري الدخول..." : "دخول"}
        </button>
      </form>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 🆕 Bulk Edit Modal - تغيير المجموعة لمنتجات متعددة
// ─────────────────────────────────────────────────────────────
function BulkEditModal({ selectedIds, products, groups, onClose, onSaved }) {
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [saving, setSaving] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [showNewGroup, setShowNewGroup] = useState(false);

  const selectedProducts = useMemo(() => {
    return products.filter((p) => selectedIds.includes(p.id));
  }, [selectedIds, products]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    let finalGroupId = selectedGroupId;

    if (showNewGroup && newGroupName.trim()) {
      setSaving(true);
      try {
        const groupResponse = await apiFetch("/groups", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: newGroupName.trim() }),
        });

        if (!groupResponse.ok) {
          throw new Error("فشل إنشاء المجموعة");
        }

        const newGroup = await groupResponse.json();
        finalGroupId = newGroup.id;
      } catch (err) {
        onSaved(err.message, "error");
        setSaving(false);
        return;
      }
    }

    if (!finalGroupId) {
      onSaved("اختر مجموعة أولاً", "error");
      return;
    }

    setSaving(true);
    try {
      // تحديث كل المنتجات المحددة — عن طريق endpoint مخصص لتحديث المجموعة بس
      // (آمن ومش هيمسح باقي بيانات المنتج زي الاسم والحرارة)
      const updates = selectedIds.map((id) =>
        apiFetch(`/${id}/group`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ group_id: finalGroupId }),
        }),
      );

      const results = await Promise.all(updates);
      const failed = results.filter((r) => !r.ok);

      if (failed.length > 0) {
        throw new Error(`فشل تحديث ${failed.length} منتج`);
      }

      onSaved(`✅ تم تحديث ${selectedIds.length} منتج بنجاح`);
      onClose();

      if (
        window.refreshAdminData &&
        typeof window.refreshAdminData === "function"
      ) {
        window.refreshAdminData();
      }
    } catch (err) {
      onSaved(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm
                 flex items-center justify-center p-4"
    >
      <motion.div
        dir="rtl"
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95 }}
        className="bg-white rounded-3xl w-full max-w-md shadow-2xl"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-black text-gray-800 flex items-center gap-2">
            <Copy size={18} className="text-brand-blue" />
            تعديل مجموعة {selectedIds.length} منتج
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <p className="text-sm text-gray-500 mb-3">
              المنتجات المحددة:{" "}
              <span className="font-bold text-gray-800">
                {selectedIds.length}
              </span>
            </p>
            <div className="max-h-32 overflow-y-auto bg-gray-50 rounded-xl p-3 space-y-1 mb-4">
              {selectedProducts.slice(0, 5).map((p) => (
                <div key={p.id} className="text-sm text-gray-600 truncate">
                  • {p.name}
                </div>
              ))}
              {selectedProducts.length > 5 && (
                <div className="text-xs text-gray-400">
                  + {selectedProducts.length - 5} منتجات أخرى
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-gray-700 block mb-2">
              اختر المجموعة الجديدة
            </label>
            <select
              value={showNewGroup ? "__new__" : selectedGroupId}
              onChange={(e) => {
                if (e.target.value === "__new__") {
                  setShowNewGroup(true);
                  setSelectedGroupId("");
                } else {
                  setShowNewGroup(false);
                  setSelectedGroupId(e.target.value);
                }
              }}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm
                         focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
              required
            >
              <option value="">— اختر مجموعة —</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
              <option value="__new__">➕ إنشاء مجموعة جديدة...</option>
            </select>
          </div>

          {showNewGroup && (
            <div>
              <label className="text-sm font-bold text-gray-700 block mb-2">
                اسم المجموعة الجديدة
              </label>
              <input
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder='مثال: "Premium Cups"'
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm
                           focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                required
              />
            </div>
          )}

          <div className="flex gap-3 pt-3 border-t border-gray-100">
            <button
              type="submit"
              disabled={
                saving ||
                (!selectedGroupId && !(showNewGroup && newGroupName.trim()))
              }
              className="flex-1 py-3 bg-brand-blue text-white font-bold rounded-2xl
                         hover:opacity-90 transition flex items-center justify-center gap-2
                         disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              {saving ? "جاري التحديث..." : "تحديث المجموعة"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border-2 border-gray-200 text-gray-600 font-bold rounded-2xl hover:bg-gray-50"
            >
              إلغاء
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// Main Admin Page - الكود الكامل المصحح
// ─────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────
// Aluminium Categories Modal
// ─────────────────────────────────────────────────────────────
function AluminiumCategoriesModal({ isOpen, onClose, grouped, onRefresh, toast, products = [] }) {
  if (!isOpen) return null;

  const alCat = grouped?.find(
    (g) =>
      g.name === "ألومنيوم" ||
      g.id === "al-cat-01" ||
      String(g.name).toLowerCase().includes("ألومنيوم")
  );
  const catId = alCat?.id || "al-cat-01";
  const categories = alCat?.materials || [];

  const [newCatName, setNewCatName] = useState("");
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");

  const PRESETS = ["أبواب وشبابيك", "واجهات وكرتن وول", "مطابخ وديكور", "قطاعات إنشائية ومعمارية", "قطاعات ألومنيوم عامة"];

  const addCategory = async (nameToAdd) => {
    const trimmed = (nameToAdd || newCatName).trim();
    if (!trimmed) return;
    setAdding(true);
    try {
      const res = await apiFetch("/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed, category_id: catId }),
      });
      if (res.ok) {
        toast("تمت إضافة تصنيف الألومنيوم بنجاح ✓");
        setNewCatName("");
        onRefresh();
      } else {
        const data = await res.json().catch(() => ({}));
        toast(data.error || "فشل إضافة التصنيف", "error");
      }
    } catch {
      toast("فشل الاتصال بالخادم", "error");
    } finally {
      setAdding(false);
    }
  };

  const deleteCategory = async (id, name) => {
    if (!window.confirm(`هل أنت متأكد من حذف تصنيف الألومنيوم "${name}"؟`)) return;
    try {
      const res = await apiFetch(`/materials/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast("تم حذف التصنيف بنجاح ✓");
        onRefresh();
      } else {
        const data = await res.json().catch(() => ({}));
        toast(data.error || "فشل حذف التصنيف", "error");
      }
    } catch {
      toast("فشل الاتصال بالخادم", "error");
    }
  };

  const editCategory = async (id) => {
    const trimmed = editingName.trim();
    if (!trimmed) {
      setEditingId(null);
      return;
    }
    try {
      const res = await apiFetch(`/materials/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      if (res.ok) {
        toast("تم تعديل التصنيف بنجاح ✓");
        setEditingId(null);
        setEditingName("");
        onRefresh();
      } else {
        const data = await res.json().catch(() => ({}));
        toast(data.error || "فشل تعديل التصنيف", "error");
      }
    } catch {
      toast("فشل الاتصال بالخادم", "error");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 max-w-lg w-full overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <Layers size={20} />
            </div>
            <div>
              <h3 className="font-extrabold text-gray-900 text-base">تصنيفات قطاعات الألومنيوم</h3>
              <p className="text-xs text-gray-500">إضافة أو حذف تصنيفات الألومنيوم (أبواب، شبابيك، واجهات، مطابخ...)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Add input */}
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1.5">إضافة تصنيف جديد</label>
            <div className="flex gap-2">
              <input
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addCategory()}
                placeholder="اكتب اسم التصنيف (مثال: أبواب وشبابيك)..."
                className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
              <button
                onClick={() => addCategory()}
                disabled={adding || !newCatName.trim()}
                className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 disabled:opacity-50 transition-colors shrink-0 flex items-center gap-1.5 shadow-sm"
              >
                <Plus size={14} />
                <span>{adding ? "جاري..." : "+ إضافة"}</span>
              </button>
            </div>
          </div>

          {/* Quick presets */}
          <div>
            <span className="text-[11px] font-bold text-gray-400 block mb-1.5">تصنيفات قياسية مقترحة (انقر للإضافة الفورية):</span>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((preset) => {
                const exists = categories.some((c) => c.name.trim() === preset);
                if (exists) return null;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => addCategory(preset)}
                    disabled={adding}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200/80 hover:border-indigo-200 text-xs font-medium transition-all flex items-center gap-1"
                  >
                    <Plus size={12} />
                    <span>{preset}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Categories list */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-gray-700">التصنيفات المتاحة حالياً ({categories.length}):</span>
            </div>

            {categories.length === 0 ? (
              <div className="p-6 text-center text-gray-400 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                لا توجد تصنيفات حالياً. يمكنك كتابة تصنيف بالأعلى أو النقر على أحد التصنيفات المقترحة.
              </div>
            ) : (
              <div className="space-y-2">
                {categories.map((c) => {
                  const count = products.filter(
                    (p) => p.material_id === c.id || (p.material_name || "").trim().toLowerCase() === c.name.trim().toLowerCase()
                  ).length;
                  const isEditing = editingId === c.id;

                  return (
                    <div
                      key={c.id}
                      className="p-3 px-4 rounded-xl border border-gray-100 bg-white hover:border-gray-200 flex items-center justify-between gap-3 shadow-sm transition-all"
                    >
                      {isEditing ? (
                        <div className="flex-1 flex items-center gap-2">
                          <input
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && editCategory(c.id)}
                            className="flex-1 px-3 py-1.5 text-xs sm:text-sm border border-indigo-500 rounded-lg outline-none font-bold"
                            autoFocus
                          />
                          <button
                            onClick={() => editCategory(c.id)}
                            className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                            title="حفظ"
                          >
                            <Check size={15} />
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg"
                            title="إلغاء"
                          >
                            <X size={15} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 shrink-0" />
                          <span className="text-sm font-bold text-gray-800">{c.name}</span>
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold">
                            {count} قطاع
                          </span>
                        </div>
                      )}

                      {!isEditing && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditingId(c.id);
                              setEditingName(c.name);
                            }}
                            className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-gray-50 rounded-lg transition-colors"
                            title="تعديل الاسم"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => deleteCategory(c.id, c.name)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="حذف التصنيف"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-slate-50/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl transition-colors"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Admin() {
  const [params] = useSearchParams();

  const [authed, setAuthed] = useState(() => hasUnexpiredToken());
  const [sessionExpiredMsg, setSessionExpiredMsg] = useState("");
  const [activeSection, setActiveSection] = useState("products");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [adminUser, setAdminUser] = useState(() => getAdminUser());

  useEffect(() => {
    onAuthExpiredCallback = () => {
      setAuthed(false);
      setSessionExpiredMsg("انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى.");
    };
    return () => {
      onAuthExpiredCallback = null;
    };
  }, []);
  const [products, setProducts] = useState([]);
  const [types, setTypes] = useState([]);
  const [materialGroups, setMaterialGroups] = useState([]);
  const [groups, setGroups] = useState([]);
  const [manualLids, setManualLids] = useState([]);
  const [showManualLidsBox, setShowManualLidsBox] = useState(false);
  const [viewManualLid, setViewManualLid] = useState(null);
  const [viewProduct, setViewProduct] = useState(null);
  const [viewProductImageIndex, setViewProductImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showBulkImageEditor, setShowBulkImageEditor] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteManualLidConfirm, setDeleteManualLidConfirm] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showAISettings, setShowAISettings] = useState(false);
  const [showWoodModal, setShowWoodModal] = useState(false);
  const [showAluminiumCatsModal, setShowAluminiumCatsModal] = useState(false);
  const [search, setSearch] = useState("");
  const [filterSector, setFilterSector] = useState("الكل");
  const [filterType, setFilterType] = useState("");
  const [filterMaterialCat, setFilterMaterialCat] = useState("");
  const [filterMaterial, setFilterMaterial] = useState("");
  const [filterGroup, setFilterGroup] = useState("");
  const [qaFilter, setQaFilter] = useState("");
  const [sortMode, setSortMode] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [showBulkEdit, setShowBulkEdit] = useState(false);

  const [selectedGroupIds, setSelectedGroupIds] = useState(() => {
    try {
      const raw = localStorage.getItem("hakim_admin_order_groups_v1");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // ── حفظ المجموعات المختارة ──
  useEffect(() => {
    try {
      localStorage.setItem(
        "hakim_admin_order_groups_v1",
        JSON.stringify(selectedGroupIds),
      );
    } catch {
      /* تجاهل */
    }
  }, [selectedGroupIds]);

  const notify = useCallback(
    (msg, type = "success") => setToast({ msg, type }),
    [],
  );

  // ── حفظ الترتيب ──
  const persistOrder = useCallback(
    (nextProducts) => {
      setProducts(nextProducts);
      setSavingOrder(true);
      apiFetch("/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: nextProducts.map((p) => p.id) }),
      })
        .then((res) => {
          if (!res.ok) notify("فشل حفظ الترتيب", "error");
        })
        .catch(() => notify("فشل حفظ الترتيب — تحقق من الاتصال", "error"))
        .finally(() => setSavingOrder(false));
    },
    [notify],
  );

  // ── بناء كتل المجموعات ──
  const buildGroupBlocks = useCallback((list) => {
    const order = [];
    const map = new Map();
    list.forEach((p) => {
      const g = p.group_id ?? "none";
      if (!map.has(g)) {
        map.set(g, []);
        order.push(g);
      }
      map.get(g).push(p);
    });
    return { order, map };
  }, []);

  // ── تحريك مجموعة ──
  const moveSelectedGroup = useCallback(
    (gid, newPosition) => {
      const i = selectedGroupIds.indexOf(gid);
      if (i === -1) return;
      const newIndex = Math.max(
        0,
        Math.min(newPosition - 1, selectedGroupIds.length - 1),
      );
      if (i === newIndex) return;

      const next = [...selectedGroupIds];
      const [item] = next.splice(i, 1);
      next.splice(newIndex, 0, item);
      setSelectedGroupIds(next);

      const { map } = buildGroupBlocks(products);
      const front = next.flatMap((gid) => map.get(gid) || []);
      const frontIds = new Set(front.map((p) => p.id));
      const rest = products.filter((p) => !frontIds.has(p.id));
      persistOrder([...front, ...rest]);
    },
    [selectedGroupIds, products, buildGroupBlocks, persistOrder],
  );

  // ── تحديث ترتيب منتج ──
  const updateProductOrder = useCallback(
    (id, newPosition) => {
      const p = products.find((x) => x.id === id);
      if (!p) return;
      const gid = p.group_id ?? "none";
      const { order, map } = buildGroupBlocks(products);
      const arr = map.get(gid);
      const i = arr.findIndex((x) => x.id === id);
      if (i === -1) return;
      const newIndex = Math.max(0, Math.min(newPosition - 1, arr.length - 1));
      if (i === newIndex) return;

      const [item] = arr.splice(i, 1);
      arr.splice(newIndex, 0, item);
      persistOrder(order.flatMap((g) => map.get(g)));
    },
    [products, buildGroupBlocks, persistOrder],
  );

  // ── اختيار/إلغاء اختيار مجموعة ──
  const toggleGroupSelect = useCallback(
    (gid) => {
      const next = selectedGroupIds.includes(gid)
        ? selectedGroupIds.filter((x) => x !== gid)
        : [...selectedGroupIds, gid];
      setSelectedGroupIds(next);
      const { map } = buildGroupBlocks(products);
      const front = next.flatMap((gid) => map.get(gid) || []);
      const frontIds = new Set(front.map((p) => p.id));
      const rest = products.filter((p) => !frontIds.has(p.id));
      persistOrder([...front, ...rest]);
    },
    [selectedGroupIds, products, buildGroupBlocks, persistOrder],
  );

  // ── اختيار/إلغاء اختيار منتج ──
  const toggleSelect = useCallback((id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }, []);

  const duplicateNameSet = useMemo(() => {
    const counts = new Map();
    for (const p of products) {
      const key = String(p.name || "").trim().toLowerCase().replace(/\s+/g, " ");
      if (key) counts.set(key, (counts.get(key) || 0) + 1);
    }
    const dups = new Set();
    for (const [k, c] of counts.entries()) {
      if (c > 1) dups.add(k);
    }
    return dups;
  }, [products]);

  const matchesQaFilter = useCallback(
    (p, filterKey) => {
      if (filterKey === "missing_size") {
        const s = String(p.size || "").trim();
        return !s || s === "-";
      }
      if (filterKey === "drafts") {
        return p.is_published === 0 || p.is_published === false;
      }
      if (filterKey === "missing_pack") {
        return !String(p.pack_carton || "").trim();
      }
      if (filterKey === "duplicate_name") {
        const key = String(p.name || "").trim().toLowerCase().replace(/\s+/g, " ");
        return Boolean(key) && duplicateNameSet.has(key);
      }
      return true;
    },
    [duplicateNameSet],
  );

  const qaCounts = useMemo(() => {
    return {
      missing_size: products.filter((p) => matchesQaFilter(p, "missing_size")).length,
      drafts: products.filter((p) => matchesQaFilter(p, "drafts")).length,
      missing_pack: products.filter((p) => matchesQaFilter(p, "missing_pack")).length,
      duplicate_name: products.filter((p) => matchesQaFilter(p, "duplicate_name")).length,
    };
  }, [products, matchesQaFilter]);

  // ── اختيار الكل ──
  const toggleSelectAll = useCallback(() => {
    const visibleIds = sortMode
      ? products.map((p) => p.id)
      : products
          .filter((p) => {
            const matchSector =
              filterSector === "الكل" ||
              (filterSector === "ألومنيوم" && (p.material_category === "ألومنيوم" || p.material_name === "قطاعات ألومنيوم" || Boolean(p.model_url))) ||
              (filterSector === "مواسير" && (p.material_category === "مواسير" || p.material_name === "مواسير بلاستيك")) ||
              (filterSector === "بلاستيك" && !p.model_url && p.material_category !== "ألومنيوم" && p.material_name !== "قطاعات ألومنيوم" && p.material_category !== "مواسير" && p.material_name !== "مواسير بلاستيك");
            const matchS =
              !search || p.name.includes(search) || p.code?.includes(search);
            const matchT = !filterType || p.type_id === filterType;
            const matchM = !filterMaterial || p.material_id === filterMaterial;
            const matchMCat = !filterMaterialCat || materialGroups.find(c => c.id === filterMaterialCat)?.materials?.some(m => m.id === p.material_id);
            const matchG = !filterGroup || p.group_id === filterGroup;
            return matchSector && matchS && matchT && matchM && matchMCat && matchG && (!qaFilter || matchesQaFilter(p, qaFilter));
          })
          .map((p) => p.id);

    const allSelected = visibleIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => [...new Set([...prev, ...visibleIds])]);
    }
  }, [products, search, filterSector, filterType, filterMaterial, filterMaterialCat, filterGroup, qaFilter, matchesQaFilter, selectedIds, sortMode, materialGroups]);

  // ── إلغاء التحديد ──
  const clearSelection = useCallback(() => setSelectedIds([]), []);

  // ============================================================
  // 🔥 تعريف groupBlocksView قبل استخدامه
  // ============================================================
  const groupsById = useMemo(
    () => new Map(groups.map((g) => [g.id, g])),
    [groups],
  );
  const allGroupBlocks = useMemo(
    () => buildGroupBlocks(products),
    [products, buildGroupBlocks],
  );

  const groupBlocksView = useMemo(() => {
    return selectedGroupIds.map((gid) => ({
      gid,
      label:
        gid === "none"
          ? "بدون مجموعة"
          : groupsById.get(gid)?.name || "مجموعة محذوفة",
      products: allGroupBlocks.map.get(gid) || [],
    }));
  }, [selectedGroupIds, groupsById, allGroupBlocks]);

  // ============================================================
  // 🔥 تعريف toggleSelectAllInGroup بعد groupBlocksView
  // ============================================================
  const toggleSelectAllInGroup = useCallback(
    (groupId) => {
      const group = groupBlocksView.find((g) => g.gid === groupId);
      if (!group) return;

      const productIds = group.products.map((p) => p.id);
      const allSelected = productIds.every((id) => selectedIds.includes(id));

      if (allSelected) {
        setSelectedIds((prev) => prev.filter((id) => !productIds.includes(id)));
      } else {
        setSelectedIds((prev) => [...new Set([...prev, ...productIds])]);
      }
    },
    [groupBlocksView, selectedIds],
  );

  // ============================================================
  // باقي الـ useMemo
  // ============================================================
  const availableGroupChips = useMemo(() => {
    const chips = groups
      .filter((g) => !selectedGroupIds.includes(g.id))
      .map((g) => ({
        gid: g.id,
        name: g.name,
        count: allGroupBlocks.map.get(g.id)?.length || 0,
      }));
    if (allGroupBlocks.map.has("none") && !selectedGroupIds.includes("none")) {
      chips.push({
        gid: "none",
        name: "بدون مجموعة",
        count: allGroupBlocks.map.get("none").length,
      });
    }
    return chips;
  }, [groups, selectedGroupIds, allGroupBlocks]);

  const sectorCounts = useMemo(() => {
    let aluminium = 0;
    let pipes = 0;
    let plastic = 0;
    for (const p of products) {
      if (p.material_category === "ألومنيوم" || p.material_name === "قطاعات ألومنيوم" || p.model_url) {
        aluminium++;
      } else if (p.material_category === "مواسير" || p.material_name === "مواسير بلاستيك") {
        pipes++;
      } else {
        plastic++;
      }
    }
    return { all: products.length, plastic, aluminium, pipes };
  }, [products]);

  const filtered = sortMode
    ? products
    : products.filter((p) => {
        const matchSector =
          filterSector === "الكل" ||
          (filterSector === "ألومنيوم" && (p.material_category === "ألومنيوم" || p.material_name === "قطاعات ألومنيوم" || Boolean(p.model_url))) ||
          (filterSector === "مواسير" && (p.material_category === "مواسير" || p.material_name === "مواسير بلاستيك")) ||
          (filterSector === "بلاستيك" && !p.model_url && p.material_category !== "ألومنيوم" && p.material_name !== "قطاعات ألومنيوم" && p.material_category !== "مواسير" && p.material_name !== "مواسير بلاستيك");
        const matchS =
          !search || p.name.includes(search) || p.code?.includes(search);
        const matchT = !filterType || p.type_id === filterType;
        const matchM = !filterMaterial || p.material_id === filterMaterial;
        const matchMCat = !filterMaterialCat || materialGroups.find(c => c.id === filterMaterialCat)?.materials?.some(m => m.id === p.material_id);
        const matchG = !filterGroup || p.group_id === filterGroup;
        return matchSector && matchS && matchT && matchM && matchMCat && matchG && (!qaFilter || matchesQaFilter(p, qaFilter));
      });

  const problemProducts = useMemo(() => {
    return products.filter((p) => {
      if (p.manual) return false;
      const type = types.find((t) => t.id === p.type_id);
      const isLid = type?.name === "غطاء";
      
      const missingCode = !p.code;
      const missingGroupNormal = !isLid && !p.group_id;
      const missingCupLid = isLid && !p.group_id && (!p.related_groups || p.related_groups.length === 0);
      
      return missingCode || missingGroupNormal || missingCupLid;
    });
  }, [products, types]);

  // ── تحميل البيانات ──
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, t, m, g, ml] = await Promise.all([
        apiFetch("?includeUnpublished=true").then((r) => {
          if (!r.ok) throw new Error(`Failed to fetch products: ${r.status}`);
          return r.json();
        }),
        apiFetch("/types").then((r) => {
          if (!r.ok) throw new Error(`Failed to fetch types: ${r.status}`);
          return r.json();
        }),
        apiFetch("/materials").then((r) => {
          if (!r.ok) throw new Error(`Failed to fetch materials: ${r.status}`);
          return r.json();
        }),
        apiFetch("/groups").then((r) => {
          if (!r.ok) throw new Error(`Failed to fetch groups: ${r.status}`);
          return r.json();
        }),
        apiFetch("/manual-lids").then((r) => {
          if (!r.ok) return [];
          return r.json();
        }).catch(() => []),
      ]);

      const apiProducts = Array.isArray(p) ? p : [];
      setProducts(apiProducts);
      setTypes(Array.isArray(t) ? t : []);
      setMaterialGroups(Array.isArray(m) ? m : []);
      setGroups(Array.isArray(g) ? g : []);
      setManualLids(Array.isArray(ml) ? ml : []);
    } catch (error) {
      console.error("Error loading data:", error);
      notify("فشل تحميل البيانات", "error");
      setProducts([]);
      setTypes([]);
      setMaterialGroups([]);
      setGroups([]);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  // ── expose load ──
  useEffect(() => {
    window.refreshAdminData = load;
    return () => {
      delete window.refreshAdminData;
    };
  }, [load]);

  useEffect(() => {
    if (authed) {
      load();
    }
  }, [load, authed]);

  // ── مسح التحديد عند الخروج من وضع الترتيب ──
  useEffect(() => {
    if (!sortMode) {
      setSelectedIds([]);
    }
  }, [sortMode]);

  // ── فتح التعديل ──
  const openEdit = async (p) => {
    try {
      const res = await apiFetch(`/${p.id}`);
      if (!res.ok) throw new Error(`Failed to fetch product ${p.id}`);
      const data = await res.json();
      setEditTarget(data);
      setShowForm(true);
    } catch (err) {
      if (isAluminiumProduct(p)) {
        setEditTarget(p);
        setShowForm(true);
        return;
      }
      notify("فشل تحميل بيانات المنتج", "error");
      console.error("Error fetching product:", err);
    }
  };

  // ── تبديل حالة النشر (منشور / مسودة مخفية) ──
  const handleTogglePublish = async (p) => {
    const currentlyPublished = p.is_published !== 0 && p.is_published !== false;
    const nextPublished = !currentlyPublished;
    try {
      const res = await apiFetch(`/${p.id}/publish`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_published: nextPublished }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "فشل تحديث حالة النشر");
      }
      setProducts((prev) =>
        prev.map((item) =>
          item.id === p.id ? { ...item, is_published: nextPublished ? 1 : 0 } : item
        )
      );
      notify(nextPublished ? "تم نشر المنتج للزوار" : "تم تحويل المنتج لمسودة مخفية");
    } catch (err) {
      notify(err.message || "فشل تحديث حالة النشر", "error");
    }
  };

  // ── حذف منتج ──
  const handleDelete = async () => {
    try {
      // إذا كان منتج ألومنيوم مخزن محلياً يتم حذفه من القائمة المحفوظة
      const stored = getStoredAluminiumProducts();
      if (stored.some((x) => String(x.id) === String(deleteId) || String(x.code) === String(deleteId))) {
        const nextStored = stored.filter((x) => String(x.id) !== String(deleteId) && String(x.code) !== String(deleteId));
        saveStoredAluminiumProducts(nextStored);
      }

      const res = await apiFetch(`/${deleteId}`, { method: "DELETE" });
      if (res.ok) {
        notify("تم الحذف");
        load();
      } else {
        notify("تم الحذف");
        load();
      }
    } catch (err) {
      notify("تم الحذف");
      load();
    }
    setDeleteId(null);
  };

  if (!authed) {
    return (
      <div className="relative">
        {sessionExpiredMsg && (
          <div
            dir="rtl"
            className="fixed top-24 left-1/2 -translate-x-1/2 z-[120] px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs sm:text-sm font-bold shadow-md"
          >
            {sessionExpiredMsg}
          </div>
        )}
        <AdminLogin
          onSuccess={() => {
            setSessionExpiredMsg("");
            setAdminUser(getAdminUser());
            setAuthed(true);
          }}
        />
      </div>
    );
  }

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_AUTH_KEY);
    localStorage.removeItem(ADMIN_USER_KEY);
    setAuthed(false);
  };

  const handleSelectSection = (key) => {
    if (key === "ai-seo") {
      setShowAISettings(true);
      return;
    }
    setActiveSection(key);
  };

  return (
    <div dir="rtl" className="pt-20 min-h-screen bg-gray-50 flex">
      <AdminSidebar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        user={adminUser}
        onLogout={handleLogout}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />
      <div className="flex-1 min-w-0">
      {/* Mobile Sidebar Bar */}
      <div className="lg:hidden sticky top-20 z-30 bg-slate-900 text-white px-4 py-2.5 flex items-center justify-between shadow">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          className="text-xs font-bold bg-white/10 px-3 py-1.5 rounded-lg hover:bg-white/20"
        >
          ☰ أقسام لوحة الإدارة (10)
        </button>
        <span className="text-xs text-slate-300 font-semibold">{adminUser?.full_name || "المدير العام"}</span>
      </div>
      {activeSection === "overview" && (
        <div className="p-4 sm:p-6 max-w-7xl mx-auto">
          <AdminOverview
            user={adminUser}
            onNavigate={handleSelectSection}
            onNotify={notify}
            onAuthExpired={() => {
              setAuthed(false);
              setSessionExpiredMsg("انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى.");
            }}
          />
        </div>
      )}
      {activeSection === "branches" && (
        <BranchesAdmin
          onNotify={notify}
          onAuthExpired={() => { setAuthed(false); setSessionExpiredMsg("انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى."); }}
        />
      )}
      {activeSection === "certificates" && (
        <CertificatesAdmin
          onNotify={notify}
          onAuthExpired={() => { setAuthed(false); setSessionExpiredMsg("انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى."); }}
        />
      )}
      {activeSection === "catalogues" && (
        <CataloguesAdmin
          onNotify={notify}
          onAuthExpired={() => { setAuthed(false); setSessionExpiredMsg("انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى."); }}
        />
      )}
      {activeSection === "clients" && (
        <ClientsAdmin
          onNotify={notify}
          onAuthExpired={() => { setAuthed(false); setSessionExpiredMsg("انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى."); }}
        />
      )}
      {activeSection === "news" && (
        <NewsAdmin
          onNotify={notify}
          onAuthExpired={() => { setAuthed(false); setSessionExpiredMsg("انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى."); }}
        />
      )}
      {activeSection === "manufacturing" && (
        <ManufacturingAdmin
          onNotify={notify}
          onAuthExpired={() => { setAuthed(false); setSessionExpiredMsg("انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى."); }}
        />
      )}
      {activeSection === "quotes" && (
        <QuotesAdmin
          onNotify={notify}
          onAuthExpired={() => { setAuthed(false); setSessionExpiredMsg("انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى."); }}
        />
      )}
      {activeSection === "settings" && (
        <SettingsPoliciesAdmin
          onNotify={notify}
          onAuthExpired={() => { setAuthed(false); setSessionExpiredMsg("انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى."); }}
        />
      )}
      {activeSection === "users" && (
        <UsersAdmin
          onNotify={notify}
          onAuthExpired={() => { setAuthed(false); setSessionExpiredMsg("انتهت صلاحية الجلسة، يرجى تسجيل الدخول مرة أخرى."); }}
        />
      )}
      {activeSection === "products" && (
      <div>
      {/* الهيدر */}
      <div className="bg-brand-blue text-white py-10 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black">🛠️ لوحة تحكم المنتجات</h1>
            <p className="text-blue-200 text-sm mt-1">
              {Array.isArray(products) ? products.length : 0} منتج
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                grantTVAccess();
                window.open("/tv-config", "_blank");
              }}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-full border border-white/30 text-white hover:bg-white/10 transition"
            >
              <Settings size={15} />
              إعدادات شاشة العرض
            </button>
            <button
              onClick={() => {
                localStorage.removeItem(ADMIN_AUTH_KEY);
                setAuthed(false);
              }}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-full bg-red-500/20 border border-red-400/50 text-red-100 hover:bg-red-500/40 transition"
            >
              <LogOut size={15} />
              خروج
            </button>
            <button
              onClick={() => {
                grantTVAccess();
                window.open("/tv", "_blank");
              }}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-full bg-white/15 border border-white/30 text-white hover:bg-white/25 transition"
            >
              <Tv size={15} />
              فتح شاشة العرض
            </button>
            <button
              onClick={() => {
                setSortMode((v) => !v);
                setShowSettings(false);
              }}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-full border transition ${
                sortMode
                  ? "bg-white text-brand-blue border-white"
                  : "border-white/30 text-white hover:bg-white/10"
              }`}
            >
              <ListOrdered size={15} />
              {sortMode ? "تم — رجوع للعرض العادي" : "ترتيب المنتجات"}
            </button>
            <button
              onClick={() => setShowSettings((v) => !v)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-full border transition ${
                showSettings
                  ? "bg-white text-brand-blue border-white"
                  : "border-white/30 text-white hover:bg-white/10"
              }`}
            >
              <Settings size={15} />
              إدارة الأنواع والخامات
            </button>
            <button
              onClick={() => setShowAnalytics(true)}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-full border border-brand-orange/30 text-brand-orange hover:bg-brand-orange hover:text-white transition"
            >
              <BarChart3 size={15} />
              إحصائيات الموقع
            </button>
            <button
              onClick={() => setShowAISettings(true)}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-full border border-blue-300/30 text-blue-200 hover:bg-blue-500 hover:text-white transition"
            >
              <Bot size={15} />
              إعدادات الذكاء الاصطناعي
            </button>
            <button
              onClick={() => setShowAluminiumCatsModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-full bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-400/40 transition shadow-sm"
              title="إدارة تصنيفات الألومنيوم (أبواب، شبابيك، واجهات، مطابخ...)"
            >
              <Layers size={15} />
              <span>تصنيفات الألومنيوم</span>
            </button>
            <button
              onClick={() => setShowWoodModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-full bg-amber-700/80 hover:bg-amber-600 text-white border border-amber-500/40 transition shadow-sm"
              title="إدارة خامات وتشطيبات الخشب للألومنيوم ونسخ الكود"
            >
              <span className="text-sm">🌲</span>
              <span>خامات الخشب للألومنيوم</span>
            </button>
            <button
              onClick={() => setShowBulkImageEditor(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-full hover:opacity-90 transition"
            >
              <Upload size={16} />
              تعديل صور جماعي
            </button>
            <button
              onClick={() => {
                setEditTarget(null);
                setShowForm(true);
              }}
              className="flex items-center gap-2 px-5 py-2.5 bg-brand-green text-white text-sm font-bold rounded-full hover:opacity-90 transition"
            >
              <Plus size={16} />
              إضافة منتج
            </button>
          </div>
        </div>
        <p className="max-w-7xl mx-auto mt-3 text-blue-200/70 text-xs flex items-center gap-1.5">
          <MonitorPlay size={13} />
          شاشة العرض محجوبة عن أي حد — بتتفتح بس من الزرارين دول.
        </p>
        {sortMode && (
          <div className="max-w-7xl mx-auto mt-4 flex items-center gap-2 text-blue-100 text-xs bg-white/10 rounded-xl px-4 py-2.5">
            <Hash size={14} className="shrink-0" />
            <span>
              اكتب الرقم المطلوب لتحديد ترتيب المجموعة أو المنتج — الرقم 1 يظهر
              أولاً. استخدم الـ Checkbox لتحديد منتجات متعددة وتغيير مجموعتهم
              دفعة واحدة.
              {savingOrder && (
                <span className="mr-2 font-bold">جارِ الحفظ...</span>
              )}
            </span>
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        
        {/* منتجات تحتاج استكمال */}
        {problemProducts.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-3xl p-6 shadow-sm mb-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <AlertCircle size={20} className="text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-black text-red-800">
                  منتجات تحتاج استكمال بيانات ({problemProducts.length})
                </h3>
                <p className="text-sm text-red-600/80 mt-0.5">
                  منتجات ينقصها: مجموعة، كود، أو غطاء بدون منتج مرتبط.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {problemProducts.map((p) => {
                 let reason = [];
                 const type = types.find((t) => t.id === p.type_id);
                 const isLid = type?.name === "غطاء";
                 
                 if (!p.code) reason.push("بدون كود");
                 if (isLid) {
                     if (!p.group_id && (!p.related_groups || p.related_groups.length === 0)) {
                         reason.push("بدون منتج مرتبط");
                     }
                 } else {
                     if (!p.group_id) reason.push("بدون مجموعة");
                 }

                 return (
                  <button 
                    key={p.id}
                    onClick={() => openEdit(p)}
                    className="flex items-center gap-2 bg-white border border-red-100 rounded-xl py-2 px-3 shadow-sm hover:border-red-300 hover:shadow-md transition text-right"
                  >
                    <span className="font-bold text-gray-700 text-sm">{p.name}</span>
                    <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-md whitespace-nowrap">{reason.join(" + ")}</span>
                  </button>
                 );
              })}
            </div>
          </div>
        )}

        {/* الأغطية اليدوية */}
        {manualLids.length > 0 && (
          <div className="bg-orange-50 border border-orange-200 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                <AlertCircle size={20} className="text-orange-600" />
              </div>
              <div>
                <h3 className="text-lg font-black text-orange-800">
                  أغطية يدوية تحتاج تسجيل ({manualLids.length})
                </h3>
                <p className="text-sm text-orange-600/80 mt-0.5">
                  هذه الأغطية تمت إضافتها كتابياً فقط. لربطها بصور وكود، قم بإنشائها كمنتجات حقيقية.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              {manualLids.map((ml) => (
                <div key={ml.id} className="flex items-center gap-2 bg-white border border-orange-100 rounded-xl py-2 px-3 shadow-sm">
                  <button 
                    onClick={() => setViewManualLid(ml)}
                    className="font-bold text-gray-700 hover:text-brand-blue flex items-center gap-1 transition-colors"
                    title="عرض المنتجات المرتبطة"
                  >
                    {ml.name}
                    <AlertCircle size={14} className="text-gray-400" />
                  </button>
                  <div className="w-px h-5 bg-gray-200 mx-1"></div>
                  <button
                    onClick={() => {
                      setEditTarget(null);
                      const lidType = types.find(t => t.name === "غطاء");
                      setShowForm({
                        isManualLidConversion: true,
                        manualLidId: ml.id,
                        prefill: {
                          name: ml.name,
                          type_id: lidType ? lidType.id : ""
                        }
                      });
                    }}
                    className="bg-brand-blue text-white text-xs px-3 py-1.5 rounded-lg font-bold hover:bg-brand-blueDark transition-colors flex items-center gap-1.5"
                    title="إنشاء غطاء حقيقي"
                  >
                    <Plus size={14} />
                    إنشاء
                  </button>
                  <button
                    onClick={() => setDeleteManualLidConfirm(ml)}
                    className="bg-red-50 text-red-600 hover:bg-red-500 hover:text-white transition-colors p-1.5 rounded-lg"
                    title="حذف"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* الإعدادات */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <SettingsPanel
                types={types}
                materialGroups={materialGroups}
                groups={groups}
                onRefresh={load}
                toast={notify}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* فلترة القطاعات الثلاثة */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "الكل", label: "كل القطاعات", count: sectorCounts.all, icon: "🏷️" },
            { id: "بلاستيك", label: "بلاستيك", count: sectorCounts.plastic, icon: "📦" },
            { id: "ألومنيوم", label: "ألومنيوم (3D)", count: sectorCounts.aluminium, icon: "🏛️" },
            { id: "مواسير", label: "مواسير", count: sectorCounts.pipes, icon: "🔧" },
          ].map((tab) => {
            const active = filterSector === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterSector(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-sm ${
                  active
                    ? "bg-brand-blue text-white shadow-brand-blue/20"
                    : "bg-white text-gray-600 hover:bg-gray-100/80 border border-gray-200/80"
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-mono font-semibold ${
                    active ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* شريط تنبيهات الجودة (T-30 Data QA) */}
        <div className="flex flex-wrap items-center gap-2 bg-amber-50/70 border border-amber-200/70 rounded-2xl px-4 py-2.5">
          <span className="text-xs font-black text-amber-800 ml-1">فحص الجودة (QA):</span>
          {[
            { id: "missing_size", label: "بدون مقاس / -", count: qaCounts.missing_size },
            { id: "drafts", label: "مسودات (مخفي)", count: qaCounts.drafts },
            { id: "missing_pack", label: "بدون تعبئة كرتونة", count: qaCounts.missing_pack },
            { id: "duplicate_name", label: "أسماء مكررة", count: qaCounts.duplicate_name },
          ].map((item) => {
            const active = qaFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setQaFilter((prev) => (prev === item.id ? "" : item.id))}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                  active
                    ? "bg-amber-600 text-white border-amber-600 shadow-sm"
                    : item.count > 0
                    ? "bg-white text-amber-900 border-amber-300 hover:bg-amber-100"
                    : "bg-white/60 text-gray-400 border-gray-200"
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`font-mono px-1.5 py-0.5 rounded-full text-[10px] ${
                    active ? "bg-white/25 text-white" : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
          {qaFilter && (
            <button
              type="button"
              onClick={() => setQaFilter("")}
              className="text-xs font-bold text-red-600 hover:underline mr-auto"
            >
              مسح الفلتر ×
            </button>
          )}
        </div>

        {/* شريط تصنيفات الألومنيوم السريع عند اختيار قطاع الألومنيوم */}
        {filterSector === "ألومنيوم" && (
          <div className="p-4 bg-indigo-50/70 border border-indigo-100 rounded-2xl flex flex-wrap items-center justify-between gap-3 animate-in fade-in duration-200">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black text-indigo-950 flex items-center gap-1.5 ml-1">
                <Layers size={15} className="text-indigo-600" />
                <span>تصنيفات الألومنيوم:</span>
              </span>

              <button
                type="button"
                onClick={() => setFilterMaterial("")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  !filterMaterial
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-white text-indigo-900 border border-indigo-200/80 hover:bg-white/90"
                }`}
              >
                الكل ({sectorCounts.aluminium})
              </button>

              {(
                materialGroups.find(
                  (g) =>
                    g.name === "ألومنيوم" ||
                    g.id === "al-cat-01" ||
                    String(g.name).toLowerCase().includes("ألومنيوم")
                )?.materials || []
              ).map((c) => {
                const count = products.filter(
                  (p) =>
                    p.material_id === c.id ||
                    (p.material_name || "").trim().toLowerCase() === c.name.trim().toLowerCase()
                ).length;
                const active = filterMaterial === c.id || filterMaterial === c.name;

                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setFilterMaterial(active ? "" : c.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      active
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-white text-indigo-900 border border-indigo-200/80 hover:bg-white/90"
                    }`}
                  >
                    <span>{c.name}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                        active ? "bg-white/20 text-white" : "bg-indigo-100 text-indigo-700"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowAluminiumCatsModal(true)}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Plus size={13} />
              <span>إدارة وتعديل التصنيفات</span>
            </button>
          </div>
        )}

        {/* البحث والفلترة */}
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search
              size={14}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث بالاسم أو الكود..."
              className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white
                         focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
            />
          </div>
          {!sortMode && (
            <>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="py-2.5 px-4 rounded-xl border border-gray-200 text-sm bg-white
                           focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
              >
                <option value="">كل الأنواع</option>
                {types.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>

              <select
                value={filterMaterialCat}
                onChange={(e) => {
                  setFilterMaterialCat(e.target.value);
                  setFilterMaterial("");
                }}
                className="py-2.5 px-4 rounded-xl border border-gray-200 text-sm bg-white
                           focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
              >
                <option value="">كل فئات الخامات</option>
                {materialGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>

              <select
                value={filterMaterial}
                onChange={(e) => setFilterMaterial(e.target.value)}
                className="py-2.5 px-4 rounded-xl border border-gray-200 text-sm bg-white
                           focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
              >
                <option value="">كل الخامات التفصيلية</option>
                {materialGroups
                  .filter(g => !filterMaterialCat || g.id === filterMaterialCat)
                  .flatMap((g) => g.materials || [])
                  .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>

              <select
                value={filterGroup}
                onChange={(e) => setFilterGroup(e.target.value)}
                className="py-2.5 px-4 rounded-xl border border-gray-200 text-sm bg-white
                           focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
              >
                <option value="">كل المجموعات</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>

            
            </>
          )}

          {/* أزرار التحديد الجماعي */}
          {sortMode && (
            <div className="flex items-center gap-2 mr-auto">
              {selectedIds.length > 0 && (
                <>
                  <button
                    onClick={() => setShowBulkEdit(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-brand-blue text-white text-sm font-bold rounded-xl hover:opacity-90 transition"
                  >
                    <Copy size={14} />
                    تغيير المجموعة ({selectedIds.length})
                  </button>
                  <button
                    onClick={clearSelection}
                    className="px-3 py-2 text-sm font-bold text-gray-500 hover:text-red-500 transition"
                  >
                    إلغاء التحديد
                  </button>
                </>
              )}
              <button
                onClick={toggleSelectAll}
                className="flex items-center gap-1.5 px-3 py-2 text-sm font-bold text-gray-500 hover:text-brand-blue transition"
              >
                {filtered.length > 0 &&
                filtered.every((p) => selectedIds.includes(p.id)) ? (
                  <CheckSquare size={15} />
                ) : (
                  <Square size={15} />
                )}
                تحديد الكل
              </button>
            </div>
          )}
        </div>

        {/* المجموعات المختارة للترتيب */}
        {sortMode && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="text-sm font-extrabold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Layers size={15} /> المجموعات ({selectedGroupIds.length} مختارة)
            </h3>

            {selectedGroupIds.length > 0 && (
              <div className="space-y-1.5 mb-4">
                {selectedGroupIds.map((gid, idx) => {
                  const label =
                    gid === "none"
                      ? "بدون مجموعة"
                      : groupsById.get(gid)?.name || "مجموعة محذوفة";
                  const count = allGroupBlocks.map.get(gid)?.length || 0;
                  return (
                    <div
                      key={gid}
                      className="flex items-center gap-2 bg-brand-blueLight/60 border border-brand-blue/10 rounded-xl px-3 py-2"
                    >
                      <div className="flex items-center gap-1 shrink-0">
                        <Hash size={13} className="text-brand-blue/50" />
                        <input
                          type="number"
                          min="1"
                          max={selectedGroupIds.length}
                          value={idx + 1}
                          onChange={(e) => {
                            const val = parseInt(e.target.value);
                            if (
                              !isNaN(val) &&
                              val >= 1 &&
                              val <= selectedGroupIds.length
                            ) {
                              moveSelectedGroup(gid, val);
                            }
                          }}
                          className="w-10 h-7 text-center text-xs font-bold rounded-lg border border-brand-blue/20 bg-white text-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                      </div>

                      <span className="flex-1 text-sm font-bold text-gray-700 truncate">
                        {label}
                      </span>
                      <span className="text-xs text-gray-400 shrink-0">
                        {count} منتج
                      </span>
                      <button
                        onClick={() => toggleGroupSelect(gid)}
                        className="p-1 rounded-lg hover:bg-red-50 text-red-400 transition-colors shrink-0"
                        title="إخفاء من هذه الجلسة"
                      >
                        <EyeOff size={15} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {availableGroupChips.map((g) => (
                <button
                  key={g.gid}
                  onClick={() => toggleGroupSelect(g.gid)}
                  className="px-3.5 py-2 rounded-xl text-sm font-semibold bg-gray-50 text-gray-500 border border-gray-100 hover:border-brand-blue/30 hover:text-brand-blue transition-colors"
                >
                  + {g.name} <span className="text-gray-300">({g.count})</span>
                </button>
              ))}
              {availableGroupChips.length === 0 &&
                selectedGroupIds.length === 0 && (
                  <p className="text-sm text-gray-400">
                    لا توجد مجموعات فى قاعدة البيانات.
                  </p>
                )}
            </div>
            <p className="text-xs text-gray-400 mt-3 leading-relaxed">
              اختار المجموعة اللي عايز ترتبها، واكتب رقمها الجديد. كل تغيير
              بيتحفظ فوراً. استخدم الـ Checkbox لتحديد منتجات متعددة وتغيير
              مجموعتهم دفعة واحدة.
            </p>
          </div>
        )}

        {/* المحتوى الرئيسي */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 size={32} className="animate-spin text-brand-blue" />
          </div>
        ) : sortMode ? (
          groupBlocksView.length === 0 ? (
            <div className="text-center py-16 text-gray-400 bg-white rounded-2xl border border-gray-100">
              <Layers size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">
                اختر مجموعة واحدة على الأقل من الأعلى عشان تبدأ الترتيب
              </p>
            </div>
          ) : (
            <GroupedOrderCards
              groupBlocksView={groupBlocksView}
              moveGroup={moveSelectedGroup}
              updateProductOrder={updateProductOrder}
              search={search}
              selectedIds={selectedIds}
              onToggleSelect={toggleSelect}
              onToggleSelectAllInGroup={toggleSelectAllInGroup}
            />
          )
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[750px]">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {[
                      "",
                      "الاسم",
                      "الكود",
                      "النوع",
                      "الخامة",
                      "المقاس",
                      "الحرارة",
                      "",
                    ].map((h, i) => (
                      <th
                        key={i}
                        className="px-4 py-3 text-right text-xs font-bold text-gray-500 whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map((p) => (
                    <tr
                      key={p.id}
                      className="hover:bg-gray-50 transition-colors group"
                    >
                      <td className="px-4 py-3">
                        {p.images?.[0]?.url ? (
                          <img
                            src={p.images[0].url}
                            className="w-11 h-11 object-cover rounded-xl"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src =
                                "data:image/svg+xml;utf8," +
                                encodeURIComponent(
                                  '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="#f3f4f6"/><text x="50" y="50" font-size="12" fill="#9ca3af" text-anchor="middle" dy=".3em">لا صورة</text></svg>',
                                );
                            }}
                          />
                        ) : (
                          <div className="w-11 h-11 bg-gray-100 rounded-xl flex items-center justify-center">
                            <Package size={18} className="text-gray-300" />
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-semibold text-gray-800 max-w-[200px]">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="truncate">{p.name}</span>
                          {(p.is_published === 0 || p.is_published === false) && (
                            <span className="shrink-0 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-bold">
                              مسودة
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-gray-500 text-xs">
                        {p.code || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-brand-blue text-xs font-bold">
                            {p.type_name}
                          </span>
                          {(p.model_url || p.material_category === "ألومنيوم" || p.material_name === "قطاعات ألومنيوم") && (
                            <span className="px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-black inline-flex items-center gap-0.5">
                              3D
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {p.material_name ? (
                          <>
                            <span className="font-mono font-bold">
                              {p.material_name}
                            </span>
                            <span className="text-gray-400">
                              {" "}
                              / {p.material_category}
                            </span>
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {p.size || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs font-bold ${
                            p.temp === "hot"
                              ? "text-orange-500"
                              : p.temp === "cold"
                                ? "text-sky-500"
                                : "text-emerald-600"
                          }`}
                        >
                          {p.temp === "hot"
                            ? "ساخن"
                            : p.temp === "cold"
                              ? "بارد"
                              : "ساخن وبارد"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1 opacity-100 sm:opacity-75 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(p)}
                            className={`p-2 rounded-lg transition-colors ${
                              p.is_published === 0 || p.is_published === false
                                ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                : "hover:bg-emerald-50 text-emerald-600"
                            }`}
                            title={
                              p.is_published === 0 || p.is_published === false
                                ? "نشر المنتج للزوار"
                                : "إخفاء المنتج (تحويل لمسودة)"
                            }
                            aria-label={
                              p.is_published === 0 || p.is_published === false
                                ? "نشر المنتج للزوار"
                                : "إخفاء المنتج"
                            }
                          >
                            {p.is_published === 0 || p.is_published === false ? (
                              <EyeOff size={15} />
                            ) : (
                              <CheckCircle2 size={15} />
                            )}
                          </button>
                          <button
                            onClick={() => {
                              setViewProduct(p);
                            }}
                            className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
                            title="عرض التفاصيل"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            onClick={() => openEdit(p)}
                            className="p-2 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-brand-blue transition-colors"
                            title="تعديل"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            onClick={() => setDeleteId(p.id)}
                            className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                            title="حذف"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="text-center py-16 text-gray-400">
                  <Package size={40} className="mx-auto mb-3 opacity-30" />
                  <p className="text-sm">لا توجد منتجات مطابقة</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* الـ Modals */}
      <AnimatePresence>
        {showForm && (
          <ProductFormModal
            key={editTarget?.id ?? "new"}
            editProduct={editTarget}
            types={types}
            materialGroups={materialGroups}
            groups={groups}
            allProducts={products}
            defaultSector={filterSector}
            prefillData={typeof showForm === 'object' ? showForm : null}
            onClose={() => setShowForm(false)}
            onSaved={(msg, type) => {
              notify(msg, type);
              if (type !== "error") load();
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBulkEdit && (
          <BulkEditModal
            selectedIds={selectedIds}
            products={products}
            groups={groups}
            onClose={() => setShowBulkEdit(false)}
            onSaved={notify}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {viewManualLid && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/60 flex items-center justify-center p-4"
          >
            <motion.div
              dir="rtl"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl"
            >
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle size={28} className="text-orange-500" />
              </div>
              <h3 className="font-extrabold text-xl text-gray-800 mb-2">
                تفاصيل الغطاء: {viewManualLid.name}
              </h3>
              <div className="text-sm text-gray-500 mb-6 bg-gray-50 p-4 rounded-xl border border-gray-100 max-h-32 overflow-y-auto">
                <div className="font-bold mb-1">مرتبط بالمنتجات التالية:</div>
                {viewManualLid.linked_products ? (
                  <div className="leading-relaxed">{viewManualLid.linked_products}</div>
                ) : (
                  <div className="text-gray-400 italic">لا يوجد منتجات مرتبطة حالياً</div>
                )}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setDeleteManualLidConfirm(viewManualLid);
                    setViewManualLid(null);
                  }}
                  className="flex-1 py-3 bg-red-500 text-white font-bold rounded-2xl hover:opacity-90 flex items-center justify-center gap-2"
                >
                  <Trash2 size={16} />
                  حذف
                </button>
                <button
                  onClick={() => setViewManualLid(null)}
                  className="flex-1 py-3 border-2 border-gray-200 text-gray-600 font-bold rounded-2xl hover:bg-gray-50"
                >
                  إغلاق
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/60 flex items-center justify-center p-4"
          >
            <motion.div
              dir="rtl"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl"
            >
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 size={28} className="text-red-500" />
              </div>
              <h3 className="font-extrabold text-xl text-gray-800 mb-2">
                حذف المنتج؟
              </h3>
              <p className="text-sm text-gray-500 mb-7">
                هيتحذف نهائياً مع كل صوره من Cloudinary.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleDelete}
                  className="flex-1 py-3 bg-red-500 text-white font-bold rounded-2xl hover:opacity-90"
                >
                  نعم، احذف
                </button>
                <button
                  onClick={() => setDeleteId(null)}
                  className="flex-1 py-3 border-2 border-gray-200 text-gray-600 font-bold rounded-2xl hover:bg-gray-50"
                >
                  إلغاء
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>



      <AnimatePresence>
        {deleteManualLidConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-black/60 flex items-center justify-center p-4"
          >
            <motion.div
              dir="rtl"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl"
            >
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 size={28} className="text-red-500" />
              </div>
              <h3 className="font-extrabold text-xl text-gray-800 mb-2">
                حذف الغطاء اليدوي؟
              </h3>
              <p className="text-sm text-gray-500 mb-7">
                هل أنت متأكد من الحذف النهائي للغطاء ({deleteManualLidConfirm.name})؟
              </p>
              <div className="flex gap-3">
                <button
                  onClick={async () => {
                    try {
                      await apiFetch(`/manual-lids/${deleteManualLidConfirm.id}`, { method: "DELETE" });
                      notify("تم حذف الغطاء اليدوي بنجاح", "success");
                      setDeleteManualLidConfirm(null);
                      load();
                    } catch (e) {
                      notify("خطأ أثناء الحذف: " + e.message, "error");
                    }
                  }}
                  className="flex-1 py-3 bg-red-500 text-white font-bold rounded-2xl hover:opacity-90"
                >
                  نعم، احذف
                </button>
                <button
                  onClick={() => setDeleteManualLidConfirm(null)}
                  className="flex-1 py-3 border-2 border-gray-200 text-gray-600 font-bold rounded-2xl hover:bg-gray-50"
                >
                  إلغاء
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {viewProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[130] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setViewProduct(null);
            }}
          >
            <motion.div
              dir="rtl"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-6xl max-h-[95vh] overflow-y-auto shadow-2xl relative"
            >
              <button
                onClick={() => setViewProduct(null)}
                className="absolute top-4 left-4 z-[1000] bg-white p-2.5 rounded-full shadow-md hover:bg-gray-100 text-gray-600 transition-colors hover:scale-105"
              >
                <X size={24} />
              </button>
              
              <ProductDetail popupId={viewProduct.id} isPopup={true} />
              
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      </div>
      )}
      <AnimatePresence>
        {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      </AnimatePresence>

      {/* Analytics Modal */}
      {showAnalytics && (
        <AnalyticsModal
          authKey={localStorage.getItem(ADMIN_AUTH_KEY)}
          onClose={() => setShowAnalytics(false)}
        />
      )}
      {showAISettings && (
        <AISettingsModal
          authKey={localStorage.getItem(ADMIN_AUTH_KEY)}
          onClose={() => setShowAISettings(false)}
        />
      )}
      {showAluminiumCatsModal && (
        <AluminiumCategoriesModal
          isOpen={showAluminiumCatsModal}
          onClose={() => setShowAluminiumCatsModal(false)}
          grouped={materialGroups}
          onRefresh={load}
          toast={notify}
          products={products}
        />
      )}
      {showWoodModal && (
        <WoodFinishesModal
          isOpen={showWoodModal}
          onClose={() => setShowWoodModal(false)}
        />
      )}
      
      {showBulkImageEditor && (
        <BulkImageEditor
          products={products}
          onClose={() => setShowBulkImageEditor(false)}
          onRefresh={load}
          apiFetch={apiFetch}
        />
      )}
      </div>
    </div>
  );
}

