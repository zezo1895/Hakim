// scripts/update-nav-footer.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const componentsDir = path.resolve(__dirname, "../src/components");

// 1. Update Footer.jsx
{
  const filePath = path.join(componentsDir, "Footer.jsx");
  let content = fs.readFileSync(filePath, "utf-8");

  const targetQuickLinks = `const quickLinks = [
  { label: "الصفحة الرئيسية", to: "/" },
  { label: "عن المجموعة",      to: "/about" },
  { label: "كتالوج المنتجات",  to: "/products" },
  { label: "الجودة والسلامة", to: "/quality" },
  { label: "شهادات الاعتماد", to: "/certificates" },
  { label: "تواصل معنا",      to: "/contact" },
];`;

  const replacementQuickLinks = `const quickLinks = [
  { label: "الصفحة الرئيسية", to: "/" },
  { label: "عن المجموعة",      to: "/about" },
  { label: "كتالوج المنتجات",  to: "/products" },
  { label: "تحميل الكتالوجات (PDF)", to: "/products#catalogs" },
  { label: "الجودة والسلامة", to: "/quality" },
  { label: "شهادات الاعتماد", to: "/certificates" },
  { label: "خريطة الفروع والمصانع", to: "/contact" },
  { label: "تواصل معنا",      to: "/contact" },
];`;

  content = content.replace(/\r\n/g, "\n");
  const cleanTarget = targetQuickLinks.replace(/\r\n/g, "\n");
  if (content.includes(cleanTarget)) {
    content = content.replace(cleanTarget, replacementQuickLinks);
    fs.writeFileSync(filePath, content, "utf-8");
    console.log("Updated Footer.jsx with quickLinks!");
  } else {
    console.warn("Could not match target in Footer.jsx");
  }
}

// 2. Update Navbar.jsx
{
  const filePath = path.join(componentsDir, "Navbar.jsx");
  let content = fs.readFileSync(filePath, "utf-8");

  if (!content.includes('ArrowDownToLine')) {
    content = content.replace('Sparkles', 'Sparkles, ArrowDownToLine, MapPin');
  }

  // Inside desktop dropdown
  const targetDropdownEnd = `                              </div>
                            </div>
                          </motion.div>`;

  const replacementDropdownEnd = `                              </div>
                              <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                                <Link
                                  to="/products#catalogs"
                                  className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-blue hover:underline"
                                >
                                  <ArrowDownToLine size={14} />
                                  <span>تحميل الكتالوجات الفنية المجمعة (PDF)</span>
                                </Link>
                                <span className="text-[10px] font-semibold text-slate-400 bg-white px-2 py-0.5 rounded border border-slate-200">إصدار 2026</span>
                              </div>
                            </div>
                          </motion.div>`;

  content = content.replace(/\r\n/g, "\n");
  const cleanDropdownTarget = targetDropdownEnd.replace(/\r\n/g, "\n");
  if (content.includes(cleanDropdownTarget)) {
    content = content.replace(cleanDropdownTarget, replacementDropdownEnd);
    fs.writeFileSync(filePath, content, "utf-8");
    console.log("Updated Navbar.jsx with catalog banner in dropdown!");
  } else {
    console.warn("Could not match dropdown target in Navbar.jsx");
  }
}
