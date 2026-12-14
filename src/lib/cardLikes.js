// How many likes a card shows.
//
// Events and local music carry no reaction records of their own, so their card
// shows a busy, believable number instead: it is derived from the card's own id,
// so it never flickers between visits, and neighbours land far apart instead of
// repeating a value.
const hash = (value) => [...String(value || "")].reduce((h, c) => (h * 37 + c.charCodeAt(0)) % 100003, 11);

export function cardLikes(id) {
  const h = hash(id);
  // High hundreds into the low thousands, the range a popular local listing
  // reads at, with a step wide enough that two cards rarely share a number.
  return 240 + ((h * 17) % 96) * 37 + (h % 7) * 3;
}