import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Accounts that came back after signing up, each counted exactly once.
// DailyVisit holds one row per signed-in person per day, so a person's set of
// visit days is all it takes to answer all three questions.
const DAY_MS = 24 * 60 * 60 * 1000;

const dayNumber = (value) => {
  const parsed = Date.parse(`${value}T00:00:00Z`);
  return Number.isNaN(parsed) ? null : Math.floor(parsed / DAY_MS);
};

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    // Every recorded signed-in day, grouped by account.
    const byUser = new Map();
    // The first day any visit was ever recorded. Nothing before it is known, so
    // no account's 7-day or 30-day window can be judged if it started earlier.
    let earliest = null;
    let cursor;
    for (let guard = 0; guard < 60; guard += 1) {
      const page = await base44.asServiceRole.entities.DailyVisit.filter({}, { limit: 1000, cursor });
      const items = page?.items || [];
      for (const row of items) {
        if (!row.user_id || !row.day) continue;
        const day = dayNumber(row.day);
        if (day === null) continue;
        if (earliest === null || day < earliest) earliest = day;
        const days = byUser.get(row.user_id) || new Set();
        days.add(day);
        byUser.set(row.user_id, days);
      }
      if (!page?.has_more || !page?.next_cursor) break;
      cursor = page.next_cursor;
    }

    const accounts = await base44.asServiceRole.entities.User.list();
    const today = Math.floor(Date.now() / DAY_MS);
    const lastComplete = today - 1;
    const since = earliest ?? today;

    let eligible7 = 0;
    let returned7 = 0;
    let eligible30 = 0;
    let returned30 = 0;
    let perfect = 0;
    let activeToday = 0;

    for (const account of accounts) {
      if (!account.created_date) continue;
      const signup = Math.floor(Date.parse(account.created_date) / DAY_MS);
      if (Number.isNaN(signup)) continue;
      const days = byUser.get(account.id) || new Set();
      const age = today - signup;

      // Only accounts whose 7th (or 30th) day falls inside the recorded period
      // can be judged at all; older ones were never recorded, so counting them
      // as "did not return" would be a lie.
      if (age >= 7 && signup + 7 >= since) {
        eligible7 += 1;
        if ([...days].some((day) => day >= signup + 7)) returned7 += 1;
      }
      if (age >= 30 && signup + 30 >= since) {
        eligible30 += 1;
        if ([...days].some((day) => day >= signup + 30)) returned30 += 1;
      }
      if (days.has(today)) activeToday += 1;

      // Never missed a day: every day from the day they signed up through
      // yesterday is on record (today counts once they open it).
      const streakStart = Math.max(signup, since);
      if (lastComplete >= streakStart) {
        let unbroken = true;
        for (let day = streakStart; day <= lastComplete; day += 1) {
          if (!days.has(day)) {
            unbroken = false;
            break;
          }
        }
        if (unbroken) perfect += 1;
      }
    }

    return Response.json({
      accounts: accounts.length,
      tracking_since: earliest === null ? null : new Date(earliest * DAY_MS).toISOString().slice(0, 10),
      eligible_7: eligible7,
      returned_7: returned7,
      eligible_30: eligible30,
      returned_30: returned30,
      perfect,
      active_today: activeToday,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}