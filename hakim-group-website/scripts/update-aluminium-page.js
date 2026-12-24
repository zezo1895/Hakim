// scripts/update-aluminium-page.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const filePath = path.resolve(__dirname, "../src/pages/AluminiumCatalog.jsx");

let content = fs.readFileSync(filePath, "utf-8");

// 1. Add import
if (!content.includes('CatalogDownloads')) {
  content = content.replace(
    'import Loader from "../components/Loader";',
    'import Loader from "../components/Loader";\nimport CatalogDownloads from "../components/CatalogDownloads";'
  );
}

if (!content.includes('ArrowDownToLine') && !content.includes('Download')) {
  content = content.replace(
    'CheckCircle2,',
    'CheckCircle2, Download,'
  );
}

// 2. Add download button to hero
const targetHeroStatsEnd = 'دعم ملفات CAD بصيغة GLB\n            </span>\n          </div>';
const targetHeroStatsEndCrlf = 'دعم ملفات CAD بصيغة GLB\r\n            </span>\r\n          </div>';
const replacementHeroBtn = `دعم ملفات CAD بصيغة GLB
            </span>
          </div>

          <div className="mt-5 flex items-center justify-center gap-3">
            <a
              href="/catalogs/hakim-aluminium-profiles-catalog.pdf"
              download="Hakim-Aluminium-Profiles-Catalog-2026.pdf"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-brand-blue hover:bg-brand-blueDark text-white text-xs sm:text-sm font-bold shadow-sm transition-all"
            >
              <Download size={16} />
              <span>تحميل كتالوج قطاعات الألومنيوم الهندسية (PDF)</span>
            </a>
          </div>`;

if (content.includes(targetHeroStatsEnd)) {
  content = content.replace(targetHeroStatsEnd, replacementHeroBtn);
} else if (content.includes(targetHeroStatsEndCrlf)) {
  content = content.replace(targetHeroStatsEndCrlf, replacementHeroBtn);
}

// 3. Add CatalogDownloads at the bottom
const targetEnd = `      </section>\n    </div>\n  );`;
const targetEndCrlf = `      </section>\r\n    </div>\r\n  );`;
const replacementEnd = `      </section>

      {/* قسم تحميل الكتالوجات المجمعة */}
      <CatalogDownloads defaultCategory="aluminium" className="border-t border-slate-200/80" />
    </div>
  );`;

if (content.includes(targetEnd)) {
  content = content.replace(targetEnd, replacementEnd);
} else if (content.includes(targetEndCrlf)) {
  content = content.replace(targetEndCrlf, replacementEnd);
}

fs.writeFileSync(filePath, content, "utf-8");
console.log("Updated AluminiumCatalog.jsx successfully!");
