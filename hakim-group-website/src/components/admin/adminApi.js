// src/components/admin/adminApi.js
// Shared authenticated fetch helper for all Phase 3 Admin modules.
import { API_URL } from "../../config/api";

export const ADMIN_TOKEN_KEY = "hakim_admin_token";
export const ADMIN_USER_KEY = "hakim_admin_user";

export function getAdminUser() {
  try {
    const raw = localStorage.getItem(ADMIN_USER_KEY);
    return raw ? JSON.parse(raw) : { username: "admin", full_name: "المدير العام", role: "super_admin" };
  } catch {
    return { username: "admin", full_name: "المدير العام", role: "super_admin" };
  }
}

export async function adminRequest(path, opts = {}, onAuthExpired = null) {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  const res = await fetch(`${API_URL}${path}`, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      ...(opts.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (res.status === 401 || res.status === 403) {
    const body = await res.clone().json().catch(() => ({}));
    // Only clear session when token itself is invalid/missing (not on role restriction)
    if (res.status === 401 || /missing|invalid token/i.test(body.error || "")) {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      localStorage.removeItem(ADMIN_USER_KEY);
      if (typeof onAuthExpired === "function") onAuthExpired();
    }
  }

  return res;
}

export function formatRoleLabel(role) {
  if (role === "super_admin" || role === "admin") return "مدير عام";
  if (role === "editor") return "محرر محتوى";
  if (role === "sales") return "فريق المبيعات";
  return role || "مدير";
}

export function exportRowsToCsv(filename, headers, rows) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [
    headers.map((h) => esc(h.label)).join(","),
    ...rows.map((r) => headers.map((h) => esc(r[h.key])).join(",")),
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
