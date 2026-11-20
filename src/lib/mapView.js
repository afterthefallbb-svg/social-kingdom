/* Remembers where each person left the events map, so coming back from another
   page lands them in the same city at the same zoom instead of resetting. */
const key = (userId) => `sk:map_view:${userId || "guest"}`;

export function readMapView(userId) {
  try {
    const raw = localStorage.getItem(key(userId));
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

export function saveMapView(userId, view) {
  try {
    localStorage.setItem(key(userId), JSON.stringify(view));
  } catch {
    /* storage full or blocked — the map simply opens at its default */
  }
}