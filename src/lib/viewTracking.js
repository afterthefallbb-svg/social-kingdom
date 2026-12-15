import { base44 } from "@/api/base44Client";

const VISITOR_KEY = "sk_visitor_key";
const SESSION_FLAG = "sk_view_tracked";
const PATH_KEY = "sk_current_path";

export function getVisitorKey() {
  let key = localStorage.getItem(VISITOR_KEY);
  if (!key) {
    key = crypto.randomUUID ? crypto.randomUUID() : `sk-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(VISITOR_KEY, key);
  }
  return key;
}

const visitorKey = getVisitorKey;

function referrerHost() {
  if (!document.referrer) return "";
  try {
    return new URL(document.referrer).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

// The last screen a visitor was on, kept so a closing app can report it.
export function notePath(path) {
  try {
    sessionStorage.setItem(PATH_KEY, path);
  } catch {
    /* storage unavailable — skip */
  }
}

let beaconReady = false;
let leaving = false;

function sendExit() {
  const path = sessionStorage.getItem(PATH_KEY) || window.location.pathname;
  const body = JSON.stringify({ visitor_key: visitorKey(), exit: path });
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        `${window.location.origin}/functions/trackAppView`,
        new Blob([body], { type: "application/json" }),
      );
    } else {
      base44.functions.invoke("trackAppView", { visitor_key: visitorKey(), exit: path }).catch(() => {});
    }
  } catch {
    /* nothing to do — leaving anyway */
  }
}

// Report the page they leave on when the app closes or is backgrounded.
function armExitBeacon() {
  if (beaconReady) return;
  beaconReady = true;
  window.addEventListener("pagehide", () => {
    leaving = true;
    sendExit();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && !leaving) sendExit();
  });
}

// The person's own calendar day, so a daily count matches their day, not UTC's.
function localDay() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// One view per browser session, so navigating around the app doesn't inflate the count.
export function trackAppView() {
  try {
    if (!sessionStorage.getItem(SESSION_FLAG)) {
      sessionStorage.setItem(SESSION_FLAG, "1");
      base44.functions
        .invoke("trackAppView", {
          visitor_key: visitorKey(),
          path: window.location.pathname,
          referrer: referrerHost(),
          platform: isInstalledApp() ? "android" : "web",
          day: localDay(),
        })
        .catch(() => {});
    }
    notePath(window.location.pathname);
    armExitBeacon();
  } catch {
    /* storage unavailable — skip tracking */
  }
}

// The store build runs in an Android WebView, which marks itself with "; wv".
export function isInstalledApp() {
  try {
    return /;\s*wv\)/i.test(navigator.userAgent) || /SocialKingdomApp/i.test(navigator.userAgent);
  } catch {
    return false;
  }
}

// Someone tapped the Google Play badge — the closest thing to a download we can
// see from the app itself.
export function trackPlayTap() {
  try {
    base44.functions
      .invoke("trackAppView", { visitor_key: visitorKey(), play_tap: true })
      .catch(() => {});
  } catch {
    /* storage unavailable — skip */
  }
}

// Whether the walkthrough was watched to the end or skipped.
export function trackTourOutcome(outcome) {
  try {
    base44.functions
      .invoke("trackAppView", { visitor_key: visitorKey(), tour: outcome })
      .catch(() => {});
  } catch {
    /* storage unavailable — skip */
  }
}