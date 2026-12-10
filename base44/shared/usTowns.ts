import { US_CITIES } from './usCities.ts';

/* Every town in the country, not just the metros.

   The 239 places in US_CITIES are swept first, so the biggest cities are always
   covered and the existing sweep cursor keeps its meaning. Everything after them
   comes from the public US Cities Database — every incorporated place, village,
   borough and small town, with its own coordinates — which is what lets someone
   in a town of 900 people open the app and still find events near them.

   The list is fetched once per run and reused for the whole sweep. If the source
   cannot be read the metros still sweep: a missing town list must never stop the
   events that are already working. */

const SOURCE = 'https://raw.githubusercontent.com/kelvins/US-Cities-Database/main/csv/us_cities.csv';

type Place = { city: string; state: string; lat: number; lng: number };

// The county column is quoted and contains commas, so a plain split would
// shift every coordinate after it.
function splitCsv(line: string): string[] {
  const cells: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cell += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { cells.push(cell); cell = ''; }
    else cell += ch;
  }
  cells.push(cell);
  return cells;
}

let cached: Place[] | null = null;

export async function allUsPlaces(): Promise<Place[]> {
  if (cached) return cached;

  const known = new Set(US_CITIES.map((c) => `${c.city.toLowerCase()}|${c.state}`));
  const towns: Place[] = [];

  try {
    const res = await fetch(SOURCE, { signal: AbortSignal.timeout(25000) });
    if (res.ok) {
      const lines = (await res.text()).split(/\r?\n/);
      for (let i = 1; i < lines.length; i += 1) {
        const cells = splitCsv(lines[i]);
        if (cells.length < 7) continue;
        const state = String(cells[1] || '').trim().toUpperCase();
        const city = String(cells[3] || '').trim();
        const lat = Number(cells[5]);
        const lng = Number(cells[6]);
        if (!city || state.length !== 2 || !Number.isFinite(lat) || !Number.isFinite(lng)) continue;
        const key = `${city.toLowerCase()}|${state}`;
        if (known.has(key)) continue;
        known.add(key);
        towns.push({ city, state, lat, lng });
      }
    }
  } catch {
    /* the metros still sweep */
  }

  cached = [...US_CITIES, ...towns];
  return cached;
}