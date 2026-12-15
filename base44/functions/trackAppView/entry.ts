import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Records one visit per browser, and where that visit ends.
// Public pages can be viewed without signing in, so a missing user is expected;
// the visitor key is the only identifier kept.
const cleanPath = (value) => (typeof value === 'string' ? value.slice(0, 120) : '');
const cleanSource = (value) => (typeof value === 'string' ? value.slice(0, 80) : '');
const cleanPlatform = (value) => (value === 'android' ? 'android' : 'web');
const cleanTour = (value) => (value === 'skipped' ? 'skipped' : value === 'watched' ? 'watched' : '');
const cleanDay = (value) => (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
  ? value
  : new Date().toISOString().slice(0, 10));

// One record per signed-in person per day. This is what makes the daily count of
// people who opened the app exact instead of guessed from a last-seen date.
async function noteSignedInDay(base44, user, body) {
  const visits = base44.asServiceRole.entities.DailyVisit;
  const day = cleanDay(body.day);
  const { items } = await visits.filter({ day, user_id: user.id }, { limit: 1 });
  const existing = items[0];
  if (existing) {
    await visits.update(existing.id, {
      views: (existing.views || 1) + 1,
      platform: cleanPlatform(body.platform),
    });
    return;
  }
  await visits.create({
    day,
    user_id: user.id,
    user_name: user.full_name || '',
    platform: cleanPlatform(body.platform),
    views: 1,
  });
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const { visitor_key } = body;

    if (typeof visitor_key !== 'string' || !/^[A-Za-z0-9-]{8,64}$/.test(visitor_key)) {
      return Response.json({ error: 'visitor_key is required' }, { status: 400 });
    }

    const views = base44.asServiceRole.entities.AppView;
    const now = new Date();

    // The last control someone pressed, with the page it was on: a toggle, a
    // tab, a button, a link. This is what shows where people stop moving.
    if (body.action && typeof body.action === 'object') {
      const label = typeof body.action.label === 'string' ? body.action.label.trim().slice(0, 60) : '';
      if (!label) return Response.json({ ok: true });
      const kinds = ['toggle', 'button', 'link', 'tab', 'field', 'tap'];
      const kind = kinds.includes(body.action.kind) ? body.action.kind : 'tap';
      const path = cleanPath(body.action.path) || cleanPath(body.path);
      const { items } = await views.filter({ visitor_key }, { limit: 1 });
      const existing = items[0];
      const patch = {
        last_action: label,
        last_action_kind: kind,
        last_action_path: path,
        last_action_at: now.toISOString(),
        last_seen: now.toISOString(),
      };
      if (existing) await views.update(existing.id, patch);
      else await views.create({ visitor_key, views: 0, platform: cleanPlatform(body.platform), ...patch });
      return Response.json({ ok: true });
    }

    // Leaving the app: remember the last page they were on. Never a new view.
    if (body.exit) {
      const { items } = await views.filter({ visitor_key }, { limit: 1 });
      const existing = items[0];
      if (!existing) return Response.json({ ok: true });
      await views.update(existing.id, {
        exit_path: cleanPath(body.exit),
        last_seen: now.toISOString(),
      });
      return Response.json({ ok: true });
    }

    // A Play Store tap or a tour outcome rides on the visitor's own record,
    // never as a new visit.
    if (body.play_tap || body.tour) {
      const { items } = await views.filter({ visitor_key }, { limit: 1 });
      const existing = items[0];
      const tour = cleanTour(body.tour);
      if (!existing) {
        await views.create({
          visitor_key,
          views: 0,
          platform: cleanPlatform(body.platform),
          play_taps: body.play_tap ? 1 : 0,
          last_play_tap: body.play_tap ? now.toISOString() : '',
          tour,
          last_seen: now.toISOString(),
        });
        return Response.json({ ok: true });
      }
      const patch = { last_seen: now.toISOString() };
      if (body.play_tap) {
        patch.play_taps = (existing.play_taps || 0) + 1;
        patch.last_play_tap = now.toISOString();
      }
      if (tour) patch.tour = tour;
      await views.update(existing.id, patch);
      return Response.json({ ok: true });
    }

    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    // A signed-in open is stamped on their own day, even if the rest fails.
    if (user?.id) await noteSignedInDay(base44, user, body).catch(() => {});
    const path = cleanPath(body.path);
    const source = cleanSource(body.referrer) || 'direct';
    const platform = cleanPlatform(body.platform);
    const { items } = await views.filter({ visitor_key }, { limit: 1 });
    const existing = items[0];

    if (!existing) {
      await views.create({
        visitor_key,
        views: 1,
        user_id: user?.id || '',
        entry_path: path,
        last_path: path,
        exit_path: path,
        referrer: source,
        platform,
        last_app_open: platform === 'android' ? now.toISOString() : '',
        last_seen: now.toISOString(),
      });
      return Response.json({ ok: true, counted: true });
    }

    const last = existing.last_seen ? new Date(existing.last_seen).getTime() : 0;
    const counted = now.getTime() - last > 30 * 60 * 1000;
    await views.update(existing.id, {
      views: counted ? (existing.views || 1) + 1 : existing.views || 1,
      user_id: user?.id || existing.user_id || '',
      entry_path: existing.entry_path || path,
      referrer: existing.referrer || source,
      platform: existing.platform || platform,
      last_path: path,
      exit_path: path,
      last_seen: now.toISOString(),
      ...(platform === 'android' ? { last_app_open: now.toISOString() } : {}),
    });
    return Response.json({ ok: true, counted });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}