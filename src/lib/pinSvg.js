import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Baby,
  Briefcase,
  Car,
  Church,
  Gift,
  Handshake,
  Martini,
  Palette,
  PartyPopper,
  Smile,
  Tag,
  TreePine,
  Users,
} from "lucide-react";

/* One symbol per event category, drawn as a royal-blue outline inside a white
   window in the head of a royal-blue teardrop, so the illustration itself reads
   clearly instead of a pale shape on a blue field. Everything is vector, so a pin
   is crisp at 12px on a zoomed-out map and at 40px on a city street. */

const VIEW_W = 40;
const VIEW_H = 50;
const HEAD = 20; // centre of the round head, where the symbol sits
const GLYPH = 21; // symbol size inside that head
const WINDOW = 15.4; // white window radius inside the blue rim
const INK = "#1b34a0"; // deep royal blue of the drawn outline

const TEARDROP =
  "M20 2C10.06 2 2 10.06 2 20c0 9.5 7.2 18.5 16.4 27.7a2.2 2.2 0 0 0 3.2 0C30.8 38.5 38 29.5 38 20 38 10.06 29.94 2 20 2Z";

/* Drawn by hand in a 24 x 24 box: the sports balls, the burger, the microphone
   and the drinks glass have no stock icon that reads this clearly at pin size. */
const DRAWN = {
  sports:
    '<circle cx="12" cy="12" r="8.6"/><path d="M12 3.4v17.2M3.4 12h17.2"/><path d="M6 6c3.4 2 3.4 10 0 12"/><path d="M18 6c-3.4 2-3.4 10 0 12"/>',
  football:
    '<g transform="rotate(-40 12 12)"><ellipse cx="12" cy="12" rx="9.2" ry="5.6"/><path d="M9 12h6M10.5 10.6v2.8M12 10.6v2.8M13.5 10.6v2.8"/></g>',
  soccer:
    '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.6l3.2 2.3-1.2 3.8h-4l-1.2-3.8L12 7.6Z"/><path d="M12 3.4v4.2M19.6 9.9l-4.4.1M16.6 19.8l-2.6-6.1M7.4 19.8l2.6-6.1M4.4 9.9l4.4.1"/>',
  // A handheld vocal microphone, held on the diagonal: a round metal screen on
  // top of a straight shaft, so it can never read as a chess piece.
  artists:
    '<g transform="rotate(-30 12 12)"><circle cx="12" cy="6.4" r="4.1"/><path d="M8.7 5h6.6M8.7 7.8h6.6"/><rect x="10.7" y="10.4" width="2.6" height="5.2" rx="1.3"/><path d="M12 15.4c0 2 2.3 2.1 2.3 4.1 0 1.2-1 2.1-2.3 2.1s-2.3-.9-2.3-2.1c0-1 .6-1.7 1.3-2.1"/></g>',
  barbecue:
    '<path d="M3.6 11a8.4 8.4 0 0 1 16.8 0Z"/><path d="M3.6 13.6h16.8"/><path d="M4.6 16.2h14.8a1.8 1.8 0 0 1-1.8 1.8H6.4a1.8 1.8 0 0 1-1.8-1.8Z"/>',
};

const ICONS = {
  local_sale: Tag,
  activities: Palette,
  parties: PartyPopper,
  birthday: Gift,
  christmas: TreePine,
  drinks: Martini,
  kids: Smile,
  family: Users,
  professional: Briefcase,
  resource_fairs: Handshake,
  religious: Church,
  automotive: Car,
  daycare: Baby,
};

const cache = new Map();

function glyphFor(categoryId) {
  if (DRAWN[categoryId]) return DRAWN[categoryId];
  const Icon = ICONS[categoryId] || Tag;
  const svg = renderToStaticMarkup(
    React.createElement(Icon, { size: 24, color: INK, strokeWidth: 2.1 })
  );
  return svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
}

/* The pin itself: blue teardrop, a white window in its head, then the symbol
   outlined inside that window. */
export function pinSvg(categoryId) {
  if (cache.has(categoryId)) return cache.get(categoryId);
  const id = `skpg-${categoryId}`;
  const scale = GLYPH / 24;
  const svg = `<svg class="sk-pin-svg" viewBox="0 0 ${VIEW_W} ${VIEW_H}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" color="${INK}" aria-hidden="true">
<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3056e6"/><stop offset="1" stop-color="#1b34a0"/></linearGradient></defs>
<path d="${TEARDROP}" fill="url(#${id})"/>
<circle cx="${HEAD}" cy="${HEAD}" r="${WINDOW}" fill="#ffffff" fill-opacity="0.97"/>
<g transform="translate(${HEAD - GLYPH / 2} ${HEAD - GLYPH / 2}) scale(${scale})" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${glyphFor(categoryId)}</g>
</svg>`;
  cache.set(categoryId, svg);
  return svg;
}