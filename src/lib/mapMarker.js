import L from "leaflet";
import { getCategory } from "./categories";

/* Pins are sized to the map, not to the artwork: about 3/8 to 1/2 an inch across
   on a phone at city zoom, shrinking as the map pulls back so a nationwide view
   shows small, quiet marks instead of a screen full of huge ones. */
export function pinSizeForZoom(zoom = 15, active = false) {
  let size;
  if (zoom >= 15) size = 40;
  else if (zoom === 14) size = 34;
  else if (zoom === 13) size = 28;
  else if (zoom >= 11) size = 22;
  else if (zoom >= 9) size = 17;
  else size = 12;
  return active ? Math.round(size * 1.15) : size;
}

// Bare category graphic on the map, floating above the ground on its own shadow
// with no box, circle or backdrop behind it.
// One graphic object per category, state and zoom is built once and reused: a
// marker only ever swaps its picture when the zoom really changes, so pins never
// blink while the map is panned or its events refresh.
// The size is written inline on both the pin and its picture, so the graphic can
// never render at its own file size — it always measures exactly the pin.
const iconCache = new Map();

export function makeEventIcon(categoryId, active = false, zoom = 15, tourKey = null) {
  const key = `${categoryId}|${active}|${zoom}|${tourKey || ""}`;
  const cached = iconCache.get(key);
  if (cached) return cached;

  const cat = getCategory(categoryId);
  const size = pinSizeForZoom(zoom, active);
  const px = `${size}px`;
  const art = `<img class="sk-pin-art" src="${cat.art}" alt="" draggable="false" style="display:block;width:${px};height:${px};max-width:${px};max-height:${px};object-fit:contain" />`;
  // One pin can carry a tour marker so the walk can point straight at it.
  const html = `<div class="sk-pin${active ? " sk-pin-active" : ""}" style="width:${px};height:${px};display:grid;place-items:center"${tourKey ? ` data-tour="${tourKey}"` : ""}>${art}</div>`;
  const icon = L.divIcon({
    html,
    className: "sk-pin-wrap",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2]
  });
  iconCache.set(key, icon);
  return icon;
}