import { base44 } from "@/api/base44Client";

/* The creator's own numbers, read straight from the app's records.
   The analytics backend functions do the same sums; this is the fallback the
   eye panel uses when those functions can't be reached, so the creator always
   sees the numbers that are already recorded. Read-only: it never writes. */

const HUB_LAUNCH = Date.parse("2026-11-29T00:00:00Z");
const DAY_MS = 24 * 60 * 60 * 1000;
const cleanPath = (value) => (typeof value === "string" && value.trim() ? value.trim() : "");
const atOrAfter = (value, since) => Boolean(value) && Date.parse(value) >= since;

const zoneOf = (path, createdAt) => {
  if (path === "/map") return "map";
  if (path === "/browse") return "hub";
  if (path === "/") return createdAt && Date.parse(createdAt) < HUB_LAUNCH ? "map" : "hub";
  return path ? "other" : "unknown";
};

const labelOf = (path, createdAt) => {
  const zone = zoneOf(path, createdAt);
  if (zone === "map") return "Event map";
  if (zone === "hub") return "Social hub";
  return path || "Unknown";
};

const tally = (counts) =>
  Object.entries(counts)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

const topActions = (map) =>
  [...map.entries()]
    .map(([key, count]) => {
      const [label, page] = key.split("\u0000");
      return { label, page, count };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

const dayNumber = (value) => {
  const parsed = Date.parse(`${value}T00:00:00Z`);
  return Number.isNaN(parsed) ? null : Math.floor(parsed / DAY_MS);
};

async function readVisitRows() {
  const rows = [];
  let cursor;
  for (let guard = 0; guard < 60; guard += 1) {
    const options = cursor ? { limit: 1000, cursor } : { limit: 1000 };
    const page = await base44.entities.DailyVisit.filter({}, options).catch(() => null);
    const items = Array.isArray(page) ? page : page?.items || [];
    rows.push(...items);
    if (!page?.has_more || !page?.next_cursor) break;
    cursor = page.next_cursor;
  }
  return rows;
}

export async function loadLocalAnalytics({ since, day, since_day } = {}) {
  const sinceMs = Number.isFinite(Date.parse(since)) ? Date.parse(since) : Date.now() - DAY_MS;
  const dayKey = /^\d{4}-\d{2}-\d{2}$/.test(day || "") ? day : "";
  const sinceDay = /^\d{4}-\d{2}-\d{2}$/.test(since_day || "") ? since_day : dayKey;

  const [page, accountsRaw, visitorCount, viewAgg, visitRows] = await Promise.all([
    base44.entities.AppView.list({ sort: "-last_seen", limit: 2000 }).catch(() => ({ items: [] })),
    base44.entities.User.list().catch(() => []),
    base44.entities.AppView.count({}).catch(() => 0),
    base44.entities.AppView.aggregate({ query: {}, sum: ["views"] }).catch(() => ({ rows: [] })),
    readVisitRows(),
  ]);

  const records = Array.isArray(page) ? page : page?.items || [];
  const accounts = Array.isArray(accountsRaw) ? accountsRaw : accountsRaw?.items || [];

  let totalViews = 0;
  let playTaps = 0;
  let appOpens = 0;
  let playTapsToday = 0;
  let appOpensToday = 0;
  let signedIn = 0;
  let tourWatched = 0;
  let tourSkipped = 0;
  const stopped = { uninstalled: new Map(), gone_quiet: new Map(), never_installed: new Map() };
  const stoppedPeople = { uninstalled: 0, gone_quiet: 0, never_installed: 0 };
  const now = Date.now();
  const exitCounts = {};
  const guestExitCounts = {};
  const sourceCounts = {};

  for (const row of records) {
    totalViews += row.views || 0;
    playTaps += row.play_taps || 0;
    if (row.platform === "android") appOpens += 1;
    if (atOrAfter(row.last_play_tap, sinceMs)) playTapsToday += 1;
    if (atOrAfter(row.last_app_open, sinceMs)) appOpensToday += 1;
    if (row.user_id) signedIn += 1;
    if (row.tour === "watched") tourWatched += 1;
    else if (row.tour === "skipped") tourSkipped += 1;

    const exit = cleanPath(row.exit_path) || cleanPath(row.last_path);
    const source = cleanPath(row.referrer) || "direct";

    if (exit) {
      const key = labelOf(exit, row.created_date);
      exitCounts[key] = (exitCounts[key] || 0) + 1;
      if (!row.user_id) guestExitCounts[key] = (guestExitCounts[key] || 0) + 1;
    }
    sourceCounts[source] = (sourceCounts[source] || 0) + 1;

    const action = cleanPath(row.last_action);
    const lastSeenAt = row.last_seen ? Date.parse(row.last_seen) : 0;
    if (action && lastSeenAt) {
      const quietDays = (now - lastSeenAt) / DAY_MS;
      const openedInstalled = row.platform === "android" || Boolean(row.last_app_open);
      const bucket = openedInstalled
        ? quietDays >= 30
          ? "uninstalled"
          : quietDays >= 7
            ? "gone_quiet"
            : ""
        : quietDays >= 1
          ? "never_installed"
          : "";
      if (bucket) {
        const where = labelOf(cleanPath(row.last_action_path) || exit, row.created_date);
        const key = `${action}\u0000${where}`;
        stopped[bucket].set(key, (stopped[bucket].get(key) || 0) + 1);
        stoppedPeople[bucket] += 1;
      }
    }
  }

  const visitors = visitorCount || records.length;
  const summedViews = (viewAgg?.rows || [])[0]?.sum_views || 0;
  const signupsToday = accounts.filter((account) => atOrAfter(account.created_date, sinceMs)).length;
  const weekAgoMs = now - 7 * DAY_MS;
  const monthAgoMs = now - 30 * DAY_MS;

  // Signed-in people per day, straight from the recorded visits.
  const dayCounts = {};
  for (const row of visitRows) {
    if (!row?.day) continue;
    dayCounts[row.day] = (dayCounts[row.day] || 0) + 1;
  }
  const signedInToday = dayKey ? dayCounts[dayKey] || 0 : 0;
  const signedInDays = Object.entries(dayCounts)
    .filter(([key]) => !sinceDay || key >= sinceDay)
    .map(([key, count]) => ({ day: key, count }))
    .sort((a, b) => (a.day < b.day ? 1 : -1));

  // Retention: accounts that came back after 7 and after 30 days, each once.
  const byUser = new Map();
  let earliest = null;
  for (const row of visitRows) {
    if (!row?.user_id || !row?.day) continue;
    const day = dayNumber(row.day);
    if (day === null) continue;
    if (earliest === null || day < earliest) earliest = day;
    const days = byUser.get(row.user_id) || new Set();
    days.add(day);
    byUser.set(row.user_id, days);
  }
  const today = Math.floor(now / DAY_MS);
  const lastComplete = today - 1;
  const sinceDayNum = earliest ?? today;
  let eligible7 = 0;
  let returned7 = 0;
  let eligible30 = 0;
  let returned30 = 0;
  let perfect = 0;
  let activeToday = 0;

  for (const account of accounts) {
    if (!account?.created_date) continue;
    const signup = Math.floor(Date.parse(account.created_date) / DAY_MS);
    if (Number.isNaN(signup)) continue;
    const days = byUser.get(account.id) || new Set();
    const age = today - signup;

    if (age >= 7 && signup + 7 >= sinceDayNum) {
      eligible7 += 1;
      if ([...days].some((value) => value >= signup + 7)) returned7 += 1;
    }
    if (age >= 30 && signup + 30 >= sinceDayNum) {
      eligible30 += 1;
      if ([...days].some((value) => value >= signup + 30)) returned30 += 1;
    }
    if (days.has(today)) activeToday += 1;

    const streakStart = Math.max(signup, sinceDayNum);
    if (lastComplete >= streakStart) {
      let unbroken = true;
      for (let value = streakStart; value <= lastComplete; value += 1) {
        if (!days.has(value)) {
          unbroken = false;
          break;
        }
      }
      if (unbroken) perfect += 1;
    }
  }

  const data = {
    total_views: summedViews || totalViews,
    visitors,
    signups: accounts.length,
    users_total: accounts.length,
    signups_today: signupsToday,
    new_users_week: accounts.filter((account) => atOrAfter(account.created_date, weekAgoMs)).length,
    new_users_month: accounts.filter((account) => atOrAfter(account.created_date, monthAgoMs)).length,
    play_taps: playTaps,
    app_opens: appOpens,
    play_taps_today: playTapsToday,
    app_opens_today: appOpensToday,
    guests: Math.max(0, visitors - signedIn),
    signed_in_visitors: signedIn,
    signed_in_today: signedInToday,
    signed_in_days: signedInDays,
    tour: { watched: tourWatched, skipped: tourSkipped, total: tourWatched + tourSkipped },
    exits: tally(exitCounts),
    guest_exits: tally(guestExitCounts),
    sources: tally(sourceCounts),
    last_actions: {
      uninstalled: { people: stoppedPeople.uninstalled, actions: topActions(stopped.uninstalled) },
      gone_quiet: { people: stoppedPeople.gone_quiet, actions: topActions(stopped.gone_quiet) },
      never_installed: { people: stoppedPeople.never_installed, actions: topActions(stopped.never_installed) },
    },
    recent: records.slice(0, 12).map((row) => ({
      path: cleanPath(row.exit_path) || cleanPath(row.last_path) || "/",
      source: cleanPath(row.referrer) || "direct",
      signed_in: Boolean(row.user_id),
      at: row.last_seen || row.created_date || null,
    })),
    since: new Date(sinceMs).toISOString(),
  };

  const retention = {
    accounts: accounts.length,
    tracking_since: earliest === null ? null : new Date(earliest * DAY_MS).toISOString().slice(0, 10),
    eligible_7: eligible7,
    returned_7: returned7,
    eligible_30: eligible30,
    returned_30: returned30,
    perfect,
    active_today: activeToday,
  };

  return { data, retention };
}