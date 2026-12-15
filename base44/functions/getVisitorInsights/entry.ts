import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Creator-only numbers behind the eye toggle: how many people the app reaches,
// how many of them sign up, and where the ones who never sign up leave.
const cleanPath = (value) => (typeof value === 'string' && value.trim() ? value.trim() : '');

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

const atOrAfter = (value, since) => Boolean(value) && Date.parse(value) >= since;

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    // The creator's own midnight, sent by the page, so "today" means their day.
    const body = await req.json().catch(() => ({}));
    const parsed = Date.parse(body?.since);
    const since = Number.isFinite(parsed) ? parsed : Date.now() - 24 * 60 * 60 * 1000;
    // The creator's own calendar days, sent by the page.
    const dayOf = (value) => (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '');
    const day = dayOf(body?.day);
    const sinceDay = dayOf(body?.since_day) || day;

    const base = base44.asServiceRole;
    const [page, accounts, visitorCount, viewAgg, signedInToday, signedInDays] = await Promise.all([
      base.entities.AppView.list({ sort: '-last_seen', limit: 2000 }).catch(() => ({ items: [] })),
      base.entities.User.list().catch(() => []),
      base.entities.AppView.count().catch(() => 0),
      base.entities.AppView.aggregate({ query: {}, sum: ['views'] }).catch(() => ({ rows: [] })),
      day ? base.entities.DailyVisit.count({ day }).catch(() => 0) : 0,
      sinceDay
        ? base.entities.DailyVisit.aggregate({ query: { day: { $gte: sinceDay } }, groupBy: 'day', count: true })
          .catch(() => ({ rows: [] }))
        : { rows: [] },
    ]);
    const records = page.items || [];

    let totalViews = 0;
    let playTaps = 0;
    let appOpens = 0;
    let playTapsToday = 0;
    let appOpensToday = 0;
    let signedIn = 0;
    let tourWatched = 0;
    let tourSkipped = 0;
    // Where people stopped: the last control they pressed, grouped by what it
    // was and which page it was on.
    const stopped = {
      uninstalled: new Map(),
      gone_quiet: new Map(),
      never_installed: new Map(),
    };
    const stoppedPeople = { uninstalled: 0, gone_quiet: 0, never_installed: 0 };
    const now = Date.now();
    const DAY = 24 * 60 * 60 * 1000;
    const exitCounts = {};
    const guestExitCounts = {};
    const sourceCounts = {};

    for (const row of records) {
      totalViews += row.views || 0;
      playTaps += row.play_taps || 0;
      if (row.platform === 'android') appOpens += 1;
      if (atOrAfter(row.last_play_tap, since)) playTapsToday += 1;
      if (atOrAfter(row.last_app_open, since)) appOpensToday += 1;
      if (row.user_id) signedIn += 1;
      if (row.tour === 'watched') tourWatched += 1;
      else if (row.tour === 'skipped') tourSkipped += 1;

      const exit = cleanPath(row.exit_path) || cleanPath(row.last_path);
      const source = cleanPath(row.referrer) || 'direct';

      if (exit) {
        const key = labelOf(exit, row.created_date);
        exitCounts[key] = (exitCounts[key] || 0) + 1;
        // The pages a visitor who never created an account left from.
        if (!row.user_id) guestExitCounts[key] = (guestExitCounts[key] || 0) + 1;
      }
      sourceCounts[source] = (sourceCounts[source] || 0) + 1;

      // The last control they pressed, filed under why they stopped.
      const action = cleanPath(row.last_action);
      const lastSeenAt = row.last_seen ? Date.parse(row.last_seen) : 0;
      if (action && lastSeenAt) {
        const quietDays = (now - lastSeenAt) / DAY;
        const openedInstalled = row.platform === 'android' || Boolean(row.last_app_open);
        const bucket = openedInstalled
          ? quietDays >= 30
            ? 'uninstalled'
            : quietDays >= 7
              ? 'gone_quiet'
              : ''
          : quietDays >= 1
            ? 'never_installed'
            : '';
        if (bucket) {
          const page = labelOf(cleanPath(row.last_action_path) || exit, row.created_date);
          const key = `${action}\u0000${page}`;
          stopped[bucket].set(key, (stopped[bucket].get(key) || 0) + 1);
          stoppedPeople[bucket] += 1;
        }
      }
    }

    const topActions = (map) =>
      [...map.entries()]
        .map(([key, count]) => {
          const [label, page] = key.split('\u0000');
          return { label, page, count };
        })
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);

    // Totals cover every record, not just the newest 2,000 read for the lists.
    const visitors = visitorCount || records.length;
    const summedViews = (viewAgg.rows || [])[0]?.sum_views || 0;
    const signupsToday = accounts.filter((account) => atOrAfter(account.created_date, since)).length;
    const recent = records.slice(0, 12).map((row) => ({
      path: cleanPath(row.exit_path) || cleanPath(row.last_path) || '/',
      source: cleanPath(row.referrer) || 'direct',
      signed_in: Boolean(row.user_id),
      at: row.last_seen || row.created_date || null,
    }));

    return Response.json({
      total_views: summedViews || totalViews,
      visitors,
      signups: accounts.length,
      users_total: accounts.length,
      signups_today: signupsToday,
      // Not downloads: the only two signals the app itself can see.
      play_taps: playTaps,
      app_opens: appOpens,
      play_taps_today: playTapsToday,
      app_opens_today: appOpensToday,
      guests: Math.max(0, visitors - signedIn),
      signed_in_visitors: signedIn,
      // Signed-up people who opened the app, counted per person per day.
      signed_in_today: signedInToday,
      signed_in_days: (signedInDays.rows || [])
        .map((row) => ({ day: row.day, count: row.count }))
        .sort((a, b) => (a.day < b.day ? 1 : -1)),
      tour: { watched: tourWatched, skipped: tourSkipped, total: tourWatched + tourSkipped },
      exits: tally(exitCounts),
      guest_exits: tally(guestExitCounts),
      sources: tally(sourceCounts),
      // The exact control each group last pressed, and the page it was on.
      last_actions: {
        uninstalled: { people: stoppedPeople.uninstalled, actions: topActions(stopped.uninstalled) },
        gone_quiet: { people: stoppedPeople.gone_quiet, actions: topActions(stopped.gone_quiet) },
        never_installed: { people: stoppedPeople.never_installed, actions: topActions(stopped.never_installed) },
      },
      recent,
      since: new Date(since).toISOString(),
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}