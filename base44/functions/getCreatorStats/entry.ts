import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Creator-only dashboard numbers: how many people joined, how many visited and
// how many downloaded the app. Every figure is labelled on the page itself.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    // "Today" is the creator's own day: the page sends its midnight.
    const body = await req.json().catch(() => ({}));
    const parsed = Date.parse(body?.since);
    const since = Number.isFinite(parsed) ? parsed : Date.now() - 24 * 60 * 60 * 1000;
    const sinceISO = new Date(since).toISOString();

    const views = base44.asServiceRole.entities.AppView;
    const [users, visitors, viewAgg, appOpens, tapsToday, opensToday] = await Promise.all([
      base44.asServiceRole.entities.User.list(),
      views.count(),
      views.aggregate({ query: {}, sum: ['views', 'play_taps'] }).catch(() => ({ rows: [] })),
      views.count({ platform: 'android' }).catch(() => 0),
      views.count({ last_play_tap: { $gte: sinceISO } }).catch(() => 0),
      views.count({ last_app_open: { $gte: sinceISO } }).catch(() => 0),
    ]);

    const now = Date.now();
    const week = 7 * 24 * 60 * 60 * 1000;
    const month = 30 * 24 * 60 * 60 * 1000;
    let newUsersWeek = 0;
    let newUsersMonth = 0;
    let newUsersToday = 0;
    for (const u of users) {
      const created = new Date(u.created_date).getTime();
      if (created >= now - week) newUsersWeek += 1;
      if (created >= now - month) newUsersMonth += 1;
      if (created >= since) newUsersToday += 1;
    }

    const totals = (viewAgg.rows || [])[0] || {};
    const totalViews = totals.sum_views || 0;
    const playTaps = totals.sum_play_taps || 0;

    return Response.json({
      total_users: users.length,
      new_users_week: newUsersWeek,
      new_users_month: newUsersMonth,
      new_users_today: newUsersToday,
      visitors,
      total_views: totalViews,
      downloads_total: playTaps + appOpens,
      downloads_today: tapsToday + opensToday,
      play_taps: playTaps,
      app_opens: appOpens,
      since: sinceISO,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}