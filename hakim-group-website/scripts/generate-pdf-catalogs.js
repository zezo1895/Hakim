// scripts/generate-pdf-catalogs.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATALOGS_DIR = path.resolve(__dirname, "../public/catalogs");

if (!fs.existsSync(CATALOGS_DIR)) {
  fs.mkdirSync(CATALOGS_DIR, { recursive: true });
}

// Helper to escape PDF strings
function esc(str) {
  return str.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

// Generate a valid minimal PDF 1.4 document
function createMinimalPdf({ title, subtitle, sector, pages, version, items = [] }) {
  const contentStream = `
BT
/F1 22 Tf
50 740 Td
(${esc("HAKIM GROUP - INDUSTRIAL EXCELLENCE SINCE 1975")}) Tj
0 -26 Td
/F2 16 Tf
(${esc(title)}) Tj
0 -20 Td
/F1 11 Tf
(${esc(subtitle)}) Tj
0 -30 Td
/F2 13 Tf
(${esc("Technical Catalog Information:")}) Tj
0 -20 Td
/F1 10 Tf
(${esc("Sector: " + sector)}) Tj
0 -15 Td
(${esc("Catalog Version: " + version)}) Tj
0 -15 Td
(${esc("Standard: ISO 9001:2015 / ISO 22000 / EN 12056")}) Tj
0 -15 Td
(${esc("Total Catalog Sections: " + pages + " Pages Overview")}) Tj
0 -30 Td
/F2 13 Tf
(${esc("Table of Contents / Highlights:")}) Tj
${items.map((item, idx) => `0 -18 Td\n/F1 10 Tf\n(${esc(`${idx + 1}. ${item}`)}) Tj`).join("\n")}
0 -40 Td
/F2 12 Tf
(${esc("Contact & Distribution:")}) Tj
0 -18 Td
/F1 10 Tf
(${esc("Main Complex: 10th of Ramadan City, Industrial Zone B3/B4, Egypt")}) Tj
0 -15 Td
(${esc("Sales & Inquiry Hotline: +20 114 450 5575 / info@hakimgroup.com")}) Tj
0 -15 Td
(${esc("Official Portal: https://hakim-chi.vercel.app")}) Tj
ET
`;

  const objects = [];
  
  // 1: Catalog Dict
  objects.push(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`);
  // 2: Pages Dict
  objects.push(`2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n`);
  // 3: Page Dict
  objects.push(`3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n`);
  // 4: Stream Content
  const streamLength = Buffer.byteLength(contentStream, "utf-8");
  objects.push(`4 0 obj\n<< /Length ${streamLength} >>\nstream\n${contentStream}\nendstream\nendobj\n`);
  // 5: Font Helvetica
  objects.push(`5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`);
  // 6: Font Helvetica-Bold
  objects.push(`6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n`);

  let header = `%PDF-1.4\n%\xE2\xE3\xCF\xD3\n`;
  let body = "";
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;

  let currentOffset = Buffer.byteLength(header, "utf-8");
  for (const obj of objects) {
    const padded = String(currentOffset).padStart(10, "0");
    xref += `${padded} 00000 n \n`;
    body += obj;
    currentOffset += Buffer.byteLength(obj, "utf-8");
  }

  const startxref = Buffer.byteLength(header, "utf-8") + Buffer.byteLength(body, "utf-8");
  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${startxref}\n%%EOF\n`;

  return header + body + xref + trailer;
}

const catalogs = [
  {
    fileName: "hakim-group-corporate-profile.pdf",
    title: "Hakim Group - Corporate Profile 2026",
    subtitle: "50 Years of Industrial Leadership, Manufacturing Excellence & Global Standards",
    sector: "Hakim Group Corporate & Industrial Heritage",
    pages: "28",
    version: "2026 Edition 1.4",
    items: [
      "Founding History Since 1975 & Executive Leadership Vision",
      "Integrated Production Capacities: Plastics, Aluminium, and Infrastructure Pipes",
      "Quality Certifications: ISO 9001:2015, ISO 22000 Food Safety, CE Compliance",
      "Major National & Regional Infrastructure Projects Track Record",
      "Sustainable Manufacturing Initiatives, Recycling, & Future Expansion Plans",
      "Global Export Markets & Supply Chain Network Across MENA & Africa"
    ]
  },
  {
    fileName: "hakim-aluminium-profiles-catalog.pdf",
    title: "Architectural & Industrial Aluminium Profiles Catalog",
    subtitle: "High-Precision 3D Extrusion Systems, Thermal-Break & RAL Finishes",
    sector: "Aluminium Profiles & Architectural Systems",
    pages: "42",
    version: "2026 Architectural Edition",
    items: [
      "Hinged & Sliding Architectural Window & Door Series (Jumbo, PS, Rock)",
      "Curtain Wall Structural Glazing Systems & Façade Solutions",
      "Modern Kitchen & Interior Profiles With Ergonomic Grip Channels",
      "International Standard Architectural RAL Powder Coating Colors & Finishes",
      "Section Geometries, Inertia Moments (Ix, Iy), and Weight per Meter Specifications",
      "Interactive 3D Dimensional Inspection & Custom Die Extrusion Guidelines"
    ]
  },
  {
    fileName: "hakim-packaging-plastics-catalog.pdf",
    title: "Plastics & Packaging Solutions Catalog",
    subtitle: "Premium Food-Grade & Industrial Packaging (PP, PET, HDPE, Foam, Carton)",
    sector: "Food Packaging & Industrial Plastics",
    pages: "64",
    version: "2026 Packaging Edition",
    items: [
      "Food-Grade Polypropylene (PP) Microwave-Safe Containers & Compartment Lunch Boxes",
      "Crystal Clear PET Beverage Cups, Sauce Cups & Tamper-Evident Closures",
      "High-Density Polyethylene (HDPE) Bottles & Industrial Chemical Drums",
      "Airtight Spill-Proof Universal Lids & Heat-Sealing Film Compatibility",
      "Custom Brand Printing, In-Mold Labeling (IML) & Embossing Capabilities",
      "Temperature Performance Ratings: Hot (-20C to +120C), Cold & Deep Freeze Applications"
    ]
  },
  {
    fileName: "hakim-pipes-infrastructure-catalog.pdf",
    title: "Pipes & Infrastructure Networks Technical Catalog",
    subtitle: "PVC-U & HDPE Piping Systems for Potable Water, Sewage & Agricultural Irrigation",
    sector: "Infrastructure Networks & Piping Systems",
    pages: "36",
    version: "2026 Infrastructure Edition",
    items: [
      "Unplasticized Polyvinyl Chloride (PVC-U) Pressure Pipes (PN6, PN10, PN16)",
      "Gravity Sewer & Drainage Piping Systems According to EN 1401 Standards",
      "High-Density Polyethylene (HDPE 100) Pipes for Municipal Water Supply & Gas Lines",
      "Agricultural Drip & Sprinkler Irrigation Pipes with UV Stabilization",
      "Comprehensive Injection-Molded Fittings: Bends, Tees, Reducers & Flanges",
      "Hydrostatic Pressure Testing, Material Density & Chemical Resistance Tables"
    ]
  }
];

console.log("Generating consolidated PDF catalogs for Hakim Group...");

for (const c of catalogs) {
  const pdfData = createMinimalPdf(c);
  const targetPath = path.join(CATALOGS_DIR, c.fileName);
  fs.writeFileSync(targetPath, pdfData, "utf-8");
  console.log(`Generated: ${c.fileName} (${pdfData.length} bytes)`);
}

console.log("All catalogs generated successfully in public/catalogs/");
