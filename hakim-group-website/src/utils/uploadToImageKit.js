const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024; // 8MB
const MAX_GLB_SIZE_BYTES = 30 * 1024 * 1024; // 30MB

/**
 * Upload an image or 3D .glb file directly from the browser to ImageKit
 * using a short-lived signature from the backend (/api/products/imagekit-auth).
 * This bypasses Vercel Serverless's 4.5MB request body limit while keeping
 * IMAGEKIT_PRIVATE_KEY strictly on the server.
 */
export async function uploadFileToImageKit(file, folder, apiBaseUrl, authHeaders = {}) {
  if (!file) throw new Error("لم يتم اختيار ملف للرفع.");

  const lowerName = (file.name || "").toLowerCase();
  const isGlb = lowerName.endsWith(".glb");
  const isPdf = lowerName.endsWith(".pdf") || file.type === "application/pdf";

  if (isGlb) {
    if (file.size > MAX_GLB_SIZE_BYTES) {
      throw new Error("حجم ملف المجسم يتجاوز الحد المسموح به (30 ميجابايت).");
    }
  } else if (isPdf) {
    if (file.size > MAX_GLB_SIZE_BYTES) {
      throw new Error("حجم ملف PDF يتجاوز الحد المسموح به (30 ميجابايت).");
    }
  } else {
    const isImage =
      (file.type && file.type.startsWith("image/")) ||
      /\.(jpe?g|png|webp|gif|svg)$/i.test(lowerName);
    if (!isImage) {
      throw new Error("يسمح فقط بملفات الصور أو PDF أو ملفات 3D بصيغة .glb");
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      throw new Error("حجم الصورة يتجاوز الحد المسموح به (8 ميجابايت).");
    }
  }

  // 1. Request short-lived upload signature from backend
  const authRes = await fetch(`${apiBaseUrl}/products/imagekit-auth`, {
    headers: authHeaders,
  });
  if (!authRes.ok) {
    const errData = await authRes.json().catch(() => ({}));
    throw new Error(errData.error || "فشل الحصول على توقيع الرفع من السيرفر");
  }
  const { token, expire, signature, publicKey } = await authRes.json();

  // 2. Upload file directly to ImageKit
  const safeFileName = `${Date.now()}_${(file.name || "file").replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const fd = new FormData();
  fd.append("file", file);
  fd.append("fileName", safeFileName);
  fd.append("folder", folder);
  fd.append("useUniqueFileName", "true");
  fd.append("publicKey", publicKey);
  fd.append("token", token);
  fd.append("expire", String(expire));
  fd.append("signature", signature);

  const uploadRes = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    body: fd,
  });
  if (!uploadRes.ok) {
    const errData = await uploadRes.json().catch(() => ({}));
    throw new Error(errData.message || "فشل رفع الملف إلى ImageKit");
  }

  const data = await uploadRes.json();
  return { url: data.url, fileId: data.fileId };
}
