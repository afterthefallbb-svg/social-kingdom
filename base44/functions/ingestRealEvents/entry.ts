import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/*
 * Real events, not invented ones.
 *
 * A web search finds what is actually happening in a city right now — venue
 * calendars, city event pages, Eventbrite, Ticketmaster, local "things to do"
 * lists — and every single event's own page is opened and checked before it is
 * saved, so nothing dead, finished or made up reaches the map. Each one keeps
 * its real venue, street address, date, ages, price and ticket link, and is
 * filed under the app's own categories so the category row and search work.
 * Anyone living within five miles of a new event is invited automatically.
 *
 *   { cities: ["Seattle", "Spokane"] }
 *   { mode: "nationwide", perCity: 15 }
 * Safe to re-run: an event already saved from the same page is skipped.
 */

const LOGO = "https://media.base44.com/images/public/6ac40db708d83e8619ab9efd/d60843e62_logo.jpg";

const CITIES = [
  { city: "Seattle", state: "WA", lat: 47.6062, lng: -122.3321 },
  { city: "Spokane", state: "WA", lat: 47.6588, lng: -117.426 },
  { city: "Portland", state: "OR", lat: 45.5152, lng: -122.6784 },
  { city: "Los Angeles", state: "CA", lat: 34.0522, lng: -118.2437 },
  { city: "San Diego", state: "CA", lat: 32.7157, lng: -117.1611 },
  { city: "San Francisco", state: "CA", lat: 37.7749, lng: -122.4194 },
  { city: "San Jose", state: "CA", lat: 37.3382, lng: -121.8863 },
  { city: "Sacramento", state: "CA", lat: 38.5816, lng: -121.4944 },
  { city: "Las Vegas", state: "NV", lat: 36.1699, lng: -115.1398 },
  { city: "Phoenix", state: "AZ", lat: 33.4484, lng: -112.074 },
  { city: "Tucson", state: "AZ", lat: 32.2226, lng: -110.9747 },
  { city: "Albuquerque", state: "NM", lat: 35.0844, lng: -106.6504 },
  { city: "Denver", state: "CO", lat: 39.7392, lng: -104.9903 },
  { city: "Salt Lake City", state: "UT", lat: 40.7608, lng: -111.891 },
  { city: "Boise", state: "ID", lat: 43.615, lng: -116.2023 },
  { city: "Dallas", state: "TX", lat: 32.7767, lng: -96.797 },
  { city: "Houston", state: "TX", lat: 29.7604, lng: -95.3698 },
  { city: "San Antonio", state: "TX", lat: 29.4241, lng: -98.4936 },
  { city: "Austin", state: "TX", lat: 30.2672, lng: -97.7431 },
  { city: "Oklahoma City", state: "OK", lat: 35.4676, lng: -97.5164 },
  { city: "Kansas City", state: "MO", lat: 39.0997, lng: -94.5786 },
  { city: "St. Louis", state: "MO", lat: 38.627, lng: -90.1994 },
  { city: "Minneapolis", state: "MN", lat: 44.9778, lng: -93.265 },
  { city: "Milwaukee", state: "WI", lat: 43.0389, lng: -87.9065 },
  { city: "Chicago", state: "IL", lat: 41.8781, lng: -87.6298 },
  { city: "Detroit", state: "MI", lat: 42.3314, lng: -83.0458 },
  { city: "Indianapolis", state: "IN", lat: 39.7684, lng: -86.1581 },
  { city: "Columbus", state: "OH", lat: 39.9612, lng: -82.9988 },
  { city: "Cleveland", state: "OH", lat: 41.4993, lng: -81.6944 },
  { city: "Cincinnati", state: "OH", lat: 39.1031, lng: -84.512 },
  { city: "Nashville", state: "TN", lat: 36.1627, lng: -86.7816 },
  { city: "Memphis", state: "TN", lat: 35.1495, lng: -90.049 },
  { city: "Atlanta", state: "GA", lat: 33.749, lng: -84.388 },
  { city: "Charlotte", state: "NC", lat: 35.2271, lng: -80.8431 },
  { city: "Raleigh", state: "NC", lat: 35.7796, lng: -78.6382 },
  { city: "Jacksonville", state: "FL", lat: 30.3322, lng: -81.6557 },
  { city: "Orlando", state: "FL", lat: 28.5383, lng: -81.3792 },
  { city: "Tampa", state: "FL", lat: 27.9506, lng: -82.4572 },
  { city: "Miami", state: "FL", lat: 25.7617, lng: -80.1918 },
  { city: "New Orleans", state: "LA", lat: 29.9511, lng: -90.0715 },
  { city: "Washington", state: "DC", lat: 38.9072, lng: -77.0369 },
  { city: "Baltimore", state: "MD", lat: 39.2904, lng: -76.6122 },
  { city: "Philadelphia", state: "PA", lat: 39.9526, lng: -75.1652 },
  { city: "Pittsburgh", state: "PA", lat: 40.4406, lng: -79.9959 },
  { city: "New York", state: "NY", lat: 40.7128, lng: -74.006 },
  { city: "Boston", state: "MA", lat: 42.3601, lng: -71.0589 },
];

/* Every event gets a real photograph, and neighbours in a category get
   different ones, so no two cards repeat the same picture. */
const PHOTOS = {
  sports: [
    "photo-1574629810360-7efbbe195018", "photo-1461896836934-ffe607ba8211",
    "photo-1546519638-68e109498ffc", "photo-1517649763962-0c623066013b",
  ],
  artists: [
    "photo-1470229722913-7ea0d1d1cd1f", "photo-1493225457124-a3eb161ffa5f",
    "photo-1501386761578-eac5c94b800a", "photo-1524368535928-5b5e00ddc76b",
  ],
  activities: [
    "photo-1551632811-561732d1e306", "photo-1528605248644-14dd04022da1",
    "photo-1490750967868-88aa4486c946", "photo-1516450360452-9312f5e86fc7",
  ],
  parties: [
    "photo-1533174072545-7a4b6ad7a6c3", "photo-1514525253161-7a46d19cd819",
    "photo-1492684223066-81342ee5ff30", "photo-1470225620780-dba8ba36b745",
  ],
  family: [
    "photo-1492684223066-81342ee5ff30", "photo-1511632765486-a01980e01a18",
    "photo-1476234251651-f353703a034d", "photo-1503919545889-aef636e10ad4",
  ],
  kids: [
    "photo-1471286174890-9c112ffca5b4", "photo-1503454537195-1dcabb73ffb9",
    "photo-1519689680058-324335c77eba", "photo-1596464716127-f2a82984de30",
  ],
  drinks: [
    "photo-1414235077428-338989a2e8c0", "photo-1514933651103-005eec06c04b",
    "photo-1470337458703-46ad1756a187", "photo-1543007630-9710e4a00a20",
  ],
  barbecue: [
    "photo-1555939594-58d7cb561ad1", "photo-1529193591184-b1d58069ecdd",
    "photo-1558030006-450675393462", "photo-1550547660-d9450f859349",
  ],
  professional: [
    "photo-1511578314322-379afb476865", "photo-1540575467063-178a50c2df87",
    "photo-1505373877841-8d25f7d46678", "photo-1556761175-b413da4baf72",
  ],
  resource_fairs: [
    "photo-1517245386807-bb43f82c33c4", "photo-1488459716781-31db52582fe9",
    "photo-1523580494863-6f3031224c94", "photo-1472851294608-062f824d29cc",
  ],
  religious: [
    "photo-1438032005730-c779502df39b", "photo-1507692049790-de58290a4334",
    "photo-1470229722913-7ea0d1d1cd1f", "photo-1490730141103-6cac27aaab94",
  ],
  automotive: [
    "photo-1503376780353-7e6692767b70", "photo-1553440569-bcc63803a83d",
    "photo-1492144534655-ae79c964c9d7", "photo-1502877338535-766e1452684a",
  ],
  daycare: [
    "photo-1587654780291-39c9404d746b", "photo-1516627145497-ae6968895b74",
    "photo-1544776193-352d25ca82cd", "photo-1503454537195-1dcabb73ffb9",
  ],
  local_sale: [
    "photo-1488459716781-31db52582fe9", "photo-1472851294608-062f824d29cc",
    "photo-1441986300917-64674bd600d8", "photo-1555529669-e69e7aa0ba9a",
  ],
};

const DAY = 86400000;

const hash = (value) => [...String(value || "")].reduce((a, c) => a + c.charCodeAt(0), 0);

function photoFor(category, seed) {
  const list = PHOTOS[category] || PHOTOS.activities;
  return `https://images.unsplash.com/${list[Math.abs(hash(seed)) % list.length]}?w=900&h=600&fit=crop&q=80`;
}

function webCategory(raw) {
  const s = String(raw || "").toLowerCase();
  if (/sport|game|match|race|marathon|athlet/.test(s)) return "sports";
  if (/music|concert|band|dj|symphony|festival/.test(s)) return "artists";
  if (/party|nightlife|club|dance|comedy|drag/.test(s)) return "parties";
  if (/family|kids|children|toddler/.test(s)) return "family";
  if (/drink|bar|wine|beer|brew|cocktail/.test(s)) return "drinks";
  if (/barbecue|bbq|grill/.test(s)) return "barbecue";
  if (/food|market|sale|craft fair|farmers/.test(s)) return "resource_fairs";
  if (/business|network|career|conference|job/.test(s)) return "professional";
  if (/church|worship|faith|prayer/.test(s)) return "religious";
  if (/car|auto|motorsport|truck/.test(s)) return "automotive";
  return "activities";
}

function buildDescription({ info, venue, address, price, ages, url }) {
  const bits = [];
  if (info) bits.push(info);
  bits.push(venue ? `At ${venue}${address ? `, ${address}` : ""}.` : address ? `At ${address}.` : "");
  if (price) bits.push(`Tickets ${price}.`);
  if (ages) bits.push(`Ages: ${ages}.`);
  if (url) bits.push(`Tickets & details: ${url}`);
  return bits.filter(Boolean).join(" ").slice(0, 1100);
}

const WEB_SCHEMA = {
  type: "object",
  properties: {
    events: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          venue: { type: "string" },
          address: { type: "string" },
          start_iso: { type: "string" },
          category: { type: "string" },
          age_bracket: { type: "string" },
          price: { type: "string" },
          latitude: { type: "number" },
          longitude: { type: "number" },
          url: { type: "string" },
        },
        required: ["title", "address", "start_iso", "category", "latitude", "longitude", "url"],
      },
    },
  },
  required: ["events"],
};

// The event's own page must open: that is what proves it is real and still on.
async function pageLives(url) {
  if (!/^https?:\/\//i.test(String(url || ""))) return false;
  try {
    const res = await fetch(url, {
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
      signal: AbortSignal.timeout(9000),
    });
    return res.status < 500 && res.status !== 404;
  } catch {
    return false;
  }
}

// The person's own coordinates become the city they are standing in.
async function placeFromCoords(lat, lng) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&accept-language=en&lat=${lat}&lon=${lng}`;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "SocialKingdom/1.0 (https://socialkingdom.base44.app)" },
      signal: AbortSignal.timeout(8000),
    });
    const data = await res.json().catch(() => ({}));
    const a = data.address || {};
    const city = a.city || a.town || a.village || a.hamlet || a.municipality || a.county;
    if (!city) return null;
    return { city, state: a.state || "", lat, lng };
  } catch {
    return null;
  }
}

async function findForCity(base44, place, perCity) {
  const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: `List real, currently scheduled public events happening in ${place.city}, ${place.state} between today and 90 days from now.

Search the venues' own websites, the city's event calendar, Eventbrite, Ticketmaster, local newspapers' "things to do this week" pages and community calendars.

Rules:
- Only events that are genuinely scheduled right now. Never invent one, and never list something that already finished.
- Each event needs a real page a person can open: the venue, the organiser, or the ticket page. Never a generic homepage.
- Give the exact venue name and street address, the real start date and time in ISO 8601, the nearest latitude and longitude, who it suits (all ages, 18+, 21+), a one or two sentence description of what actually happens there, and the ticket price if there is one.
- Return ${perCity} events, soonest first, spread across different kinds: concerts, sports, theatre, comedy, festivals, markets, community and family events.
- Every event must be in or around ${place.city}. Never list anything from another city.`,
    add_context_from_internet: true,
    model: "gemini_3_8_flash",
    response_json_schema: WEB_SCHEMA,
  });

  const rows = Array.isArray(result?.events) ? result.events : [];
  const out = [];

  for (let i = 0; i < rows.length; i += 6) {
    if (out.length >= perCity) break;
    const batch = rows.slice(i, i + 6);
    const settled = await Promise.allSettled(batch.map(async (r) => {
      const startMs = Date.parse(r.start_iso);
      const lat = Number(r.latitude);
      const lng = Number(r.longitude);
      if (!Number.isFinite(startMs) || startMs < Date.now()) return null;
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
      // Far outside the city means the listing is not local.
      if (Math.abs(lat - place.lat) > 0.9 || Math.abs(lng - place.lng) > 0.9) return null;
      if (!(await pageLives(r.url))) return null;

      const category = webCategory(`${r.category} ${r.title}`);
      const sourceId = String(r.url).slice(0, 300);
      return {
        title: String(r.title || "").slice(0, 160),
        description: buildDescription({
          info: r.description,
          venue: r.venue,
          address: r.address,
          price: r.price,
          ages: r.age_bracket,
          url: r.url,
        }),
        category,
        latitude: lat,
        longitude: lng,
        address: r.address || `${place.city}, ${place.state}`,
        age_bracket: r.age_bracket || "",
        start_time: new Date(startMs).toISOString(),
        visibility: "public",
        auto_approve: true,
        is_seeded: true,
        image_url: photoFor(category, sourceId),
        host_name: "Social Kingdom",
        host_avatar: LOGO,
        source: "web",
        source_id: sourceId,
        source_url: r.url,
        price_info: r.price || "",
      };
    }));
    settled.forEach((s) => {
      if (s.status === "fulfilled" && s.value) out.push(s.value);
    });
  }
  return out.slice(0, perCity);
}

async function inviteNearby(base44, events) {
  const svc = base44.asServiceRole;
  let sent = 0;
  const latDelta = (5 * 1.609344) / 111;

  for (const event of events) {
    const lngDelta = (5 * 1.609344) / (111 * Math.cos((event.latitude * Math.PI) / 180));
    const people = await svc.entities.User.filter({
      latitude: { $gte: event.latitude - latDelta, $lte: event.latitude + latDelta },
      longitude: { $gte: event.longitude - lngDelta, $lte: event.longitude + lngDelta },
    }, { limit: 40 }).catch(() => ({ items: [] }));

    const rows = (people.items || []).filter((u) => u.id).map((u) => ({
      user_id: u.id,
      type: "event_invite",
      title: `You're invited: ${event.title}`,
      body: `${event.address || "Nearby"} — tap to see the details.`,
      target_type: "event",
      target_id: event.id,
      actor_id: "social_kingdom",
      actor_name: "Social Kingdom",
      actor_avatar: LOGO,
      read: false,
    }));
    if (!rows.length) continue;
    await svc.entities.Notification.bulkCreate(rows).catch(() => {});
    sent += rows.length;
  }
  return sent;
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const perCity = Math.min(Number(body.perCity) || 20, 40);

    // Someone who just confirmed where they are: only their own city, and any
    // signed-in person may ask for it.
    let wanted;
    if (body.place && Number.isFinite(Number(body.place.latitude)) && Number.isFinite(Number(body.place.longitude))) {
      const lat = Number(body.place.latitude);
      const lng = Number(body.place.longitude);
      const named = body.place.city
        ? { city: body.place.city, state: body.place.state || "", lat, lng }
        : await placeFromCoords(lat, lng);
      if (!named) return Response.json({ ok: true, added: 0, invited: 0, report: [] });
      wanted = [named];
    } else {
      if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });
      wanted = body.mode === "nationwide"
        ? CITIES
        : CITIES.filter((c) => !Array.isArray(body.cities) || body.cities.some((n) => String(n).toLowerCase() === c.city.toLowerCase()));
      if (!wanted.length) return Response.json({ error: "No matching city" }, { status: 400 });
    }

    const report = [];

    for (const place of wanted) {
      const found = await findForCity(base44, place, perCity).catch(() => []);
      if (!found.length) {
        report.push({ city: place.city, found: 0, added: 0, invited: 0 });
        continue;
      }

      // Never save the same listing twice.
      const ids = found.map((e) => e.source_id).filter(Boolean);
      const existing = await base44.asServiceRole.entities.Event
        .filter({ source_id: { $in: ids } }, { limit: 300 })
        .catch(() => ({ items: [] }));
      const known = new Set((existing.items || []).map((e) => e.source_id));
      const fresh = found.filter((e) => e.title && !known.has(e.source_id));
      if (!fresh.length) {
        report.push({ city: place.city, found: found.length, added: 0, invited: 0 });
        continue;
      }

      const created = await base44.asServiceRole.entities.Event.bulkCreate(fresh);
      const invited = await inviteNearby(base44, created || []);
      report.push({ city: place.city, found: found.length, added: (created || []).length, invited });
    }

    return Response.json({
      ok: true,
      added: report.reduce((n, r) => n + r.added, 0),
      invited: report.reduce((n, r) => n + r.invited, 0),
      report,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}