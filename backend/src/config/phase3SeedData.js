// backend/src/database/phase3SeedData.js
// Verified real data extracted from hakim-upgrade blueprint (hakimplast.com, cleaned).
// Used idempotently by runAutoMigrations() — only inserts when tables are empty.

const SEED_BRANCHES = [
  // ── 4 Main Factories (10th of Ramadan City) ──
  {
    code: "91", type: "factory",
    name_ar: "مصنع A", name_en: "Factory A",
    city_ar: "العاشر من رمضان", city_en: "10th of Ramadan", governorate: "الشرقية",
    address_ar: "4/3 - المنطقة الصناعية A2 - العاشر من رمضان - الشرقية",
    address_en: "4/3 - Industrial Zone A2 - 10th of Ramadan",
    sectors: ["packaging"], hours: "8:00AM - 4:00PM",
    mobile: "+201144505558", landline: "055-4411033",
    lat: 30.276279, lng: 31.779623, sort_order: 1,
  },
  {
    code: "92", type: "factory",
    name_ar: "مصنع B", name_en: "Factory B",
    city_ar: "العاشر من رمضان", city_en: "10th of Ramadan", governorate: "الشرقية",
    address_ar: "3/2 - المنطقة الصناعية A2 - العاشر من رمضان - الشرقية",
    address_en: "3/2 - Industrial Zone A2 - 10th of Ramadan",
    sectors: ["pipes"], hours: "8:00AM - 4:00PM",
    mobile: "+201144505600", landline: "055-4413556",
    lat: 30.284322, lng: 31.78596, sort_order: 2,
  },
  {
    code: "93", type: "factory",
    name_ar: "مصنع M", name_en: "Factory M",
    city_ar: "العاشر من رمضان", city_en: "10th of Ramadan", governorate: "الشرقية",
    address_ar: "38/39/40 - المنطقة الصناعية الثالثة - العاشر من رمضان - الشرقية",
    address_en: "38/39/40 - 3rd Industrial Zone - 10th of Ramadan",
    sectors: ["packaging"], hours: "8:00AM - 4:00PM",
    mobile: "+201144505575", landline: "055-4332048",
    lat: 30.3029748, lng: 31.8147096, sort_order: 3,
  },
  {
    code: "94", type: "factory",
    name_ar: "مصنع D", name_en: "Factory D",
    city_ar: "العاشر من رمضان", city_en: "10th of Ramadan", governorate: "الشرقية",
    address_ar: "33/34 - المنطقة الصناعية الثالثة - العاشر من رمضان - الشرقية",
    address_en: "33/34 - 3rd Industrial Zone - 10th of Ramadan",
    sectors: ["aluminium"], hours: "8:00AM - 4:00PM",
    mobile: "+201144505646", landline: "055-4332504",
    lat: 30.30737, lng: 31.820334, sort_order: 4,
  },
  // ── 19 Verified Branches (double-zero fixed, duplicate phrases cleaned) ──
  { code: "1", type: "branch", name_ar: "فرع سموحة", name_en: "Smouha", city_ar: "الإسكندرية", city_en: "Alexandria", governorate: "الإسكندرية", address_ar: "16 - شارع الفردوس السوق التجاري الفرع الثاني - سموحة", sectors: ["packaging"], hours: "9:00AM - 9:00PM", mobile: "+201144505501", landline: "03-54254337", lat: 31.2092689, lng: 29.9513803, sort_order: 10 },
  { code: "2", type: "branch", name_ar: "فرع الجيزة", name_en: "Giza", city_ar: "الجيزة", city_en: "Giza", governorate: "الجيزة", address_ar: "برج رقم 2 - عمارات المنسترلي - ساقية مكي", sectors: ["packaging"], hours: "9:00AM - 9:00PM", mobile: "+201144505502", landline: "02-35736827", lat: null, lng: null, sort_order: 11 },
  { code: "3", type: "branch", name_ar: "فرع المنصورة", name_en: "Mansoura", city_ar: "المنصورة", city_en: "Mansoura", governorate: "الدقهلية", address_ar: "5 - رشاح جديلة - قسم المنصورة ثان", sectors: ["packaging"], hours: "9:00AM - 9:00PM", mobile: "+201144505503", landline: "050-2700452", lat: 31.041894, lng: 31.399622, sort_order: 12 },
  { code: "4", type: "branch", name_ar: "فرع المطرية", name_en: "El Matariya", city_ar: "القاهرة", city_en: "Cairo", governorate: "القاهرة", address_ar: "101 - شارع المطراوي - المطرية", sectors: ["packaging"], hours: "9:00AM - 9:00PM", mobile: "+201144505504", landline: "02-22547618", lat: null, lng: null, sort_order: 13 },
  { code: "5", type: "branch", name_ar: "فرع طنطا", name_en: "Tanta", city_ar: "طنطا", city_en: "Tanta", governorate: "الغربية", address_ar: "84 - سعد الدين - قسم أول طنطا", sectors: ["packaging"], hours: "9:00AM - 9:00PM", mobile: "+201144505505", landline: "040-3352211", lat: null, lng: null, sort_order: 14 },
  { code: "6", type: "branch", name_ar: "فرع ممتاز", name_en: "Momtaz", city_ar: "القاهرة", city_en: "Cairo", governorate: "القاهرة", address_ar: "6 - ممتاز - الموسكي", sectors: ["packaging"], hours: "9:00AM - 9:00PM", mobile: "+201144505506", landline: "02-23910887", lat: null, lng: null, sort_order: 15 },
  { code: "7", type: "branch", name_ar: "فرع مدينة نصر (المقر الرئيسي)", name_en: "Nasr City (HQ)", city_ar: "القاهرة", city_en: "Cairo", governorate: "القاهرة", address_ar: "65 - مصطفى النحاس - الحي الثامن - مدينة نصر", sectors: ["packaging"], hours: "9:00AM - 9:00PM", mobile: "+201144505507", landline: "02-22717976", lat: null, lng: null, sort_order: 16 },
  { code: "9", type: "branch", name_ar: "فرع الترجمان", name_en: "El Torgoman", city_ar: "القاهرة", city_en: "Cairo", governorate: "القاهرة", address_ar: "10 - الترجمان - الموسكي", sectors: ["packaging"], hours: "9:00AM - 9:00PM", mobile: "+201144505509", landline: "02-23910889", lat: null, lng: null, sort_order: 17 },
  { code: "10", type: "branch", name_ar: "فرع فيصل", name_en: "Faisal", city_ar: "الجيزة", city_en: "Giza", governorate: "الجيزة", address_ar: "345 - فيصل - العمرانية", sectors: ["packaging"], hours: "9:00AM - 9:00PM", mobile: "+201144505510", landline: "02-35839472", lat: 30.0035553, lng: 31.1732693, sort_order: 18 },
  { code: "11", type: "branch", name_ar: "فرع سوهاج", name_en: "Sohag", city_ar: "سوهاج", city_en: "Sohag", governorate: "سوهاج", address_ar: "9 - حي الكوثر - قسم حي الكوثر", sectors: ["packaging"], hours: "9:00AM - 9:00PM", mobile: "+201144505511", landline: "093-4819167", lat: null, lng: null, sort_order: 19 },
  { code: "12", type: "branch", name_ar: "فرع كفر الشيخ", name_en: "Kafr El Sheikh", city_ar: "كفر الشيخ", city_en: "Kafr El Sheikh", governorate: "كفر الشيخ", address_ar: "عمارة الجوهرة - عمارات نقابة المهندسين", sectors: ["packaging"], hours: "9:00AM - 9:00PM", mobile: "+201144505512", landline: "047-3236085", lat: null, lng: null, sort_order: 20 },
  { code: "13", type: "branch", name_ar: "فرع شبرا", name_en: "Shubra", city_ar: "القاهرة", city_en: "Cairo", governorate: "القاهرة", address_ar: "40 - شبرا - روض الفرج", sectors: ["packaging"], hours: "9:00AM - 9:00PM", mobile: "+201144505513", landline: "02-24592736", lat: null, lng: null, sort_order: 21 },
  { code: "14", type: "branch", name_ar: "فرع الإسماعيلية", name_en: "Ismailia", city_ar: "الإسماعيلية", city_en: "Ismailia", governorate: "الإسماعيلية", address_ar: "محلات المخبز الآلي - الشيخ زايد - ثالث", sectors: ["packaging"], hours: "9:00AM - 9:00PM", mobile: "+201144505514", landline: "064-3201267", lat: 30.60564, lng: 32.297755, sort_order: 22 },
  { code: "15", type: "branch", name_ar: "فرع دمياط", name_en: "Damietta", city_ar: "دمياط", city_en: "Damietta", governorate: "دمياط", address_ar: "برج الشرق للتأمين - كورنيش النيل", sectors: ["packaging"], hours: "9:00AM - 9:00PM", mobile: "+201144505515", landline: "057-2359881", lat: null, lng: null, sort_order: 23 },
  { code: "16", type: "branch", name_ar: "فرع العباسية", name_en: "El Abbasiya", city_ar: "القاهرة", city_en: "Cairo", governorate: "القاهرة", address_ar: "1 - المستشفى اليوناني - الوايلي", sectors: ["packaging"], hours: "9:00AM - 9:00PM", mobile: "+201144505516", landline: null, lat: null, lng: null, sort_order: 24 },
  { code: "17", type: "branch", name_ar: "فرع المندرة", name_en: "El Mandara", city_ar: "الإسكندرية", city_en: "Alexandria", governorate: "الإسكندرية", address_ar: "348 - الزعيم جمال عبدالناصر - المندرة البحرية", sectors: ["packaging"], hours: "9:00AM - 9:00PM", mobile: "+201144505517", landline: "03-5559683", lat: 31.278235, lng: 30.010067, sort_order: 25 },
  { code: "18", type: "branch", name_ar: "فرع جسر السويس", name_en: "Gesr El Suez", city_ar: "القاهرة", city_en: "Cairo", governorate: "القاهرة", address_ar: "1 هـ - جسر السويس", sectors: ["packaging"], hours: "9:00AM - 9:00PM", mobile: null, landline: null, lat: null, lng: null, sort_order: 26 },
  { code: "20", type: "branch", name_ar: "فرع الزقازيق", name_en: "Zagazig", city_ar: "الزقازيق", city_en: "Zagazig", governorate: "الشرقية", address_ar: "13 - عمارات بنك الإسكان والتعمير - إسكان الحرية", sectors: ["packaging"], hours: "9:00AM - 9:00PM", mobile: "+201144505520", landline: "055-2384869", lat: 30.587647, lng: 31.50225, sort_order: 27 },
  { code: "32", type: "branch", name_ar: "فرع السبتية", name_en: "El Sabtiya", city_ar: "القاهرة", city_en: "Cairo", governorate: "القاهرة", address_ar: "52 - السبتية - بولاق", sectors: ["packaging", "pipes", "aluminium"], hours: "9:00AM - 9:00PM", mobile: "+201144505530", landline: "02-25752660", lat: null, lng: null, sort_order: 28 },
];

const SEED_CERTIFICATES = [
  {
    code: "FSSC 22000", title_ar: "شهادة FSSC 22000", title_en: "FSSC 22000 Certificate",
    category: "food_safety", issuer: "Accredited Certification Body",
    description_ar: "نظام سلامة الغذاء العالمي المعتمد لخطوط تصنيع عبوات وأغطية التغليف الغذائي.",
    pdf_url: "https://hakimplast.com/catalogues/fssc-22000-certificate.pdf",
    thumbnail_url: null, issued_at: "2024-12-15", expires_at: "2027-12-14", sort_order: 1,
  },
  {
    code: "ISO 22000", title_ar: "شهادة ISO 22000", title_en: "ISO 22000 Certificate",
    category: "food_safety", issuer: "Accredited Certification Body",
    description_ar: "نظام إدارة سلامة الغذاء لجميع مراحل التصنيع والتعبئة والتخزين.",
    pdf_url: "https://hakimplast.com/catalogues/iso-22000-certificate.pdf",
    thumbnail_url: null, issued_at: "2024-01-01", expires_at: "2027-01-01", sort_order: 2,
  },
  {
    code: "ISO 9001", title_ar: "شهادة ISO 9001", title_en: "ISO 9001 Certificate",
    category: "iso", issuer: "Accredited Certification Body",
    description_ar: "نظام إدارة الجودة العالمي لضبط كافة مراحل الإنتاج والتوريد.",
    pdf_url: "https://hakimplast.com/catalogues/iso-9001-certificate.pdf",
    thumbnail_url: null, issued_at: "2024-01-01", expires_at: "2027-01-01", sort_order: 3,
  },
  {
    code: "NFSA", title_ar: "اعتماد NFSA", title_en: "NFSA Approval",
    category: "env_gov", issuer: "الهيئة القومية لسلامة الغذاء - مصر",
    description_ar: "اعتماد الهيئة القومية لسلامة الغذاء لتصنيع وتوريد عبوات التغليف الغذائي.",
    pdf_url: "https://hakimplast.com/catalogues/nfsa-certificate.pdf",
    thumbnail_url: null, issued_at: "2024-12-15", expires_at: "2027-12-14", sort_order: 4,
  },
];

const SEED_CATALOGUES = [
  {
    title_ar: "كتالوج منتجات التغليف الغذائي PDF",
    title_en: "Food Packaging Catalogue PDF",
    sector: "packaging",
    description_ar: "كتالوج عبوات وأكواب وأطباق وأغطية التغليف الغذائي من خامات PP وPET وPS والفوم والورق.",
    pdf_url: "https://hakimplast.com/catalogues/food-packaging-catalogue.pdf",
    cover_url: null, sort_order: 1,
  },
  {
    title_ar: "البروفايل التعريفي الشامل لمجموعة حكيم 2026",
    title_en: "Hakim Group Corporate Profile 2026",
    sector: "corporate",
    description_ar: "نبذة شاملة عن تاريخ المجموعة ومصانعها وشهاداتها وطاقاتها الإنتاجية منذ 1975.",
    pdf_url: "/catalogs/hakim-group-corporate-profile.pdf",
    cover_url: null, sort_order: 2,
  },
  {
    title_ar: "كتالوج قطاعات وبروفيلات الألومنيوم الهندسية",
    title_en: "Aluminium Profiles Catalogue",
    sector: "aluminium",
    description_ar: "دليل قطاعات الألومنيوم المعمارية والصناعية وأنظمة التشطيب والأبعاد.",
    pdf_url: "/catalogs/hakim-aluminium-profiles-catalog.pdf",
    cover_url: null, sort_order: 3,
  },
  {
    title_ar: "كتالوج مواسير PVC & HDPE والبنية التحتية",
    title_en: "Pipes & Infrastructure Catalogue",
    sector: "pipes",
    description_ar: "مواصفات مواسير وقطع شبكات المياه والصرف والري الزراعي.",
    pdf_url: "/catalogs/hakim-pipes-infrastructure-catalog.pdf",
    cover_url: null, sort_order: 4,
  },
];

const SEED_CLIENTS = [
  "Cook Door", "Bazooka", "Tseppas", "Metro Market", "HyperOne",
  "EgyptAir", "Froneri", "Nestlé", "Baskin-Robbins", "Pizza Hut",
  "KFC", "Americana", "Tom & Basal", "Sayed Hanafy", "M'oishî",
  "El Malky", "Madina El Monawara", "Healthy Milk", "Dina Farms", "Prego",
].map((name, i) => ({ name, sector: "packaging", sort_order: i + 1 }));

const SEED_NEWS = [
  {
    slug: "minister-of-industry-visit-2024",
    category: "إنجاز",
    title_ar: "زيارة وزير الصناعة لمصانع مجموعة حكيم",
    title_en: "Minister of Industry Visits Hakim Group Factories",
    excerpt_ar: "استضافة وزير الصناعة لاستعراض حجم الإنتاج ومعايير الجودة والتصنيع المحلي.",
    body_ar: "استضافت مصانع مجموعة حكيم الصناعية بمدينة العاشر من رمضان السيد وزير الصناعة في جولة تفقدية لاستعراض أحدث خطوط الإنتاج، حجم الاستثمارات، معايير الجودة العالمية، ودور المجموعة في دعم التصنيع المحلي والتصدير لأكثر من 25 سوقاً.",
    body_en: "Hakim Group factories in 10th of Ramadan City hosted the Minister of Industry to showcase production scale, quality standards, and local manufacturing capacity.",
    published_at: "2024-11-26",
  },
  {
    slug: "nfsa-fssc-22000-certifications-2024",
    category: "شهادات",
    title_ar: "الحصول على شهادتي NFSA وFSSC 22000",
    title_en: "Achieving NFSA & FSSC 22000 Certifications",
    excerpt_ar: "تعزيز الالتزام بسلامة الغذاء والامتثال الدولي في جميع خطوط التغليف الغذائي.",
    body_ar: "أعلنت مجموعة حكيم الصناعية نجاحها في الحصول على اعتماد الهيئة القومية لسلامة الغذاء (NFSA) وشهادة FSSC 22000 العالمية، تأكيداً لالتزامها التام بتطبيق أعلى معايير سلامة الغذاء والامتثال الدولي في كافة خطوط إنتاج العبوات.",
    body_en: "Hakim Group proudly achieved NFSA approval and FSSC 22000 global food safety certification across all food packaging lines.",
    published_at: "2024-12-15",
  },
  {
    slug: "pack-expo-chicago-2026",
    category: "معارض",
    title_ar: "المشاركة في معرض PACK EXPO Chicago 2026",
    title_en: "Participation in PACK EXPO Chicago 2026",
    excerpt_ar: "استعراض أحدث حلول التغليف الغذائي والقدرات التصنيعية أمام السوق العالمي بشيكاغو.",
    body_ar: "تشارك مجموعة حكيم الصناعية في فعاليات معرض PACK EXPO Chicago 2026 لاستعراض أحدث حلول التعبئة والتغليف الغذائي الصديقة للاستدامة وقدراتها التصنيعية المتقدمة أمام كبرى الشركات العالمية والمستوردين.",
    body_en: "Hakim Group participates in PACK EXPO Chicago 2026 showcasing next-generation food packaging solutions and manufacturing capabilities.",
    published_at: "2025-10-18",
  },
];

const SEED_POLICIES = [
  {
    policy_key: "privacy",
    title_ar: "سياسة الخصوصية",
    title_en: "Privacy Policy",
    body_ar: "تلتزم مجموعة حكيم الصناعية بحماية خصوصية بيانات عملائنا وزوار موقعنا. تُستخدم بيانات التواصل وطلبات التسعير فقط للرد على استفساراتكم وتقديم عروض الأسعار، ولا تتم مشاركتها مع أي طرف ثالث خارج نطاق الخدمة.",
    body_en: "Hakim Group is committed to protecting customer and visitor privacy. Contact details and quote requests are used solely to respond to your inquiries.",
  },
  {
    policy_key: "terms",
    title_ar: "الشروط والأحكام",
    title_en: "Terms & Conditions",
    body_ar: "تخضع جميع طلبات التوريد والتصنيع المخصص للكميات والأسعار المتفق عليها في عرض السعر الرسمي الصادر عن إدارة المبيعات. قد تختلف الألوان الظاهرة على الشاشة اختلافاً طفيفاً عن العينات الفعلية.",
    body_en: "All supply and custom manufacturing orders are governed by the quantities, lead times, and pricing specified in the official quotation.",
  },
  {
    policy_key: "refund",
    title_ar: "سياسة الاستبدال والاسترجاع",
    title_en: "Refund & Return Policy",
    body_ar: "يحق للعميل فحص الطلبية عند الاستلام وإبلاغ إدارة خدمة العملاء عن أي عيوب تصنيع أو عدم مطابقة خلال 7 أيام عمل. المنتجات المصنعة بمواصفات أو طباعة خاصة تخضع لاتفاقية التوريد الموقّعة.",
    body_en: "Customers may inspect deliveries upon receipt and report any manufacturing defects within 7 business days.",
  },
  {
    policy_key: "cookies",
    title_ar: "سياسة ملفات الارتباط (Cookies)",
    title_en: "Cookies Policy",
    body_ar: "يستخدم الموقع ذاكرة المتصفح المحلية لحفظ سلة طلب التسعير وتفضيلات الفلاتر لتحسين سرعة وتجربة التصفح دون جمع بيانات شخصية حساسة.",
    body_en: "This site uses local browser storage to keep your quote cart and filter preferences for a faster browsing experience.",
  },
];

const SEED_MANUFACTURING = {
  sectors: [
    { name_ar: "التغليف الغذائي (Food Packaging)", materials: "PP, PS, PET (خامات غذائية معتمدة) + الفوم والورق/الكرافت", applications: "أكواب، أغطية، أطباق، علب، جالونات، أشكال وطباعة مخصصة، إنتاج كميات ضخمة." },
    { name_ar: "المواسير البلاستيكية (Pipes & Fittings)", materials: "PVC, HDPE (لتطبيقات الضغط والصرف)", applications: "مياه شرب، صرف صحي، ري زراعي، تجهيزات صناعية بجميع الأقطار القياسية." },
    { name_ar: "قطاعات الألومنيوم (Aluminum Profiles)", materials: "سبائك معمارية وصناعية (Industrial/Architectural)", applications: "نوافذ، أبواب، واجهات Curtain Walls، مطابخ، تشطيب أنودايز وبودر كوتنج، قص بالمقاس." },
  ],
  processes: [
    { key: "thermoforming", title_ar: "التشكيل الحراري (Thermoforming)", desc_ar: "تشكيل ألواح PET/PP/PS بدقة عالية لعبوات الغذاء." },
    { key: "extrusion", title_ar: "البثق والسحب (Extrusion)", desc_ar: "خطوط سحب المواسير ومكابس بثق قطاعات الألومنيوم." },
    { key: "printing", title_ar: "الطباعة والتشطيب (Printing & Finishing)", desc_ar: "طباعة مخصصة للعبوات + دهان بودر كوتنج/أنودايز." },
    { key: "packaging", title_ar: "التعبئة والتوزيع (Packaging & Distribution)", desc_ar: "تغليف كرتوني آمن وشبكة توزيع تغطي 31 فرعاً." },
  ],
  qc_steps: [
    { num: 1, title_ar: "فحص الخامات الواردة", desc_ar: "اختبار المواد الخام والتحقق منها قبل دخولها لخط الإنتاج (Incoming Material Checks)." },
    { num: 2, title_ar: "الفحص أثناء التشغيل", desc_ar: "مراقبة مستمرة لمعايير الجودة في كل مرحلة تصنيع (In-Process Inspection)." },
    { num: 3, title_ar: "فحص الأبعاد والمقاسات", desc_ar: "قياسات دقيقة للتأكد من مطابقة المواصفات الهندسية (Dimensional Checks)." },
    { num: 4, title_ar: "الفحص البصري والتشطيب", desc_ar: "التحقق من جودة السطح والطباعة والشكل النهائي (Visual & Finish)." },
    { num: 5, title_ar: "فحص التعبئة والتغليف", desc_ar: "مراجعة حماية الكراتين وسلامة الملصقات قبل الشحن (Packaging Inspection)." },
    { num: 6, title_ar: "التتبع برقم التشغيلة", desc_ar: "تعريف كامل للباتش وسجلات تتبع الجودة (Batch Identification)." },
  ],
  custom_steps: [
    { num: 1, title_ar: "إرسال المتطلبات", desc_ar: "المواصفات، الأبعاد، السمك، الكمية، والجدول الزمني." },
    { num: 2, title_ar: "التصميم والمراجعة", desc_ar: "مطابقة الخامة، الطباعة، وعينة هندسية 3D عند اللزوم." },
    { num: 3, title_ar: "التصنيع والتوريد", desc_ar: "إنتاج بكميات تجارية مع حساب مدير مبيعات مخصص (Account Manager)." },
  ],
  timeline: [
    { year: "1975", desc_ar: "التأسيس في مصر: بدء تصنيع بلاستيك البوليستيرين (PS) لخدمة السوق المحلي تحت اسم حكيم مصر باكو." },
    { year: "1985", desc_ar: "توسعة خطوط الإنتاج وتطوير القدرات الصناعية." },
    { year: "1995", desc_ar: "دخول قطاعات صناعية جديدة لتغطية احتياجات السوق." },
    { year: "2000", desc_ar: "توسع شبكة الفروع وبدء التصدير للأسواق الإقليمية." },
    { year: "2010", desc_ar: "تحديث المصانع ورفع الطاقة الإنتاجية بمدينة العاشر من رمضان." },
    { year: "2020", desc_ar: "الاعتمادات الدولية والتوسع الحديث في الألومنيوم والتغليف." },
  ],
  founders_message: {
    ar: "الجودة ليست مجرد قسم داخل المصنع — إنها الأساس الذي نبني عليه كل منتج. نصنّع بهدف، نُسلّم بانضباط، وننمو بثقة عملائنا.",
    en: "Quality is not a department — it is the foundation of everything we produce. We manufacture with purpose, deliver with discipline, and grow through trust.",
    signature: "أحمد ومحمد حكيم (Ahmed & Mohamed Hakim) — المؤسسان والمديران التنفيذيان",
  },
};

module.exports = {
  SEED_BRANCHES,
  SEED_CERTIFICATES,
  SEED_CATALOGUES,
  SEED_CLIENTS,
  SEED_NEWS,
  SEED_POLICIES,
  SEED_MANUFACTURING,
};
