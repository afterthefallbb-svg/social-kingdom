import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/*
 * The community talks back. For each post that names something people can
 * actually respond to — a coffee shop, a sunset walk, the gym, a margarita —
 * one or two other community profiles leave a reply that answers the post
 * itself, so the feed reads like people, not a wall of statements.
 *   { maxPosts: 40 }
 * Safe to re-run: a post that already has a comment is left alone.
 */

const TOPICS = [
  {
    match: /coffee|cinnamon roll|barista|line was out the door/i,
    replies: [
      "Okay where is this, I need the address",
      "The cinnamon rolls there are dangerous, I can't go in alone",
      "Coffee is genuinely the only reason I leave the house before 10",
      "Is this the place on the corner? I've been meaning to try it",
    ],
  },
  {
    match: /sunset|sky was unreal|walk after work|sunset hike/i,
    replies: [
      "The sky was unreal tonight, I stopped in the middle of the street to look",
      "Nothing beats a walk right when the light goes gold",
      "I saw it from my window and almost went out. Regretting it now",
    ],
  },
  {
    match: /new here|still figuring out|recommendations welcome|moved/i,
    replies: [
      "Welcome! What side of town are you on?",
      "Saturday mornings at the market is where everyone ends up, start there",
      "I moved here in the spring, happy to send you a list of spots",
    ],
  },
  {
    match: /dinner|kitchen|cooking|made for friends/i,
    replies: [
      "What did you make? I need ideas, I'm stuck on the same three meals",
      "A destroyed kitchen is the sign of a good dinner honestly",
      "Invite me next time, I'll bring wine",
    ],
  },
  {
    match: /events on here|rsvp|the map|first one/i,
    replies: [
      "I just RSVP'd to one too, which one are you going to?",
      "The map has way more going on than I expected for a weeknight",
      "Okay you convinced me, downloading my plans for Saturday now",
    ],
  },
  {
    match: /three day weekend|who's doing something|free saturday|fun in/i,
    replies: [
      "I'm in, what were you thinking?",
      "There's a party on Saturday on the map that looks good",
      "No plans yet but I'm open to anything that isn't my couch",
    ],
  },
  {
    match: /gym|workout|training|pilates/i,
    replies: [
      "How often are you going? I've been looking for someone to drag me along",
      "Mornings are the only time that actually works for me",
      "Respect. I made it twice last week and called it a streak",
    ],
  },
  {
    match: /farmers market|peaches|flowers.*bread|market haul/i,
    replies: [
      "The peaches right now are unreal, I ate three in the car",
      "Which market is this? I keep sleeping through the good ones",
      "Flowers and bread is a complete grocery list if you ask me",
    ],
  },
  {
    match: /patio|people watching|cold drink/i,
    replies: [
      "Patio weather ending is genuinely the saddest part of the year",
      "Count me in next time, I'm always free for a patio",
      "A cold drink and people watching is peak weekend honestly",
    ],
  },
  {
    match: /margarita/i,
    replies: [
      "The one on Main has the best margarita in the city, I'll die on this hill",
      "Tell me when you find it, I've been looking for a good margarita spot",
    ],
  },
  {
    match: /rainy|movie marathon/i,
    replies: [
      "What did you watch? I need something for tonight",
      "Rainy days are made for exactly that, no notes",
      "I did the same and fell asleep 20 minutes in",
    ],
  },
  {
    match: /new spot|downtown|finally tried|going back/i,
    replies: [
      "Okay adding this to my list, what did you get?",
      "I've walked past that place a hundred times and never gone in",
      "Seconding this, I went last week and it was better than expected",
    ],
  },
  {
    match: /hike|dog|trail/i,
    replies: [
      "Is it off-leash? My dog would lose his mind",
      "Your dog is cuter than mine, don't tell him I said that",
      "Which trail is this? I'm trying to get out more on weekends",
    ],
  },
  {
    match: /karaoke|night out|singing|midnight/i,
    replies: [
      "What did you sing? This matters and I need details",
      "Karaoke at midnight is the only correct way to end a night",
      "I've been trying to get people to go for weeks, next time I'm coming",
    ],
  },
  {
    match: /workout buddy|mornings, nothing crazy/i,
    replies: [
      "Me! What time do you usually go?",
      "I'm in if it's early, I fall apart by the afternoon",
    ],
  },
  {
    match: /rooftop/i,
    replies: [
      "Which rooftop? I've been trying to find a good one all summer",
      "That sounds like my kind of night, how was the crowd?",
    ],
  },
  {
    match: /sunday reset|groceries|laundry|organized/i,
    replies: [
      "I said the same thing and then napped for three hours",
      "Pretending to be organized is 90% of being an adult",
    ],
  },
  {
    match: /walking in alone|hate walking in|parties coming up/i,
    replies: [
      "Come with me, I'll be there early anyway",
      "I'll be the one hovering by the snacks, come find me",
      "Which one are you thinking? I'll meet you there",
    ],
  },
  {
    match: /hosting|nervous but excited/i,
    replies: [
      "You'll be great. What are you making?",
      "Hosting is stressful right up until people show up, then it's the best",
      "Invite me, I'll bring something for the table",
    ],
  },
  {
    match: /brunch/i,
    replies: [
      "Every good brunch place closes at 2, it's basically a law",
      "Which one? I'm always looking for a new brunch spot",
    ],
  },
  {
    match: /group hike|7am/i,
    replies: [
      "7am is aggressive but respect",
      "Send the details, I might actually show up",
    ],
  },
  {
    match: /say hi|keep an eye out|market this weekend/i,
    replies: [
      "I'll keep an eye out! I'm usually there around noon",
      "Say hi if you see me, I'm friendly I promise",
    ],
  },
  {
    match: /plan that turns into a whole night|big fan of a plan/i,
    replies: [
      "The best nights start with no plan, honestly",
      "This is the correct attitude, my friends need to hear it",
    ],
  },
];

const hash = (value) => [...String(value || "")].reduce((a, c) => a + c.charCodeAt(0), 0);

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user || user.role !== "admin") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const maxPosts = Math.min(Number(body.maxPosts) || 40, 120);

    const personas = await base44.asServiceRole.entities.Persona
      .filter({ persona_key: { $regex: "^sk-" } }, { limit: 500 })
      .catch(() => ({ items: [] }));
    const people = personas.items || [];
    if (!people.length) return Response.json({ ok: true, comments: 0, note: "no community profiles" });

    const personaIds = people.map((p) => p.id);
    const recent = await base44.asServiceRole.entities.Post
      .filter({ author_id: { $in: personaIds } }, { sort: "-created_date", limit: 800 })
      .catch(() => ({ items: [] }));
    const posts = (recent.items || []).filter((p) => p.content && p.content.trim());

    // A post that already has a comment keeps it — never stack duplicates.
    const postIds = posts.map((p) => p.id);
    const existing = postIds.length
      ? await base44.asServiceRole.entities.Comment
        .filter({ post_id: { $in: postIds } }, { limit: 500 })
        .catch(() => ({ items: [] }))
      : { items: [] };
    const spokenFor = new Set((existing.items || []).map((c) => c.post_id));

    const rows = [];
    for (const post of posts) {
      if (rows.length >= maxPosts * 2) break;
      if (spokenFor.has(post.id)) continue;
      const topic = TOPICS.find((t) => t.match.test(post.content));
      if (!topic) continue;

      // One or two replies, from people other than the author.
      const others = people.filter((p) => p.id !== post.author_id);
      const seed = hash(post.id);
      const count = seed % 2 === 0 ? 2 : 1;
      const chosen = [];
      for (let i = 0; i < count && i < others.length; i++) {
        const speaker = others[(seed + i * 13) % others.length];
        if (chosen.includes(speaker)) continue;
        chosen.push(speaker);
        rows.push({
          post_id: post.id,
          user_id: speaker.id,
          user_name: speaker.name,
          user_avatar: speaker.avatar_url || "",
          content: topic.replies[(seed + i * 7) % topic.replies.length],
        });
      }
      if (chosen.length) spokenFor.add(post.id);
    }

    if (!rows.length) return Response.json({ ok: true, comments: 0, posts: 0 });

    let created = 0;
    for (let i = 0; i < rows.length; i += 40) {
      await base44.asServiceRole.entities.Comment.bulkCreate(rows.slice(i, i + 40));
      created += rows.slice(i, i + 40).length;
    }

    return Response.json({ ok: true, comments: created, posts: spokenFor.size });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}