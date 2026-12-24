// backend/src/utils/verifyTurnstile.js
/**
 * Cloudflare Turnstile verification helper.
 * When TURNSTILE_SECRET_KEY is configured in env, strictly verifies the token.
 * When unset (local dev), allows request through and logs a notice once.
 */
let warnedMissing = false;

async function verifyTurnstile(token, remoteIp = null) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (!warnedMissing) {
      warnedMissing = true;
      console.info("Turnstile: TURNSTILE_SECRET_KEY not set — verification skipped.");
    }
    return { ok: true, skipped: true };
  }

  if (!token || typeof token !== "string") {
    return { ok: false, error: "مطلوب التحقق الأمني (Turnstile token missing)." };
  }

  try {
    const body = new URLSearchParams({ secret, response: token });
    if (remoteIp) body.append("remoteip", remoteIp);

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
    });
    const data = await res.json();
    if (data.success) return { ok: true };
    return { ok: false, error: "فشل التحقق الأمني، يرجى إعادة المحاولة." };
  } catch (err) {
    console.error("Turnstile verify error:", err.message);
    return { ok: false, error: "تعذر التحقق الأمني مؤقتاً." };
  }
}

module.exports = { verifyTurnstile };
