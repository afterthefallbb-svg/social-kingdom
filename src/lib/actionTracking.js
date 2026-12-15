import { base44 } from "@/api/base44Client";
import { getVisitorKey, isInstalledApp } from "@/lib/viewTracking";

/* Records the last control each visitor pressed, and the page it was on. This
   is what the creator's three "where they stopped" numbers are built from: a
   toggle, a tab, a button, a link, a field. Nothing typed into a field is kept
   — only the control's own name. */

const THROTTLE_MS = 800;
const SKIP_TAGS = new Set(["HTML", "BODY", "MAIN", "DIV", "SECTION", "UL", "LI"]);

let started = false;
let latest = null;
let timer = null;
let lastSentAt = 0;

function kindOf(el) {
  const role = el.getAttribute("role");
  if (role === "switch" || el.hasAttribute("aria-checked")) return "toggle";
  if (role === "tab") return "tab";
  if (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT") {
    return el.type === "checkbox" || el.type === "radio" ? "toggle" : "field";
  }
  if (el.tagName === "A") return "link";
  if (el.tagName === "BUTTON" || role === "button") return "button";
  return "tap";
}

function labelOf(el) {
  if (el.tagName === "INPUT" && (el.type === "password" || el.type === "email")) return "";
  const raw =
    el.getAttribute("data-track") ||
    el.getAttribute("aria-label") ||
    el.getAttribute("title") ||
    (el.tagName === "INPUT" || el.tagName === "SELECT" ? el.getAttribute("placeholder") || "" : "") ||
    el.innerText ||
    el.getAttribute("alt") ||
    "";
  return raw.replace(/\s+/g, " ").trim().slice(0, 60);
}

function describe(event) {
  const el = event.target?.closest?.(
    "[data-track],button,a,[role='button'],[role='switch'],[role='tab'],[role='checkbox'],input,label,summary"
  );
  if (!el || SKIP_TAGS.has(el.tagName)) return null;
  const label = labelOf(el);
  if (!label) return null;
  return { label, kind: kindOf(el), path: window.location.pathname };
}

function send(action) {
  if (!action) return;
  base44.functions
    .invoke("trackAppView", {
      visitor_key: getVisitorKey(),
      platform: isInstalledApp() ? "android" : "web",
      action,
    })
    .catch(() => {});
}

// The last press is the one that matters, so the newest always wins and a burst
// of taps costs a single request.
function queue(action) {
  latest = action;
  if (timer) return;
  const wait = Math.max(0, THROTTLE_MS - (Date.now() - lastSentAt));
  timer = setTimeout(() => {
    timer = null;
    lastSentAt = Date.now();
    send(latest);
  }, wait);
}

// Closing the app can come before the timer fires: push the newest press out.
function flush() {
  if (!latest) return;
  try {
    const body = JSON.stringify({
      visitor_key: getVisitorKey(),
      platform: isInstalledApp() ? "android" : "web",
      action: latest,
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        `${window.location.origin}/functions/trackAppView`,
        new Blob([body], { type: "application/json" })
      );
    }
  } catch {
    /* leaving anyway */
  }
}

export function startActionTracking() {
  if (started) return;
  started = true;
  document.addEventListener(
    "pointerdown",
    (event) => {
      const action = describe(event);
      if (action) queue(action);
    },
    { capture: true, passive: true }
  );
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    const action = describe(event);
    if (action) queue(action);
  }, true);
  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush();
  });
}