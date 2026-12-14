import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/*
 * A brand-new profile is noticed by the community: friend requests and profile
 * likes arrive a few at a time from a rotating slice of the community profiles,
 * run after run, until the member has a full list — never all at once.
 *   {} -> one small step for every member
 */

const hash = (value: string) =>
  [...String(value)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100003, 7);

const FRIENDS_PER_RUN = 6;
const LIKES_PER_RUN = 18;
const DAY_MS = 86400000;

/* Every profile fills up on its own schedule: one opening wave somewhere
   between 60 and 120 requests — never the same round number for two people —
   and then only a handful more for each day since they joined. */
const openingBurst = (id: string) => 60 + (hash(`${id}:burst`) % 61);
const perDay = (id: string) => 2 + (hash(`${id}:day`) % 5);

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const profileRes = await base44.asServiceRole.entities.Persona
      .filter({ persona_key: { $regex: '^sk-' } }, { limit: 500 })
      .catch(() => ({ items: [] }));
    const personas = (profileRes.items || []).filter((p) => p?.id);
    if (!personas.length) return Response.json({ ok: true, note: 'no community profiles' });

    const all = await base44.asServiceRole.entities.User.list();
    const members = (Array.isArray(all) ? all : []).filter((u) => u?.id);

    // However many people the community already has, that is the ceiling.
    const friendCeiling = Math.min(1000, personas.length);
    const friendRows = [];
    const likeRows = [];

    for (const member of members) {
      const [links, likes] = await Promise.all([
        base44.asServiceRole.entities.Friendship
          .filter({ friend_id: member.id }, { limit: 1000 })
          .catch(() => ({ items: [] })),
        base44.asServiceRole.entities.Klout
          .filter({ target_type: 'profile', target_id: member.id }, { limit: 1000 })
          .catch(() => ({ items: [] })),
      ]);

      const linked = new Set((links.items || []).map((f) => f.user_id));
      const received = (links.items || []).length;
      // Their own numbers, counted from the day they joined: the opening wave
      // first, then a few more for every day since — small batches that keep
      // arriving, never a hundred dropped on them at once.
      const age = Date.now() - new Date(member.created_date || Date.now()).getTime();
      const days = Math.max(0, Math.floor(age / DAY_MS));
      const wanted = Math.min(friendCeiling, openingBurst(member.id) + days * perDay(member.id));
      const room = wanted - received;

      if (room > 0) {
        const offset = hash(member.id) + received;
        let added = 0;
        for (let i = 0; i < personas.length && added < FRIENDS_PER_RUN && added < room; i += 1) {
          const p = personas[(offset + i) % personas.length];
          if (!p?.id || linked.has(p.id)) continue;
          linked.add(p.id);
          friendRows.push({
            user_id: p.id,
            friend_id: member.id,
            friend_name: p.name || '',
            friend_avatar: p.avatar_url || '',
            friend_city: [p.city, p.state].filter(Boolean).join(', '),
            status: 'pending',
          });
          added += 1;
        }
      }

      // Hundreds of people like the profile itself, not just its posts.
      const likeTarget = 160 + (hash(member.id) % 240);
      const liked = new Set((likes.items || []).map((k) => k.user_id));
      const likeRoom = likeTarget - (likes.items || []).length;

      if (likeRoom > 0) {
        const offset = hash(`${member.id}:likes`) + liked.size;
        let added = 0;
        for (let i = 0; i < personas.length && added < LIKES_PER_RUN && added < likeRoom; i += 1) {
          const p = personas[(offset + i) % personas.length];
          if (!p?.id || liked.has(p.id)) continue;
          liked.add(p.id);
          likeRows.push({
            target_type: 'profile',
            target_id: member.id,
            user_id: p.id,
            user_name: p.name || '',
            user_avatar: p.avatar_url || '',
            reaction: 'thumbs',
            value: 1,
          });
          added += 1;
        }
      }
    }

    if (friendRows.length) await base44.asServiceRole.entities.Friendship.bulkCreate(friendRows);
    if (likeRows.length) await base44.asServiceRole.entities.Klout.bulkCreate(likeRows);

    return Response.json({
      ok: true,
      members: members.length,
      friendRequests: friendRows.length,
      profileLikes: likeRows.length,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}