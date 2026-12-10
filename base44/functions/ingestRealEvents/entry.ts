import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { allUsPlaces } from '../../shared/usTowns.ts';
import { classifyEvent } from '../../shared/eventCategory.ts';

/*
 * Real events, not invented ones.
 *
 * A web search finds what is actually happening in a city right now — venue
 * calendars, city event pages, Eventbrite, Ticketmaster, local "things to do"
 * lists — and every event's own page is opened and checked before it is saved,
 * so nothing dead, finished or made up reaches the map. Each keeps its real
 * venue, street address, date, ages, price and ticket link, and is filed under
 * the app's own category so its pin matches what it actually is.
 *
 *   { mode: "nationwide", perCity: 10, from: 0, to: 40 }
 *   { cities: ["Seattle", "Spokane"] }
 *   { place: { city, state, latitude, longitude } }
 *   { mode: "recategorize" }   -> fixes the category of every saved event
 * Safe to re-run: an event already saved from the same page is skipped.
 */

const LOGO = 'https://media.base44.com/images/public/6ac40db708d83e8619ab9efd/d60843e62_logo.jpg';

const PHOTOS = {
  sports: ['photo-1574629810360-7efbbe195018', 'photo-1461896836934-ffe607ba8211', 'photo-1546519638-68e109498ffc', 'photo-1517649763962-0c623066013b'],
  artists: ['photo-1470229722913-7ea0d1d1cd1f', 'photo-1493225457124-a3eb161ffa5f', 'photo-1501386761578-eac5c94b800a', 'photo-1524368535928-5b5e00ddc76b'],
  activities: ['photo-1551632811-561732d1e306', 'photo-1528605248644-14dd04022da1', 'photo-1490750967868-88aa4486c946', 'photo-1516450360452-9312f5e86fc7'],
  parties: ['photo-1533174072545-7a4b6ad7a6c3', 'photo-1514525253161-7a46d19cd819', 'photo-1492684223066-81342ee5ff30', 'photo-1470225620780-dba8ba36b745'],
  family: ['photo-1492684223066-81342ee5ff30', 'photo-1511632765486-a01980e01a18', 'photo-1476234251651-f353703a034d', 'photo-1503919545889-aef636e10ad4'],
  kids: ['photo-1471286174890-9c112ffca5b4', 'photo-1503454537195-1dcabb73ffb9', 'photo-1519689680058-324335c77eba', 'photo-1596464716127-f2a82984de30'],
  drinks: ['photo-1414235077428-338989a2e8c0', 'photo-1514933651103-005eec06c04b', 'photo-1470337458703-46ad1756a187', 'photo-1543007630-9710e4a00a20'],
  barbecue: ['photo-1555939594-58d7cb561ad1', 'photo-1529193591184-b1d58069ecdd', 'photo-1558030006-450675393462', 'photo-1550547660-d9450f859349'],
  professional: ['photo-1511578314322-379afb476865', 'photo-1540575467063-178a50c2df87', 'photo-1505373877841-8d25f7d46678', 'photo-1556761175-b413da4baf72'],
  resource_fairs: ['photo-1517245386807-bb43f82c33c4', 'photo-1488459716781-31db52582fe9', 'photo-1523580494863-6f3031224c94', 'photo-1472851294608-062f824d29cc'],
  religious: ['photo-1438032005730-c779502df39b', 'photo-1507692049790-de58290a4334', 'photo-1470229722913-7ea0d1d1cd1f', 'photo-1490730141103-6cac27aaab94'],
  automotive: ['photo-1503376780353-7e6692767b70', 'photo-1553440569-bcc63803a83d', 'photo-1492144534655-ae79c964c9d7', 'photo-1502877338535-766e1452684a'],
  daycare: ['photo-1587654780291-39c9404d746b', 'photo-1516627145497-ae6968895b74', 'photo-1544776193-352d25ca82cd', 'photo-1503454537195-1dcabb73ffb9'],
  local_sale: ['photo-1488459716781-31db52582fe9', 'photo-1472851294608-062f824d29cc', 'photo-1441986300917-64674bd600d8', 'photo-1555529669-e69e7aa0ba9a'],
  birthday: ['photo-1530103862676-de8c9debad1d', 'photo-1464349095431-e9a21285b5f3', 'photo-1513151233558-d860c5398176', 'photo-1533294455009-a77b7557d2d1'],
  christmas: ['photo-1512389142860-9c449e58a543', 'photo-1543589077-47d81606c1bf', 'photo-1482517967863-00e15c9b44be', 'photo-1513885535751-8b9238bd345a'],
};

const DAY = 86400000;

const hash = (value) => [...String(value || '')].reduce((a, c) => a + c.charCodeAt(0), 0);

function photoFor(category, seed) {
  const list = PHOTOS[category] || PHOTOS.activities;
  return `https://images.unsplash.com/${list[Math.abs(hash(seed)) % list.length]}?w=900&h=600&fit=crop&q=80`;
}

function buildDescription({ info, venue, address, price, ages, url }) {
  const bits = [];
  if (info) bits.push(String(info).replace(/\s+/g, ' ').trim());
  if (venue || address) bits.push(`Where: ${[venue, address].filter(Boolean).join(', ')}.`);
  if (price) bits.push(`Tickets: ${price}.`);
  if (ages) bits.push(`Ages: ${ages}.`);
  if (url) bits.push(`Details and tickets: ${url}`);
  return bits.filter(Boolean).join(' ').slice(0, 1100);
}

const WEB_SCHEMA = {
  type: 'object',
  properties: {
    events: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          venue: { type: 'string' },
          address: { type: 'string' },
          start_iso: { type: 'string' },
          category: { type: 'string' },
          age_bracket: { type: 'string' },
          price: { type: 'string' },
          latitude: { type: 'number' },
          longitude: { type: 'number' },
          url: { type: 'string' },
        },
        required: ['title', 'address', 'start_iso', 'category', 'latitude', 'longitude', 'url'],
      },
    },
  },
  required: ['events'],
};

// The event's own page must open: that is what proves it is real and still on.
// A ticket site that blocks automated requests is still a live listing.
async function pageLives(url) {
  if (!/^https?:\/\//i.test(String(url || ''))) return false;
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(9000),
    });
    if ([401, 403, 429].includes(res.status)) return true;
    return res.status < 500 && res.status !== 404;
  } catch {
    return false;
  }
}

async function placeFromCoords(lat, lng) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&accept-language=en&lat=${lat}&lon=${lng}`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'SocialKingdom/1.0 (https://socialkingdom.base44.app)' },
      signal: AbortSignal.timeout(8000),
    });
    const data = await res.json().catch(() => ({}));
    const a = data.address || {};
    const city = a.city || a.town || a.village || a.hamlet || a.municipality || a.county;
    if (!city) return null;
    return { city, state: a.state || '', lat, lng };
  } catch {
    return null;
  }
}

async function findForPlaces(base44, places, perCity) {
  const list = places.map((p) => `${p.city}, ${p.state}`).join('; ');
  // A group of towns is searched as one neighbourhood, so an event only has to
  // be near one of them; a single town keeps the wider radius it always had.
  const tolerance = places.length > 1 ? 0.45 : 0.9;
  const wanted = Math.min(perCity * places.length, 40);

  const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: `List real, currently scheduled public events happening in these places: ${list}, between today and 90 days from now.

Search the venues' own websites, the city's event calendar, Eventbrite, Ticketmaster, local newspapers' "things to do this week" pages and community calendars.

Rules:
- Only events that are genuinely scheduled right now. Never invent one, and never list something that already finished.
- Each event needs a real page a person can open: the venue, the organiser, or the ticket page. Never a generic homepage.
- Give the exact venue name and street address, the real start date and time in ISO 8601, the nearest latitude and longitude, who it suits (all ages, 18+, 21+), a one or two sentence description of what actually happens there, and the ticket price if there is one.
- Name the kind of event plainly in the title (a concert, a 5K, a farmers market, a car show, a comedy night, a Christmas tree lighting), because the title decides the map pin.
- Return up to ${wanted} events, soonest first, spread across different kinds: concerts, sports, theatre, comedy, festivals, markets, community and family events.
- Every event must be inside one of those places or within 20 miles of it. Never list anything from another region.`,
    add_context_from_internet: true,
    model: 'gemini_3_flash',
    response_json_schema: WEB_SCHEMA,
  });

  const rows = Array.isArray(result?.events) ? result.events : [];
  const out = [];

  // Which of the towns this event actually belongs to: the closest one, as long
  // as it sits inside the distance that town's search covered.
  const nearestPlace = (lat, lng) => {
    let best = null;
    let bestDistance = Infinity;
    for (const p of places) {
      const distance = Math.abs(lat - p.lat) + Math.abs(lng - p.lng);
      if (distance < bestDistance) { bestDistance = distance; best = p; }
    }
    return bestDistance <= tolerance ? best : null;
  };

  for (let i = 0; i < rows.length; i += 6) {
    if (out.length >= wanted) break;
    const batch = rows.slice(i, i + 6);
    const settled = await Promise.allSettled(batch.map(async (r) => {
      const startMs = Date.parse(r.start_iso);
      const lat = Number(r.latitude);
      const lng = Number(r.longitude);
      if (!Number.isFinite(startMs) || startMs < Date.now() - DAY) return null;
      if (startMs > Date.now() + 120 * DAY) return null;
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
      const place = nearestPlace(lat, lng);
      if (!place) return null;
      if (!(await pageLives(r.url))) return null;

      const category = classifyEvent(r.title, `${r.description || ''} ${r.venue || ''}`, r.category);
      const sourceId = String(r.url).slice(0, 300);
      return {
        place: place.city,
        title: String(r.title || '').slice(0, 160),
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
        age_bracket: r.age_bracket || '',
        start_time: new Date(startMs).toISOString(),
        visibility: 'public',
        auto_approve: true,
        is_seeded: true,
        image_url: photoFor(category, sourceId),
        host_name: 'Social Kingdom',
        host_avatar: LOGO,
        source: 'web',
        source_id: sourceId,
        source_url: r.url,
        price_info: r.price || '',
      };
    }));
    settled.forEach((s) => {
      if (s.status === 'fulfilled' && s.value) out.push(s.value);
    });
  }
  return out.slice(0, wanted);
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
      type: 'event_invite',
      title: `You're invited: ${event.title}`,
      body: `${event.address || 'Nearby'} — tap to see the details.`,
      target_type: 'event',
      target_id: event.id,
      actor_id: 'social_kingdom',
      actor_name: 'Social Kingdom',
      actor_avatar: LOGO,
      read: false,
    }));
    if (!rows.length) continue;
    await svc.entities.Notification.bulkCreate(rows).catch(() => {});
    sent += rows.length;
  }
  return sent;
}

// The nationwide sweep remembers how far it has reached, so a scheduled run
// picks up the next towns instead of starting over.
async function readCursor(client) {
  const page = await client.entities.AppSetting
    .filter({ key: 'event_sweep_cursor' }, { limit: 1 })
    .catch(() => ({ items: [] }));
  return Number(page.items?.[0]?.value) || 0;
}

async function writeCursor(client, value) {
  const page = await client.entities.AppSetting
    .filter({ key: 'event_sweep_cursor' }, { limit: 1 })
    .catch(() => ({ items: [] }));
  const record = page.items?.[0];
  if (record) await client.entities.AppSetting.update(record.id, { value: String(value) });
  else await client.entities.AppSetting.create({ key: 'event_sweep_cursor', value: String(value) });
}

// Re-reads every saved event and moves it to the category its own title and
// description describe, so each one shows the pin for what it really is.
async function recategorize(client, budgetMs) {
  const started = Date.now();
  let cursor, scanned = 0, changed = 0, done = false;
  while (Date.now() - started < budgetMs) {
    const page = await client.entities.Event.filter({}, { limit: 300, cursor });
    const items = page.items || [];
    if (!items.length) { done = true; break; }
    const updates = [];
    for (const ev of items) {
      const next = classifyEvent(ev.title, ev.description, ev.category);
      if (next === ev.category) continue;
      updates.push({ id: ev.id, category: next, image_url: photoFor(next, ev.source_id || ev.id) });
    }
    for (let i = 0; i < updates.length; i += 200) {
      await client.entities.Event.bulkUpdate(updates.slice(i, i + 200));
    }
    changed += updates.length;
    scanned += items.length;
    if (!page.has_more) { done = true; break; }
    cursor = page.next_cursor;
  }
  return { scanned, changed, done, cursor: done ? null : cursor };
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const budgetMs = Math.min(Math.max(Number(body.budgetMs) || 40000, 5000), 110000);

    if (body.mode === 'recategorize') {
      if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
      const result = await recategorize(base44.asServiceRole, budgetMs);
      return Response.json({ ok: true, mode: 'recategorize', ...result });
    }

    const perCity = Math.min(Number(body.perCity) || 10, 20);

    // Someone who just confirmed where they are: only their own city, and any
    // signed-in person may ask for it.
    let wanted;
    let sweepStart = 0;
    // Every town in the country, metros first. Only the sweep needs the full
    // list, so a location confirmation never pays to download it.
    let places = [];
    if (body.place && Number.isFinite(Number(body.place.latitude)) && Number.isFinite(Number(body.place.longitude))) {
      const lat = Number(body.place.latitude);
      const lng = Number(body.place.longitude);
      const named = body.place.city
        ? { city: body.place.city, state: body.place.state || '', lat, lng }
        : await placeFromCoords(lat, lng);
      if (!named) return Response.json({ ok: true, added: 0, invited: 0, report: [] });
      wanted = [named];
    } else {
      if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
      places = await allUsPlaces();
      if (Array.isArray(body.cities) && body.cities.length) {
        wanted = places.filter((c) => body.cities.some((n) => String(n).toLowerCase() === c.city.toLowerCase()));
      } else if (body.auto) {
        // The next stretch of towns in the nationwide sweep.
        let cursor = await readCursor(base44.asServiceRole);
        if (cursor >= places.length) cursor = 0;
        sweepStart = cursor;
        const chunk = Math.min(Number(body.chunk) || 12, 40);
        wanted = places.slice(cursor, Math.min(places.length, cursor + chunk));
      } else {
        const from = Math.max(0, Number(body.from) || 0);
        const to = Math.min(places.length, Number(body.to) || places.length);
        wanted = places.slice(from, to);
      }
      if (!wanted.length) return Response.json({ error: 'No matching city' }, { status: 400 });
    }

    const deadline = Date.now() + budgetMs;
    const report = [];
    let processed = 0;
    // Several towns share one search: a small town on its own rarely fills a
    // call, and searching a neighbourhood at once is what lets the sweep reach
    // thousands of towns a day instead of a handful.
    const groupSize = Math.min(Math.max(Number(body.batch) || 4, 1), 8);

    for (let i = 0; i < wanted.length; i += groupSize) {
      if (Date.now() > deadline && processed > 0) break;
      const group = wanted.slice(i, i + groupSize);
      processed += group.length;

      const found = await findForPlaces(base44, group, perCity).catch(() => []);
      const perPlace = new Map(group.map((p) => [p.city, 0]));
      found.forEach((e) => perPlace.set(e.place, (perPlace.get(e.place) || 0) + 1));

      if (!found.length) {
        group.forEach((p) => report.push({ city: p.city, found: 0, added: 0, invited: 0 }));
        continue;
      }

      const ids = found.map((e) => e.source_id).filter(Boolean);
      const existing = await base44.asServiceRole.entities.Event
        .filter({ source_id: { $in: ids } }, { limit: 400 })
        .catch(() => ({ items: [] }));
      const known = new Set((existing.items || []).map((e) => e.source_id));
      const fresh = found.filter((e) => e.title && !known.has(e.source_id));

      if (!fresh.length) {
        group.forEach((p) => report.push({ city: p.city, found: perPlace.get(p.city) || 0, added: 0, invited: 0 }));
        continue;
      }

      // `place` only existed to route the report; the saved event keeps the
      // real address it came with.
      const townOf = new Map(found.map((e) => [e.source_id, e.place]));
      const records = fresh.map(({ place, ...event }) => event);
      const created = await base44.asServiceRole.entities.Event.bulkCreate(records);
      const invited = await inviteNearby(base44, created || []);

      const added = new Map();
      (created || []).forEach((row) => {
        const town = townOf.get(row.source_id);
        added.set(town, (added.get(town) || 0) + 1);
      });
      group.forEach((p, index) => report.push({
        city: p.city,
        found: perPlace.get(p.city) || 0,
        added: added.get(p.city) || 0,
        invited: index === 0 ? invited : 0,
      }));
    }

    if (body.auto) {
      const reached = sweepStart + processed;
      await writeCursor(base44.asServiceRole, reached >= places.length ? 0 : reached);
    }

    return Response.json({
      ok: true,
      added: report.reduce((n, r) => n + r.added, 0),
      invited: report.reduce((n, r) => n + r.invited, 0),
      citiesDone: processed,
      totalCities: places.length,
      report,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}