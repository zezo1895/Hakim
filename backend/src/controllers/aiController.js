const { GoogleGenerativeAI } = require('@google/generative-ai');
const db = require('../config/db');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// Initialize Gemini API lazily/safely so missing key never crashes server
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-flash-lite-latest';
const GEMINI_FALLBACK_MODELS = [
  GEMINI_MODEL,
  'gemini-flash-lite-latest',
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash',
].filter((m, idx, arr) => m && arr.indexOf(m) === idx);
const AI_TIMEOUT_MS = 12000;
const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

function withTimeout(promise, ms = AI_TIMEOUT_MS) {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error('AI request timed out');
      err.code = 'AI_TIMEOUT';
      reject(err);
    }, ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
}

// Helper for timing-safe string comparison
const safeCompare = (a, b) => {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

// Check if incoming request has valid admin credentials
const checkIsAdmin = (req) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    const jwtSecret = process.env.JWT_SECRET || process.env.ADMIN_SECRET;

    if (token && jwtSecret) {
      try {
        jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
        return true;
      } catch {
        // invalid token, fall through to header secret
      }
    }

    const secret = req.headers['x-admin-secret'];
    if (secret && process.env.ADMIN_SECRET && safeCompare(secret, process.env.ADMIN_SECRET)) {
      return true;
    }
  } catch (err) {
    console.error("Error checking admin auth in AI controller:", err.message);
  }
  return false;
};

// ── In-Memory Caches for AI context ───────────────────────
let cachedProductsContext = null;
let lastProductsCacheTime = 0;
let cachedInstructions = null;
let lastInstructionsCacheTime = 0;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

async function getCachedProductsContext() {
  const now = Date.now();
  if (cachedProductsContext && (now - lastProductsCacheTime) < CACHE_TTL_MS) {
    return cachedProductsContext;
  }

  try {
    const [rows] = await db.query(`
      SELECT p.name, p.code, p.size, p.temp,
             pt.name AS type_name,
             m.name  AS material_name,
             mc.name AS material_category
      FROM products p
      LEFT JOIN product_types       pt ON pt.id = p.type_id
      LEFT JOIN materials           m  ON m.id  = p.material_id
      LEFT JOIN material_categories mc ON mc.id = m.category_id
      WHERE COALESCE(p.is_published, 1) = 1
      ORDER BY p.sort_order ASC
      LIMIT 500
    `).catch(async () => {
      // Fallback before is_published migration
      return db.query(`
        SELECT p.name, p.code, p.size, p.temp,
               pt.name AS type_name,
               m.name  AS material_name,
               mc.name AS material_category
        FROM products p
        LEFT JOIN product_types       pt ON pt.id = p.type_id
        LEFT JOIN materials           m  ON m.id  = p.material_id
        LEFT JOIN material_categories mc ON mc.id = m.category_id
        ORDER BY p.sort_order ASC
        LIMIT 500
      `);
    });

    const parts = [];
    if (rows && rows.length > 0) {
      parts.push("المنتجات:\n" + rows.map(p =>
        `- ${p.name || ''} | كود: ${p.code || '—'} | نوع: ${p.type_name || '—'} | خامة: ${p.material_name || '—'} (${p.material_category || '—'}) | مقاس: ${p.size || '—'} | حرارة: ${p.temp || '—'}`
      ).join('\n'));
    } else {
      parts.push("لا توجد منتجات متاحة حالياً في قاعدة البيانات.");
    }

    // RAG enrichment (T-32): include real published branches & certificates
    try {
      const [branches] = await db.query("SELECT type, name_ar, city_ar, governorate, address_ar, mobile, hours FROM branches WHERE is_published = 1 ORDER BY sort_order ASC LIMIT 60");
      if (branches && branches.length > 0) {
        parts.push("\nالفروع والمصانع:\n" + branches.map(b =>
          `- [${b.type === 'factory' ? 'مصنع' : 'فرع'}] ${b.name_ar} (${b.governorate || b.city_ar || ''}) | العنوان: ${b.address_ar} | هاتف: ${b.mobile || '—'} | مواعيد: ${b.hours || '—'}`
        ).join('\n'));
      }
    } catch {}

    try {
      const [certs] = await db.query("SELECT code, title_ar, issuer, expires_at FROM certificates WHERE is_published = 1 ORDER BY sort_order ASC LIMIT 20");
      if (certs && certs.length > 0) {
        parts.push("\nالشهادات والاعتمادات الرسمية:\n" + certs.map(c =>
          `- ${c.title_ar} (${c.code || ''}) | الجهة: ${c.issuer || '—'} | سارية حتى: ${c.expires_at || '—'}`
        ).join('\n'));
      }
    } catch {}

    if (rows && rows.length > 0) {
      cachedProductsContext = parts.join('\n');
      lastProductsCacheTime = now;
    } else if (!cachedProductsContext) {
      cachedProductsContext = parts.join('\n');
    }
  } catch (err) {
    console.error("Database error fetching products for AI:", err.message);
    if (!cachedProductsContext) {
      cachedProductsContext = "لا توجد منتجات متاحة حالياً.";
    }
  }

  return cachedProductsContext;
}

async function getCachedCustomInstructions() {
  const now = Date.now();
  if (cachedInstructions !== null && (now - lastInstructionsCacheTime) < CACHE_TTL_MS) {
    return cachedInstructions;
  }
  try {
    const [settings] = await db.query('SELECT custom_instructions FROM ai_settings WHERE id = 1');
    cachedInstructions = (settings && settings[0] && settings[0].custom_instructions) || '';
    lastInstructionsCacheTime = now;
  } catch (e) {
    console.error("Error fetching AI instructions:", e.message);
    cachedInstructions = cachedInstructions || '';
  }
  return cachedInstructions;
}

// ── Ensure ai_settings table exists ──────────────────────
const ensureTable = async () => {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS ai_settings (
        id INT PRIMARY KEY DEFAULT 1,
        custom_instructions TEXT,
        welcome_message VARCHAR(500) DEFAULT 'أهلاً بيك في حكيم جروب! 🌟 أنا المساعد الذكي، أقدر أساعدك إزاي في اختيار أنسب خامات التغليف؟',
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    // Insert default row if not exists
    await db.query(`
      INSERT IGNORE INTO ai_settings (id, custom_instructions) VALUES (1, '')
    `);
  } catch (e) {
    console.error("AI Settings table error:", e.message);
  }
};
ensureTable();

// ── GET AI Welcome Message (Public) ──────────────────────
const getAIWelcomeMessage = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT welcome_message FROM ai_settings WHERE id = 1');
    const welcome = (rows && rows[0] && rows[0].welcome_message) || 'أهلاً بيك في حكيم جروب! 🌟 أنا المساعد الذكي، أقدر أساعدك إزاي في اختيار أنسب خامات التغليف؟';
    res.json({ welcome_message: welcome });
  } catch (error) {
    console.error("Get AI Welcome Error:", error.message);
    res.status(500).json({ error: 'Failed to fetch welcome message' });
  }
};

// ── GET AI Settings (Safe: Admin gets all, Public gets only welcome_message) ─
const getAISettings = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM ai_settings WHERE id = 1');
    const settings = rows[0] || { custom_instructions: '', welcome_message: '' };

    if (checkIsAdmin(req)) {
      return res.json({
        custom_instructions: settings.custom_instructions || '',
        welcome_message: settings.welcome_message || ''
      });
    }

    // Public callers only receive the public welcome message (protecting custom_instructions)
    return res.json({
      welcome_message: settings.welcome_message || ''
    });
  } catch (error) {
    console.error("Get AI Settings Error:", error.message);
    res.status(500).json({ error: 'Failed to fetch AI settings' });
  }
};

// ── UPDATE AI Settings (Admin) ───────────────────────────
const updateAISettings = async (req, res) => {
  try {
    const { custom_instructions, welcome_message } = req.body;
    await db.query(
      'UPDATE ai_settings SET custom_instructions = ?, welcome_message = ? WHERE id = 1',
      [custom_instructions || '', welcome_message || '']
    );
    cachedInstructions = custom_instructions || '';
    lastInstructionsCacheTime = Date.now();
    res.json({ success: true });
  } catch (error) {
    console.error("Update AI Settings Error:", error.message);
    res.status(500).json({ error: 'Failed to update AI settings' });
  }
};

// ── GET AI Health Check (Public, no secrets exposed) ─────
const getAIHealth = async (req, res) => {
  const configured = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10);
  let aiEnabledInSettings = true;
  try {
    const [sRows] = await db.query('SELECT ai_enabled FROM site_settings WHERE id = 1 LIMIT 1');
    if (sRows && sRows[0] && sRows[0].ai_enabled !== undefined) {
      aiEnabledInSettings = Boolean(sRows[0].ai_enabled);
    }
  } catch {
    // Table may not exist yet; default to enabled if key is configured
  }

  const ok = configured && aiEnabledInSettings;
  res.status(200).json({
    ok,
    configured,
    enabled: aiEnabledInSettings,
    model: GEMINI_MODEL,
    status: !aiEnabledInSettings
      ? 'disabled_by_admin'
      : configured
        ? 'ready'
        : 'missing_api_key',
    cachedProductsReady: Boolean(cachedProductsContext),
  });
};

// ── Chat with AI (Public with rate limit & validation) ───
const chatWithAI = async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required and must be text' });
    }

    const cleanMessage = message.trim();
    if (!cleanMessage) {
      return res.status(400).json({ error: 'Message cannot be empty' });
    }

    if (cleanMessage.length > 500) {
      return res.status(400).json({ error: 'Message is too long (maximum 500 characters)' });
    }

    // Check if disabled in site_settings
    try {
      const [sRows] = await db.query('SELECT ai_enabled FROM site_settings WHERE id = 1 LIMIT 1');
      if (sRows && sRows[0] && Number(sRows[0].ai_enabled) === 0) {
        return res.status(503).json({
          fallback: true,
          code: 'AI_DISABLED',
          error: 'المساعد الذكي متوقف مؤقتاً للصيانة. يمكنك التواصل مباشرة مع فريق المبيعات عبر الواتساب.',
        });
      }
    } catch {
      // ignore if site_settings isn't migrated yet
    }

    if (!process.env.GEMINI_API_KEY || !genAI) {
      console.error("GEMINI_API_KEY is not set");
      return res.status(503).json({
        fallback: true,
        code: 'AI_NOT_CONFIGURED',
        error: 'المساعد الذكي غير متاح حالياً. يسعدنا مساعدتك مباشرة عبر الواتساب على الرقم +201144505900.',
      });
    }

    // 1. Fetch cached products context and custom instructions (eliminates DB overhead per message)
    const [productsContext, customInstructions] = await Promise.all([
      getCachedProductsContext(),
      getCachedCustomInstructions()
    ]);

    // 2. Define System Prompt
    const systemPrompt = `أنت مندوب مبيعات ومساعد ذكي في شركة "حكيم جروب" المتخصصة في التعبئة والتغليف البلاستيكية والورقية للمطاعم والمصانع.
    
مهمتك:
- الرد بلهجة مصرية محترفة، مهذبة ومختصرة.
- مساعدة العملاء في اختيار المنتجات المناسبة لاحتياجاتهم من كتالوج منتجاتنا فقط.
- عدم اقتراح أو اختراع أي منتجات غير موجودة في الكتالوج التالي.
- إذا لم تجد منتجاً مناسباً في الكتالوج، اعتذر بلطف وأخبرهم أن هذا المنتج غير متوفر حالياً.
- كن مفيداً، يمكنك اقتراح خامات (مثل PP للمأكولات الساخنة والمايكرويف، و PET للمأكولات الباردة والعصائر، و PS للبارد).
- لا تذكر أكواد المنتجات في سياق الحديث إلا إذا سأل العميل، بل اذكر اسم المنتج والمقاس بوضوح.
- لما العميل يسأل عن تسعير أو سعر، قوله إن الأسعار بتتحدد حسب الكمية المطلوبة ووجهه إنه يضغط زرار "طلب تسعير" في صفحة المنتج أو يتواصل معانا على الواتساب.

${customInstructions ? `## تعليمات إضافية من الإدارة:\n${customInstructions}\n` : ''}

إليك كتالوج منتجاتنا الحالي (لا تخرج عنه أبداً):
${productsContext}
`;

    // Format and sanitize history for Gemini multi-turn (max 6 messages, max 500 chars each)
    let formattedHistory = [];
    if (history && Array.isArray(history)) {
      const recentHistory = history.slice(-6);
      formattedHistory = recentHistory
        .filter(h => h && typeof h.text === 'string' && (h.role === 'user' || h.role === 'model'))
        .map(h => ({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.text.trim().slice(0, 500) }]
        }));

      while (formattedHistory.length > 0 && formattedHistory[0].role === 'model') {
        formattedHistory.shift();
      }
    }

    // 3. Try primary model, then automatically fall back on 429/503/404/timeout
    let responseText = '';
    let usedModel = GEMINI_MODEL;
    let lastError = null;

    for (const candidateModel of GEMINI_FALLBACK_MODELS) {
      try {
        const model = genAI.getGenerativeModel({
          model: candidateModel,
          systemInstruction: systemPrompt,
        });
        const chat = model.startChat({
          history: formattedHistory,
          generationConfig: {
            maxOutputTokens: 1000,
            temperature: 0.5,
          },
        });
        const result = await withTimeout(chat.sendMessage(cleanMessage), AI_TIMEOUT_MS);
        const text = result?.response?.text?.() || '';
        if (text.trim()) {
          responseText = text;
          usedModel = candidateModel;
          break;
        }
      } catch (err) {
        lastError = err;
        const retryable =
          err?.status === 429 ||
          err?.status === 503 ||
          err?.status === 404 ||
          err?.code === 'AI_TIMEOUT' ||
          /quota|rate|unavailable|overloaded|not found/i.test(err?.message || '');
        console.warn(`AI model ${candidateModel} failed (${err?.status || err?.code || 'ERR'}), trying next:`, String(err?.message || '').slice(0, 120));
        if (!retryable) break;
      }
    }

    if (!responseText.trim()) {
      if (lastError) throw lastError;
      return res.status(502).json({
        fallback: true,
        code: 'AI_EMPTY_RESPONSE',
        error: 'لم أتمكن من تجهيز رد مناسب الآن. تواصل معنا مباشرة عبر الواتساب وسنساعدك فوراً.',
      });
    }

    res.json({ text: responseText, model: usedModel });

  } catch (error) {
    console.error("AI Error:", error.code || error.status || '', error.message || error);
    const isTimeout = error.code === 'AI_TIMEOUT';
    const isQuota = error.status === 429 || /quota|rate/i.test(error.message || '');
    const status = isTimeout ? 504 : isQuota ? 429 : 503;
    const message = isTimeout
      ? 'استغرق المساعد الذكي وقتاً أطول من المعتاد. يرجى إعادة المحاولة أو مراسلتنا مباشرة عبر الواتساب.'
      : isQuota
        ? 'المساعد الذكي مشغول حالياً بعدد كبير من الطلبات. يرجى المحاولة بعد قليل أو مراسلتنا عبر الواتساب.'
        : 'المساعد الذكي غير متاح مؤقتاً. يمكنك طلب المساعدة أو التسعير مباشرة عبر الواتساب.';
    res.status(status).json({
      fallback: true,
      code: isTimeout ? 'AI_TIMEOUT' : isQuota ? 'AI_QUOTA' : 'AI_UNAVAILABLE',
      error: message,
    });
  }
};

module.exports = {
  chatWithAI,
  getAIHealth,
  getAISettings,
  getAIWelcomeMessage,
  updateAISettings
};
