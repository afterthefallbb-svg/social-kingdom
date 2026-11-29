import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Creator-only numbers behind the eye toggle: how much of the app is seen,
// how many people arrive and leave, and how the walkthrough is treated.
const cleanPath = (value) => (typeof value === 'string' && value.trim() ? value.trim() : '');

// The map and the social hub are the two front doors worth telling apart.
// The hub became the front page on 29 Nov 2026; before that "/" was the map,
// so older records are still counted as map visits.
const HUB_LAUNCH = Date.parse('2026-11-29T00:00:00Z');

const zoneOf = (path, createdAt) => {
  if (path === '/map') return 'map';
  if (path === '/browse') return 'hub';
  if (path === '/') return createdAt && Date.parse(createdAt) < HUB_LAUNCH ? 'map' : 'hub';
  return path ? 'other' : 'unknown';
};

const labelOf = (path, createdAt) => {
  const zone = zoneOf(path, createdAt);
  if (zone === 'map') return 'Event map';
  if (zone === 'hub') return 'Social hub';
  return path || 'Unknown';
};

const tally = (counts) => Object.entries(counts)
  .map(([label, count]) => ({ label, count }))
  .sort((a, b) => b.count - a.count)
  .slice(0, 8);

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const base = base44.asServiceRole;
    const [page, accounts] = await Promise.all([
      base.entities.AppView.list({ sort: '-last_seen', limit: 2000 }).catch(() => ({ items: [] })),
      base.entities.User.list().catch(() => []),
    ]);
    const records = page.items || [];

    let totalViews = 0;
    let playTaps = 0;
    let appOpens = 0;
    let signedIn = 0;
    let tourWatched = 0;
    let tourSkipped = 0;
    const entryCounts = {};
    const exitCounts = {};
    const sourceCounts = {};
    const leaving = { map_map: 0, hub_hub: 0, map_other: 0, hub_other: 0 };

    for (const row of records) {
      totalViews += row.views || 0;
      playTaps += row.play_taps || 0;
      if (row.platform === 'android') appOpens += 1;
      if (row.user_id) signedIn += 1;
      if (row.tour === 'watched') tourWatched += 1;
      else if (row.tour === 'skipped') tourSkipped += 1;

      const entry = cleanPath(row.entry_path);
      const exit = cleanPath(row.exit_path) || cleanPath(row.last_path);
      const source = cleanPath(row.referrer) || 'direct';
      const when = row.created_date;

      if (entry) {
        const key = labelOf(entry, when);
        entryCounts[key] = (entryCounts[key] || 0) + 1;
      }
      if (exit) {
        const key = labelOf(exit, when);
        exitCounts[key] = (exitCounts[key] || 0) + 1;
      }
      sourceCounts[source] = (sourceCounts[source] || 0) + 1;

      const from = zoneOf(entry, when);
      const to = zoneOf(exit, when);
      if (from === 'map') leaving[to === 'map' ? 'map_map' : 'map_other'] += 1;
      else if (from === 'hub') leaving[to === 'hub' ? 'hub_hub' : 'hub_other'] += 1;
    }

    const visitors = records.length;
    const recent = records.slice(0, 12).map((row) => ({
      path: cleanPath(row.exit_path) || cleanPath(row.last_path) || '/',
      source: cleanPath(row.referrer) || 'direct',
      signed_in: Boolean(row.user_id),
      at: row.last_seen || row.created_date || null,
    }));

    return Response.json({
      total_views: totalViews,
      visitors,
      signups: accounts.length,
      total_accounts: accounts.length,
      downloads: { play_taps: playTaps, app_opens: appOpens },
      guests: Math.max(0, visitors - signedIn),
      signed_in_visitors: signedIn,
      tour: { watched: tourWatched, skipped: tourSkipped, total: tourWatched + tourSkipped },
      leaving,
      entries: tally(entryCounts),
      exits: tally(exitCounts),
      sources: tally(sourceCounts),
      recent,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}