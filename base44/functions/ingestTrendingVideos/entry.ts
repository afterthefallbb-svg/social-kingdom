import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/* Keeps the Stream rows full of videos people are actually watching right now.
   For one category it asks for the most popular real YouTube videos, checks each
   one really exists, drops anything already on the app, and files the rest under
   that category — so the row never shows a video that isn't about it. */

const CATEGORIES = [
  { name: "Products", brief: "product demos, unboxings, first looks and product reveals" },
  { name: "Life Hacks", brief: "life hacks, clever shortcuts, simple fixes people can use at home" },
  { name: "Talent", brief: "singing, dancing, beatboxing, spoken word and other performed talent" },
  { name: "Foodies", brief: "food, cooking, restaurant and recipe videos" },
  { name: "music clips", brief: "music videos, live performances and studio sessions" },
  { name: "Fashion/Thrift", brief: "fashion, outfit ideas, thrift hauls and styling" },
  { name: "Fitness", brief: "workouts, training, running, yoga and form tips" },
  { name: "Comedy/Laughs", brief: "comedy sketches, stand-up, pranks and things made to make people laugh" },
  { name: "Self-care/Health", brief: "skincare, sleep, mindfulness, stretching and healthy routines" },
  { name: "Paranormal", brief: "ghost stories, hauntings, UFOs and unexplained sightings" },
  { name: "Tech/Science", brief: "gadgets, experiments, space, engineering and science explainers" },
  { name: "Pets/animals", brief: "pets and animals: dogs, cats, wildlife and farm animals" },
  { name: "Transformations", brief: "before and after makeovers: rooms, gardens, cars, glow-ups" },
  { name: "make up", brief: "makeup tutorials, looks and application techniques" },
  { name: "Qoutes/Affirmations", brief: "short motivational quotes, affirmations and mindset clips" },
  { name: "all other", brief: "anything genuinely entertaining that fits none of the other categories" },
];

const ID_RE = /^[A-Za-z0-9_-]{11}$/;

async function exists(videoId) {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`,
      { signal: AbortSignal.timeout(8000) }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    let category = typeof body.category === 'string' ? body.category : null;
    const limit = Math.min(Math.max(Number(body.limit) || 6, 1), 10);

    // With no category given, top up whichever row is thinnest, so the whole
    // library fills evenly instead of one row growing forever.
    if (!category || !CATEGORIES.some((c) => c.name === category)) {
      const counts = await Promise.all(
        CATEGORIES.map(async (c) => ({
          name: c.name,
          n: await base44.asServiceRole.entities.Video.count({ category: c.name }).catch(() => 0),
        }))
      );
      counts.sort((a, b) => a.n - b.n);
      category = counts[0].name;
    }

    const cat = CATEGORIES.find((c) => c.name === category);

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Find the ${limit + 4} most popular YouTube videos right now that are genuinely about this exact topic: ${cat.brief}.

Rules:
- Every video must be literally about that topic. A video about something else is useless here.
- Prefer videos people are watching this week: trending, recently popular, high view counts.
- Only real, existing YouTube videos, and only ones whose channel is not primarily news or politics.
- English only. Never a video whose title or content is in another language.
- No YouTube Shorts, no shorts compilations, no reaction videos about other videos, no "top 10" lists of other clips.

Return each video's YouTube videoId (the 11-character id from the watch URL), its exact title, and the channel name.`,
      add_context_from_internet: true,
      response_json_schema: {
        type: 'object',
        properties: {
          videos: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                videoId: { type: 'string' },
                title: { type: 'string' },
                channel: { type: 'string' },
              },
              required: ['videoId', 'title', 'channel'],
            },
          },
        },
        required: ['videos'],
      },
    });

    // A shorts clip or a foreign-language title does not belong in a row.
    const NON_LATIN = /[\u0400-\u04FF\u0590-\u05FF\u0600-\u06FF\u0900-\u097F\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/;
    const offTopic = (title) => /shorts/i.test(title) || NON_LATIN.test(title);

    const proposed = (result?.videos || [])
      .filter((v) => v && ID_RE.test(String(v.videoId || '').trim()))
      .filter((v) => !offTopic(String(v.title || '')))
      .map((v) => ({
        video_id: String(v.videoId).trim(),
        title: String(v.title || '').trim().slice(0, 140),
        channel: String(v.channel || 'YouTube').trim().slice(0, 80),
      }));
    if (!proposed.length) return Response.json({ category, inserted: 0, reason: 'no candidates' });

    const ids = [...new Set(proposed.map((v) => v.video_id))];

    // Already on the app? Never show the same clip twice.
    const existing = await base44.asServiceRole.entities.Video.filter(
      { video_id: { $in: ids } },
      { limit: 100, fields: ['video_id'] }
    ).catch(() => ({ items: [] }));
    const seen = new Set(existing.items.map((v) => v.video_id));

    const fresh = proposed.filter((v) => !seen.has(v.video_id));

    // A real video answers its own oEmbed; a made-up id does not.
    const checked = await Promise.all(
      fresh.slice(0, limit + 3).map(async (v) => ((await exists(v.video_id)) ? v : null))
    );
    const valid = checked.filter(Boolean).slice(0, limit);
    if (!valid.length) return Response.json({ category, inserted: 0, reason: 'none verified' });

    await base44.asServiceRole.entities.Video.bulkCreate(
      valid.map((v) => ({
        url: `https://www.youtube.com/watch?v=${v.video_id}`,
        provider: 'youtube',
        video_id: v.video_id,
        thumbnail: `https://i.ytimg.com/vi/${v.video_id}/hqdefault.jpg`,
        caption: v.title,
        description: `Trending on YouTube · ${v.channel}`,
        category: cat.name,
        user_id: 'social_kingdom',
        user_name: v.channel,
      }))
    );

    return Response.json({ category: cat.name, inserted: valid.length, ids: valid.map((v) => v.video_id) });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}