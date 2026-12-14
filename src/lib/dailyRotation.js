// Rows that lead with a different handful each day.
//
// Popular events, local music and recommended friends all rotate on the same
// day stamp, so a row never sits on yesterday's order: the front of the row
// changes at the viewer's midnight and the whole set is still reachable by
// scrolling.
const hash = (value) => [...String(value || "")].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100003, 7);

const today = () => new Date().toLocaleDateString("en-CA");

/* Four six-hour windows a day: anything that turns over during the day moves on
   at midnight, six, noon and six rather than only at midnight. */
const SLOT_MS = 6 * 60 * 60 * 1000;

export const rotationSlot = (now = Date.now()) => Math.floor(now / SLOT_MS);

export function rotateDaily(items = [], salt = "") {
  const day = today();
  return [...items].sort((a, b) => hash(`${a?.id}:${day}:${salt}`) - hash(`${b?.id}:${day}:${salt}`));
}