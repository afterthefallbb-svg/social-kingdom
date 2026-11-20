/* Typo-tolerant matching for the map search. Every gathering is scored against
   what has been typed so far, so results narrow with each letter and a near
   miss on the spelling still finds the event. */

const normalise = (value) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function editDistance(a, b) {
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        prev[j] + 1,
        current[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
    prev = current;
  }
  return prev[b.length];
}

/* One typed word against one word of an event: an exact hit beats a prefix, a
   prefix beats a fragment, and a one- or two-letter slip still counts. */
function wordScore(word, token) {
  if (!word || !token) return 0;
  if (word === token) return 100;
  if (word.startsWith(token)) return 90 - Math.min(10, word.length - token.length);
  if (word.includes(token)) return 74;
  if (token.length < 3) return 0;
  const slack = token.length <= 4 ? 1 : 2;
  const distance = editDistance(word, token);
  if (distance <= slack) return 62 - distance * 9;
  if (word.startsWith(token.slice(0, Math.max(3, token.length - 1)))) return 46;
  return 0;
}

function textScore(text, token) {
  let best = 0;
  for (const word of normalise(text).split(" ")) {
    if (!word) continue;
    best = Math.max(best, wordScore(word, token));
    if (best === 100) break;
  }
  return best;
}

/* 0 means "not this event". Anything above is how well it answers the query.
   Everyday filler words are ignored, so "seattle events" searches for Seattle. */
const FILLER = new Set([
  "event", "events", "gathering", "gatherings", "near", "me", "my",
  "in", "at", "the", "a", "an", "and", "or", "of", "to", "with", "for",
]);

export function scoreEvent(event, query) {
  const typed = normalise(query).split(" ").filter(Boolean);
  const tokens = typed.filter((token) => !FILLER.has(token));
  if (!tokens.length) return typed.length ? 1 : 0;
  const fields = [
    [event.title, 1],
    [event.category, 0.8],
    [event.address, 0.7],
    [event.host_name, 0.6],
    [(event.tags || []).join(" "), 0.6],
    [event.description, 0.4],
  ];
  let total = 0;
  for (const token of tokens) {
    let best = 0;
    for (const [value, weight] of fields) {
      best = Math.max(best, textScore(value, token) * weight);
    }
    if (best === 0) return 0; // every word has to land somewhere
    total += best;
  }
  return total / tokens.length;
}