import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/*
 * The community posts every day. A rotating slice of profiles writes one post
 * each, and the fifteen newest are the ones a brand-new member sees first, so
 * the feed always looks alive on day one.
 *   {}                       -> 120 posts today
 *   { perDay: 60 }           -> that many
 * Run daily from the workflow.
 */

const LINES = [
  (c) => `Coffee run before work and the line was out the door. ${c} really wakes up early. ☕`,
  (c) => `Anyone else free Saturday? Thinking about finding something on the map.`,
  (c) => `Went for a walk after work and the sky was unreal tonight.`,
  (c) => `Okay the events on here are actually decent. Just RSVP'd to my first one.`,
  (c) => `Three day weekend energy already. Who's doing something fun in ${c}?`,
  (c) => `Trying to get back into the gym and it is going... okay.`,
  (c) => `Farmers market haul: peaches, flowers, and too much bread.`,
  (c) => `Somebody tell me the best place for a margarita around here.`,
  (c) => `Rainy day = movie marathon and zero guilt.`,
  (c) => `Finally tried that new spot downtown. Ten out of ten, going back.`,
  (c) => `Sunset hike with the dog. He made more friends than I did.`,
  (c) => `Went out last night and somehow ended up singing karaoke at midnight. No regrets.`,
  (c) => `Looking for a workout buddy — mornings, nothing crazy.`,
  (c) => `My friend dragged me to a rooftop thing and I had the best time.`,
  (c) => `Sunday reset: groceries, laundry, and pretending I'm organized.`,
  (c) => `Anyone going to any of the parties coming up? I hate walking in alone 😅`,
  (c) => `Little coffee shop on the corner has the best cinnamon rolls in the city. Not exaggerating.`,
  (c) => `Big fan of a plan that turns into a whole night.`,
  (c) => `First time hosting something this month and I'm nervous but excited.`,
  (c) => `Nothing beats a patio, a cold drink, and people watching.`,
  (c) => `New week, same goal: actually leave the house.`,
  (c) => `Someone please explain why every good brunch place closes at 2.`,
  (c) => `Got talked into a group hike at 7am. Pray for me.`,
  (c) => `If you see me at the market this weekend, say hi 🙂`,
];

const slug = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");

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

    const posts = writers.map((p, i) => ({
      content: LINES[(day + i) % LINES.length](p.city),
      author_id: p.id,
      author_name: p.name,
      author_avatar: p.avatar_url || "",
      image_url: (day + i) % 3 === 0 ? `https://picsum.photos/seed/${slug(p.city)}-daily-${day}-${i}/900/900` : "",
      is_example: false,
    }));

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