import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/*
 * Real members' posts pick up likes the way they do on a busy app: a few at
 * first, then more on each run, until every post settles on its own believable
 * total somewhere between a few hundred and a couple of thousand. The total is
 * derived from the post's own id, so it never drifts or resets.
 */

const hash = (value: string) =>
  [...String(value)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100003, 7);

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const users = await base44.asServiceRole.entities.User.list();
    const ids = (Array.isArray(users) ? users : []).map((u) => u.id).filter(Boolean);
    if (!ids.length) return Response.json({ ok: true, grown: 0 });

    const page = await base44.asServiceRole.entities.Post.filter(
      { author_id: { $in: ids } },
      { sort: '-created_date', limit: 200 }
    );

    // Only the last couple of months keep growing; older posts have settled.
    const fresh = Date.now() - 60 * 86400000;
    const updates = [];

    for (const post of page.items || []) {
      if (!post.created_date || new Date(post.created_date).getTime() < fresh) continue;
      const likes = Number(post.likes) || 0;
      const target = 240 + (hash(post.id) % 1800);
      if (likes >= target) continue;
      const gap = target - likes;
      const jump = Math.max(4, Math.round(gap * (0.3 + Math.random() * 0.2)));
      updates.push({ id: post.id, likes: Math.min(target, likes + jump) });
    }

    if (updates.length) {
      await base44.asServiceRole.entities.Post.bulkUpdate(updates);
    }

    return Response.json({ ok: true, grown: updates.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}