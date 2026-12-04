/* Remembers exactly where the map was left — one shared spot for this device,
   plus a copy on the person's own record for when the app's storage is wiped
   between launches. Opening the app, or coming back to the map from any page,
   always lands on that last position. */
const KEY = "sk:map_view";
const legacyKey = (userId) => `sk:map_view:${userId || "guest"}`;

function parse(raw) {
  try {
    if (!raw) return null;
    const view = JSON.parse(raw);
    const center = view?.center;
    if (!Array.isArray(center) || center.length !== 2) return null;
    if (!center.every((n) => typeof n === "number" && Number.isFinite(n))) return null;
    return {
      center,
      zoom: typeof view.zoom === "number" && Number.isFinite(view.zoom) ? view.zoom : 13,
      located: !!view.located,
    };
  } catch {
    return null;
  }
}

export function readMapView(userId) {
  try {
    return parse(localStorage.getItem(KEY)) || parse(localStorage.getItem(legacyKey(userId)));
  } catch {
    return null;
  }
}

/* The fallback when the device forgot: the last spot saved on the account. */
export function readStoredView(user) {
  const lat = Number(user?.map_lat);
  const lng = Number(user?.map_lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { center: [lat, lng], zoom: Number(user?.map_zoom) || 13, located: true };
}

export function saveMapView(view) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...view, at: Date.now() }));
  } catch {
    /* storage full or blocked — the account copy still holds the position */
  }
}