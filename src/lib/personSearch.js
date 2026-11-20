/* Typo-tolerant people matching, the same idea as the map's event search: a
   near miss on the spelling still finds the person, and when two names match
   equally well the closer person comes first. */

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

/* 0 means "not this person". Every typed word has to land somewhere. */
export function scorePerson(person, query) {
  const tokens = normalise(query).split(" ").filter(Boolean);
  if (!tokens.length) return 0;
  const fields = [
    [person.full_name, 1],
    [person.location, 0.6],
    [person.job, 0.45],
    [person.company, 0.45],
    [person.bio, 0.3],
  ];
  let total = 0;
  for (const token of tokens) {
    let best = 0;
    for (const [value, weight] of fields) {
      best = Math.max(best, textScore(value, token) * weight);
    }
    if (best === 0) return 0;
    total += best;
  }
  return total / tokens.length;
}

export function kmBetween(a, b) {
  if (!a || !b) return Infinity;
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const coordsOf = (person) =>
  typeof person.latitude === "number" && typeof person.longitude === "number"
    ? [person.latitude, person.longitude]
    : null;

/* Ranks people by how well the name matches, then by how close they are.
   Each result keeps its distance in kilometres for display. */
export function rankPeople(people, query, origin) {
  return (people || [])
    .map((person) => {
      const coords = coordsOf(person);
      return {
        person,
        score: scorePerson(person, query),
        km: coords && origin ? kmBetween(origin, coords) : Infinity,
      };
    })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score || a.km - b.km)
    .map((hit) => ({ ...hit.person, match_score: hit.score, distance_km: hit.km }));
}