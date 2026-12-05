import L from "leaflet";
import { pinSvg } from "./pinSvg";

/* Pins are sized to the map, not to any artwork: about 3/8 to 1/2 an inch tall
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

// One teardrop pin per event: a royal-blue marker with a single white symbol in
// its head, its tip sitting exactly on the venue. Built once per category, state
// and zoom, so pins never blink while the map is panned or its events refresh.
// The size is written inline on the pin, so a graphic can never render larger
// than the pin it belongs to.
const iconCache = new Map();
const PIN_ASPECT = 40 / 50;

export function makeEventIcon(categoryId, active = false, zoom = 15, tourKey = null) {
  const key = `${categoryId}|${active}|${zoom}|${tourKey || ""}`;
  const cached = iconCache.get(key);
  if (cached) return cached;

  const height = pinSizeForZoom(zoom, active);
  const width = Math.round(height * PIN_ASPECT);
  const html = `<div class="sk-pin${active ? " sk-pin-active" : ""}" style="width:${width}px;height:${height}px;display:grid;place-items:center"${tourKey ? ` data-tour="${tourKey}"` : ""}>${pinSvg(categoryId)}</div>`;
  const icon = L.divIcon({
    html,
    className: "sk-pin-wrap",
    iconSize: [width, height],
    iconAnchor: [width / 2, height],
  });
  iconCache.set(key, icon);
  return icon;
}