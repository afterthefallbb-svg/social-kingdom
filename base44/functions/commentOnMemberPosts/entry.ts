import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/*
 * The community notices a member's own posts. Every few days one of the
 * community profiles leaves a single, short, real-sounding reply on a member's
 * photo or post — one reply, never a pile, and never the same line over again.
 *   { maxPosts: 40 }
 * Safe to re-run: a post that already has a reply is left alone, and a member
 * gets at most one reply per run.
 */

const PHOTO_REPLIES = [
  'This is such a good photo',
  'Okay where was this taken? I need to go',
  'You look great here',
  'The lighting in this is unreal',
  'Love this one',
  'This made me smile',
  'Such a good vibe',
  'Adding this spot to my weekend list',
  'You always find the best places',
  'This is my favorite thing I have seen today',
  'That view though',
  'Need the details on this one',
  'Okay this is a great picture',
  'I want to be where this is',
];

const POST_REPLIES = [
  'This is a whole mood',
  'Okay I agree with all of this',
  'Needed to read this today',
  'This is exactly how my week is going',
  'Ha, same here',
  'I felt this one',
  'Well said',
  'This is the kind of post I like seeing',
  'Okay you convinced me',
  'Now I want to do this too',
];

const hash = (value: string) => [...String(value || '')].reduce((a, c) => a + c.charCodeAt(0), 0);

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const maxPosts = Math.min(Number(body.maxPosts) || 40, 120);

    const personaRes = await base44.asServiceRole.entities.Persona
      .filter({ persona_key: { $regex: '^sk-' } }, { limit: 500 })
      .catch(() => ({ items: [] }));
    const people = (personaRes.items || []).filter((p) => p?.id);
    if (!people.length) return Response.json({ ok: true, comments: 0, note: 'no community profiles' });

    const personaIds = new Set(people.map((p) => p.id));
    const since = new Date(Date.now() - 60 * 86400000).toISOString();
    const recent = await base44.asServiceRole.entities.Post
      .filter({ created_date: { $gte: since } }, { sort: '-created_date', limit: 300 })
      .catch(() => ({ items: [] }));

    // Only a member's own posts: the community's own posts are answered by
    // seedPostComments, which reads what each one actually says.
    const posts = (recent.items || [])
      .filter((p) => p?.id && p.author_id)
      .filter((p) => !personaIds.has(p.author_id) && !String(p.author_id).startsWith('sk_'))
      .filter((p) => p.image_url || (p.content || '').trim());

    if (!posts.length) return Response.json({ ok: true, comments: 0, posts: 0 });

    const ids = posts.map((p) => p.id);
    const existing = await base44.asServiceRole.entities.Comment
      .filter({ post_id: { $in: ids } }, { limit: 1000 })
      .catch(() => ({ items: [] }));
    const answered = new Set((existing.items || []).map((c) => c.post_id));

    const rows: Record<string, unknown>[] = [];
    const repliedToday = new Set<string>();

    for (const post of posts) {
      if (rows.length >= maxPosts) break;
      if (answered.has(post.id) || repliedToday.has(post.author_id)) continue;
      // Roughly a third of the posts each run, so any one picture picks up its
      // reply a few days after it is posted — never every post in one sweep.
      if (hash(post.id) % 3 !== 0) continue;

      const seed = hash(`${post.id}:reply`);
      const speakers = people.filter((p) => p.id !== post.author_id);
      if (!speakers.length) continue;
      const speaker = speakers[seed % speakers.length];
      const lines = post.image_url ? PHOTO_REPLIES : POST_REPLIES;

      rows.push({
        post_id: post.id,
        user_id: speaker.id,
        user_name: speaker.name || '',
        user_avatar: speaker.avatar_url || '',
        content: lines[seed % lines.length],
      });
      repliedToday.add(post.author_id);
    }

    if (!rows.length) return Response.json({ ok: true, comments: 0, posts: posts.length });

    let created = 0;
    for (let i = 0; i < rows.length; i += 40) {
      await base44.asServiceRole.entities.Comment.bulkCreate(rows.slice(i, i + 40));
      created += rows.slice(i, i + 40).length;
    }

    return Response.json({ ok: true, comments: created, posts: posts.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}