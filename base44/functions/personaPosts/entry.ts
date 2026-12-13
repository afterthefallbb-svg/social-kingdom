import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { postLine, postLikes } from '../../shared/communityLines.ts';

/*
 * The community posts every day. A rotating slice of profiles writes one post
 * each, and the fifteen newest are the ones a brand-new member sees first, so
 * the feed always looks alive on day one.
 *   {}                       -> 120 posts today
 *   { perDay: 60 }           -> that many
 * Run daily from the workflow.
 */

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user || user.role !== "admin") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const perDay = Math.min(Number(body.perDay) || 120, 200);

    const all = await base44.asServiceRole.entities.Persona
      .filter({ persona_key: { $regex: "^sk-" } }, { limit: 500 })
      .catch(() => ({ items: [] }));
    const profiles = all.items || [];
    if (!profiles.length) return Response.json({ ok: true, posts: 0, note: "no community profiles" });

    // A different slice writes each day, so no single person floods the feed.
    const day = Math.floor(Date.now() / 86400000);
    const start = (day * 37) % profiles.length;
    const writers = Array.from({ length: Math.min(perDay, profiles.length) }, (_, i) =>
      profiles[(start + i) % profiles.length]
    );

    const posts = writers.map((p, i) => {
      const content = postLine(day * 131 + i * 7, p.city);
      return {
        content,
        likes: postLikes(day * 131 + i * 7),
        author_id: p.id,
        author_name: p.name,
        author_avatar: p.avatar_url || "",
        // Words only: a stock-looking photo is what makes a feed read as
        // machine-made, so the community writes and nothing is attached.
        image_url: "",
        is_example: false,
      };
    });

    const created = await base44.asServiceRole.entities.Post.bulkCreate(posts);

    // Exactly the fifteen newest are the community activity a newcomer lands on.
    await base44.asServiceRole.entities.Post
      .updateMany({ is_example: true }, { $set: { is_example: false } })
      .catch(() => {});
    const newest = (created || []).slice(-15);
    if (newest.length) {
      await base44.asServiceRole.entities.Post.bulkUpdate(
        newest.map((p) => ({ id: p.id, is_example: true }))
      );
    }

    return Response.json({ ok: true, posts: posts.length, featured: newest.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}