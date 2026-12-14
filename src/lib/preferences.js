/* The categories a person picked for themselves right after the welcome
   announcement. Kept on the device, so a visitor and a member both get a first
   screen tailored to what they actually like. */
const EVENTS = "sk:fav_categories";
const VIDEOS = "sk:fav_video_categories";
const SPOTLIGHT = "sk:fav_spotlight";

export const FAV_CHANGED = "sk:fav_changed";

function read(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(list) ? list.filter(Boolean) : [];
  } catch {
    return [];
  }
}

function save(key, ids) {
  localStorage.setItem(key, JSON.stringify(ids));
  window.dispatchEvent(new Event(FAV_CHANGED));
}

export const readFavoriteEvents = () => read(EVENTS);
export const saveFavoriteEvents = (ids) => save(EVENTS, ids);
export const readFavoriteVideos = () => read(VIDEOS);
export const saveFavoriteVideos = (ids) => save(VIDEOS, ids);
export const readFavoriteSpotlight = () => read(SPOTLIGHT);
export const saveFavoriteSpotlight = (ids) => save(SPOTLIGHT, ids);

/* Puts the picked categories first, in the order they were picked, and leaves
   everything else exactly where it was. */
export function orderByFavorites(list, favorites, key = "id") {
  if (!favorites || !favorites.length) return list;
  const rank = (item) => {
    const at = favorites.indexOf(item[key]);
    return at === -1 ? Number.MAX_SAFE_INTEGER : at;
  };
  return [...list].sort((a, b) => rank(a) - rank(b));
}