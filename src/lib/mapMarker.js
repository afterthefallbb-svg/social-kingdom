import L from "leaflet";
import { getCategory } from "./categories";

// Community sales read as a classic white sign with red "LOCAL SALE" lettering,
// so a yard sale is unmistakable next to the other category graphics.
const SALE_SIGN = `
  <svg class="sk-pin-svg" viewBox="0 0 40 40" aria-hidden="true">
    <rect x="18.4" y="23" width="3.2" height="15" rx="1.4" fill="#8f939b" />
    <rect x="2.5" y="4.5" width="35" height="21" rx="2.8" fill="#ffffff" stroke="#d92b2b" stroke-width="2.4" />
    <text x="20" y="14.4" text-anchor="middle" fill="#d92b2b"
      font-family="Helvetica, Arial, sans-serif" font-size="7.4" font-weight="700" letter-spacing="0.1">LOCAL</text>
    <text x="20" y="23" text-anchor="middle" fill="#d92b2b"
      font-family="Helvetica, Arial, sans-serif" font-size="7.4" font-weight="700" letter-spacing="0.1">SALE</text>
  </svg>`;

/* Pins shrink as the map pulls back, so a nationwide view shows small, quiet
   marks instead of a screen full of huge ones, and they only reach their full
   size once a city or two is on screen. */
export function pinSizeForZoom(zoom = 15, active = false) {
  let size;
  if (zoom >= 15) size = 38;
  else if (zoom === 14) size = 32;
  else if (zoom === 13) size = 27;
  else if (zoom >= 11) size = 22;
  else if (zoom >= 9) size = 17;
  else size = 13;
  return active ? Math.round(size * 1.2) : size;
}

// Bare category graphic on the map, floating above the ground on its own shadow
// with no box, circle or backdrop behind it.
// One graphic object per category, state and zoom is built once and reused: a
// marker only ever swaps its picture when the zoom really changes, so pins never
// blink while the map is panned or its events refresh.
const iconCache = new Map();

export function makeEventIcon(categoryId, active = false, zoom = 15, tourKey = null) {
  const key = `${categoryId}|${active}|${zoom}|${tourKey || ""}`;
  const cached = iconCache.get(key);
  if (cached) return cached;

  const cat = getCategory(categoryId);
  const size = pinSizeForZoom(zoom, active);
  let art;
  if (categoryId === "local_sale") {
    art = SALE_SIGN;
  } else {
    // A category shown with two glyphs (barbecue) is set smaller so the pair
    // fits inside the marker instead of spilling over its neighbours.
    const glyphs = [...(cat.emoji || "")].filter((ch) => ch !== "\uFE0F").length;
    const fontSize = Math.round(size * (glyphs > 1 ? 0.42 : 0.8));
    art = `<span class="sk-pin-emoji" style="font-size:${fontSize}px">${cat.emoji}</span>`;
  }
  // One pin can carry a tour marker so the walk can point straight at it.
  const html = `<div class="sk-pin${active ? " sk-pin-active" : ""}"${tourKey ? ` data-tour="${tourKey}"` : ""}>${art}</div>`;
  const icon = L.divIcon({
    html,
    className: "sk-pin-wrap",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2]
  });
  iconCache.set(key, icon);
  return icon;
}