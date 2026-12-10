// Sharing out to the wider internet. Two paths, because the platforms do not
// offer the same thing:
//   1. The device's own share sheet carries the actual photo or video file, so
//      the person can drop it straight into Instagram, TikTok, Messages or any
//      other installed app. This is the only way those two accept media.
//   2. A plain link post for the networks that publish a URL: Facebook, X,
//      LinkedIn, WhatsApp and email.
// Nothing here needs a login, a developer app or an approval — it works today.

export const APP_URL = "https://socialkingdom.app";

/** A sentence to publish: the caption, plus the app link when it is short. */
export function composeText(text) {
  const body = String(text || "").trim();
  return body ? `${body}\n\n${APP_URL}` : APP_URL;
}

export function shareIntents(text) {
  const body = String(text || "").trim();
  const both = body ? `${body} ${APP_URL}` : APP_URL;
  return {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(APP_URL)}&quote=${encodeURIComponent(body)}`,
    x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(body)}&url=${encodeURIComponent(APP_URL)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(APP_URL)}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(both)}`,
    email: `mailto:?subject=${encodeURIComponent("Social Kingdom")}&body=${encodeURIComponent(composeText(body))}`,
  };
}

async function toFile(src) {
  const res = await fetch(src);
  if (!res.ok) return null;
  const blob = await res.blob();
  const type = blob.type || "image/jpeg";
  const ext = type.includes("video") ? "mp4" : type.split("/")[1]?.split("+")[0] || "jpg";
  return new File([blob], `social-kingdom.${ext}`, { type });
}

/** True when this device can open its native share sheet at all. */
export function canShareNatively() {
  return typeof navigator !== "undefined" && typeof navigator.share === "function";
}

/**
 * Open the device share sheet. The photo or video is attached when the browser
 * can carry it; otherwise the caption and link are shared instead. Returns
 * "shared", "cancelled" or "unsupported".
 */
export async function shareNatively({ title, text, imageUrl, videoUrl }) {
  if (!canShareNatively()) return "unsupported";
  const caption = composeText(text);
  const media = videoUrl || imageUrl;
  if (media) {
    try {
      const file = await toFile(media);
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: caption, title });
        return "shared";
      }
    } catch (err) {
      // A cancelled sheet is not an error; a failed download falls through to
      // the text-only share below.
      if (err?.name === "AbortError") return "cancelled";
    }
  }
  try {
    await navigator.share({ title, text: caption, url: APP_URL });
    return "shared";
  } catch (err) {
    if (err?.name === "AbortError") return "cancelled";
    return "unsupported";
  }
}

export async function copyToClipboard(value) {
  const text = String(value ?? "");
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older WebViews refuse the clipboard API; the old trick still works.
    const el = document.createElement("textarea");
    el.value = text;
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand?.("copy");
    document.body.removeChild(el);
    return !!ok;
  }
}