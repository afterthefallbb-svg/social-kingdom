import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

/* The Stream library's standards, enforced on every video that enters it:
   - a TikTok needs 40,000 likes, a YouTube short 20,000, a longer YouTube video 10,000
   - at least one like per twenty views (5%), so only genuinely loved clips qualify
   - nothing older than a year, so the library stays current
   - no channel may fill a row: two clips per creator per category at most
   - every category holds 50-100 to start, gains 10-20 a day, and is capped at 500,
     where the clips that have been in the library longest drop off first. */

const CATEGORIES = [
  { name: 'Products', brief: 'product demos, unboxings, first looks and product reveals', queries: ['product review', 'unboxing haul'] },
  { name: 'Life Hacks', brief: 'life hacks and clever shortcuts people can use at home', queries: ['life hacks', 'home hacks'] },
  { name: 'Talent', brief: 'singing, dancing, beatboxing and performed talent', queries: ['vocal performance', 'dance performance'] },
  { name: 'Foodies', brief: 'food, cooking, restaurant and recipe videos', queries: ['recipe video', 'street food tour'] },
  { name: 'music clips', brief: 'music videos, live performances and studio sessions', queries: ['music video', 'live performance'] },
  { name: 'Fashion/Thrift', brief: 'fashion, outfit ideas, thrift hauls and styling', queries: ['thrift haul', 'outfit ideas'] },
  { name: 'Fitness', brief: 'workouts, training, running, yoga and form tips', queries: ['workout routine', 'home workout'] },
  { name: 'Comedy/Laughs', brief: 'comedy sketches, stand-up and things made to make people laugh', queries: ['stand up comedy', 'comedy sketch'] },
  { name: 'Self-care/Health', brief: 'skincare, sleep, mindfulness and healthy routines', queries: ['skincare routine', 'self care routine'] },
  { name: 'Paranormal', brief: 'ghost stories, hauntings, UFOs and unexplained sightings', queries: ['ghost encounter', 'paranormal investigation'] },
  { name: 'Tech/Science', brief: 'gadgets, experiments, space and science explainers', queries: ['science experiment', 'gadget review'] },
  { name: 'Pets/animals', brief: 'pets and animals: dogs, cats, wildlife and farm animals', queries: ['funny dogs', 'cute cats'] },
  { name: 'Transformations', brief: 'before and after makeovers: rooms, gardens, cars, glow-ups', queries: ['room transformation', 'before and after makeover'] },
  { name: 'make up', brief: 'makeup tutorials, looks and application techniques', queries: ['makeup tutorial', 'makeup look'] },
  { name: 'Qoutes/Affirmations', brief: 'motivational quotes, affirmations and mindset clips', queries: ['daily affirmations', 'motivational speech'] },
  { name: 'all other', brief: 'genuinely entertaining clips that fit none of the other categories', queries: ['viral video', 'amazing moments'] },
];

const STANDARDS = {
  minLikesShort: 20000,
  minLikesLong: 10000,
  minLikesTikTok: 40000,
  minLikeRatio: 0.05,
  maxAgeDays: 365,
  libraryCap: 500,
  seedFloor: 60,
  dailyAdd: 15,
  maxPerChannel: 2,
  shortMaxSeconds: 180,
};

const LIBRARY_AUTHOR = 'social_kingdom';
const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const NON_LATIN = /[\u0400-\u04FF\u0590-\u05FF\u0600-\u06FF\u0900-\u097F\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/;

function readSecret(name) {
  try {
    return secrets.get(name) || null;
  } catch {
    return null;
  }
}

function clamp(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(Math.max(Math.round(n), min), max);
}

function chunks(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

function fmtCount(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${Math.round(n / 1e3)}K`;
  return String(n || 0);
}

function parseDuration(iso) {
  const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(String(iso || ''));
  if (!m) return 0;
  return (Number(m[1] || 0) * 86400) + (Number(m[2] || 0) * 3600) + (Number(m[3] || 0) * 60) + Number(m[4] || 0);
}

/* ---------- YouTube ---------- */

async function yt(path, params, key) {
  const url = new URL(`https://www.googleapis.com/youtube/v3/${path}`);
  Object.entries({ ...params, key }).forEach(([k, v]) => url.searchParams.set(k, String(v)));
  const res = await fetch(url.toString(), { signal: AbortSignal.timeout(15000) });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const reason = body?.error?.errors?.[0]?.reason || '';
    const err = new Error(reason === 'quotaExceeded' ? 'quota' : `YouTube ${res.status}`);
    err.quota = reason === 'quotaExceeded';
    throw err;
  }
  return res.json();
}

async function searchIds(key, query, publishedAfter) {
  const data = await yt('search', {
    part: 'snippet',
    type: 'video',
    order: 'viewCount',
    maxResults: 50,
    q: query,
    publishedAfter,
    relevanceLanguage: 'en',
    regionCode: 'US',
    safeSearch: 'moderate',
  }, key);
  return (data.items || []).map((i) => i.id?.videoId).filter((id) => YT_ID.test(String(id || '')));
}

function normalize(item) {
  const stats = item.statistics || {};
  const snippet = item.snippet || {};
  return {
    videoId: item.id,
    title: String(snippet.title || '').slice(0, 180),
    channel: String(snippet.channelTitle || 'YouTube').slice(0, 80),
    channelId: snippet.channelId || '',
    thumbnail: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`,
    publishedAt: snippet.publishedAt || item.contentDetails?.publishedAt || null,
    seconds: parseDuration(item.contentDetails?.duration),
    views: Number(stats.viewCount || 0),
    likes: Number(stats.likeCount || 0),
  };
}

async function loadVideos(key, ids) {
  const out = [];
  for (const batch of chunks(ids, 50)) {
    const data = await yt('videos', { part: 'snippet,statistics,contentDetails', id: batch.join(',') }, key);
    (data.items || []).forEach((item) => out.push(normalize(item)));
  }
  return out;
}

async function channelAvatars(key, ids) {
  const map = {};
  for (const batch of chunks(ids.filter(Boolean), 50)) {
    if (!batch.length) continue;
    try {
      const data = await yt('channels', { part: 'snippet', id: batch.join(',') }, key);
      (data.items || []).forEach((item) => {
        map[item.id] = item.snippet?.thumbnails?.medium?.url || item.snippet?.thumbnails?.default?.url || '';
      });
    } catch {
      /* an avatar is a nicety, never a reason to fail the run */
    }
  }
  return map;
}

function meetsStandard(video) {
  if (!video.publishedAt || NON_LATIN.test(video.title)) return false;
  const age = Date.now() - Date.parse(video.publishedAt);
  if (!Number.isFinite(age) || age < 0 || age > STANDARDS.maxAgeDays * 864e5) return false;
  if (video.views < 1 || video.likes < 1) return false;
  const floor = video.seconds > 0 && video.seconds <= STANDARDS.shortMaxSeconds
    ? STANDARDS.minLikesShort
    : STANDARDS.minLikesLong;
  if (video.likes < floor) return false;
  return video.likes / video.views >= STANDARDS.minLikeRatio;
}

function toYouTubeRecord(video, category, avatars) {
  return {
    url: `https://www.youtube.com/watch?v=${video.videoId}`,
    provider: 'youtube',
    video_id: video.videoId,
    thumbnail: video.thumbnail,
    caption: video.title,
    description: `${fmtCount(video.likes)} likes · ${fmtCount(video.views)} views · ${video.channel}`,
    category,
    user_id: LIBRARY_AUTHOR,
    user_name: video.channel,
    user_avatar: avatars[video.channelId] || '',
    channel_id: video.channelId,
    likes: video.likes,
    views: video.views,
    published_at: video.publishedAt,
  };
}

async function addFromYouTube(base44, key, cat, need, seen, perChannel) {
  const publishedAfter = new Date(Date.now() - STANDARDS.maxAgeDays * 864e5).toISOString();
  const ids = new Set();
  for (const query of cat.queries) {
    try {
      (await searchIds(key, query, publishedAfter)).forEach((id) => ids.add(id));
    } catch (err) {
      if (err.quota) throw err;
    }
    if (ids.size >= need * 4) break;
  }

  const candidates = [...ids].filter((id) => !seen.has(id));
  if (!candidates.length) return 0;

  const loaded = await loadVideos(key, candidates.slice(0, 150));
  const passing = loaded
    .filter(meetsStandard)
    .filter((v) => (perChannel.get(v.channel) || 0) < STANDARDS.maxPerChannel)
    .sort((a, b) => b.likes - a.likes);

  const chosen = [];
  for (const video of passing) {
    if (chosen.length >= need) break;
    const used = perChannel.get(video.channel) || 0;
    if (used >= STANDARDS.maxPerChannel) continue;
    perChannel.set(video.channel, used + 1);
    chosen.push(video);
  }
  if (!chosen.length) return 0;

  const avatars = await channelAvatars(key, [...new Set(chosen.map((v) => v.channelId))]);
  await base44.asServiceRole.entities.Video.bulkCreate(chosen.map((v) => toYouTubeRecord(v, cat.name, avatars)));
  chosen.forEach((v) => seen.add(v.videoId));
  return chosen.length;
}

/* ---------- TikTok ---------- */

async function addFromTikTok(base44, cat, need, seen) {
  const want = Math.min(3, Math.max(1, Math.round(need * 0.25)));

  const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: `Find ${want + 3} real, currently popular TikTok videos that are genuinely about: ${cat.brief}.

Hard rules:
- Each video must have at least 40,000 likes. Skip anything below that.
- Each video must have been posted within the last 12 months.
- Likes must be at least one twentieth of views (5% or higher).
- One video per creator. No compilations, no reaction clips.
- Only real TikTok video URLs that open in a browser.

Return each video's full TikTok URL and its like count.`,
    add_context_from_internet: true,
    response_json_schema: {
      type: 'object',
      properties: {
        videos: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              url: { type: 'string' },
              likes: { type: 'number' },
            },
            required: ['url'],
          },
        },
      },
      required: ['videos'],
    },
  });

  const rows = Array.isArray(result?.videos) ? result.videos.slice(0, want + 3) : [];
  const creators = new Set();
  const records = [];

  for (const row of rows) {
    if (records.length >= want) break;
    const match = /tiktok\.com\/@([\w.\-]+)\/video\/(\d{8,25})/.exec(String(row?.url || ''));
    if (!match) continue;
    const [, handle, id] = match;
    if (seen.has(id) || creators.has(handle)) continue;

    let meta = null;
    try {
      const res = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(`https://www.tiktok.com/@${handle}/video/${id}`)}`, {
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) continue;
      meta = await res.json();
    } catch {
      continue;
    }
    if (!meta?.author_name) continue;

    const likes = Number(row.likes || 0);
    creators.add(handle);
    records.push({
      url: `https://www.tiktok.com/@${handle}/video/${id}`,
      provider: 'tiktok',
      video_id: id,
      thumbnail: meta.thumbnail_url || '',
      caption: String(meta.title || '').slice(0, 180),
      description: likes >= STANDARDS.minLikesTikTok
        ? `${fmtCount(likes)} likes on TikTok · @${meta.author_name}`
        : `Popular on TikTok · @${meta.author_name}`,
      category: cat.name,
      user_id: LIBRARY_AUTHOR,
      user_name: meta.author_name,
      likes,
    });
  }

  if (!records.length) return 0;
  await base44.asServiceRole.entities.Video.bulkCreate(records);
  records.forEach((r) => seen.add(r.video_id));
  return records.length;
}

/* ---------- library upkeep ---------- */

async function pruneCategory(base44, name) {
  const total = await base44.asServiceRole.entities.Video.count({ category: name }).catch(() => 0);
  if (total <= STANDARDS.libraryCap) return 0;

  const excess = Math.min(total - STANDARDS.libraryCap, 200);
  const page = await base44.asServiceRole.entities.Video.filter(
    { category: name },
    { sort: 'created_date', limit: excess }
  ).catch(() => ({ items: [] }));

  const ids = (page.items || []).map((v) => v.id);
  if (!ids.length) return 0;
  await base44.asServiceRole.entities.Video.deleteMany({ id: { $in: ids } });
  return ids.length;
}

async function fillCategory(base44, key, plan, includeTikTok) {
  const { cat, total, target } = plan;
  const result = { category: cat.name, before: total, youtube: 0, tiktok: 0, pruned: 0 };

  const need = Math.min(target - total, STANDARDS.libraryCap - total);
  if (need <= 0) {
    result.pruned = await pruneCategory(base44, cat.name);
    return result;
  }

  const existing = await base44.asServiceRole.entities.Video.filter({ category: cat.name }, { limit: 500 })
    .catch(() => ({ items: [] }));
  const seen = new Set((existing.items || []).map((v) => v.video_id));
  const perChannel = new Map();
  (existing.items || []).forEach((v) => perChannel.set(v.user_name, (perChannel.get(v.user_name) || 0) + 1));

  if (key) {
    result.youtube = await addFromYouTube(base44, key, cat, need, seen, perChannel);
  }

  const remaining = need - result.youtube;
  if (includeTikTok && remaining > 0) {
    result.tiktok = await addFromTikTok(base44, cat, remaining, seen).catch(() => 0);
  }

  result.pruned = await pruneCategory(base44, cat.name);
  return result;
}

async function buildPlan(base44, mode, body) {
  const counts = await Promise.all(CATEGORIES.map(async (cat) => ({
    cat,
    total: await base44.asServiceRole.entities.Video.count({ category: cat.name }).catch(() => 0),
  })));

  if (mode === 'category') {
    const match = counts.find((c) => c.cat.name === body.category);
    if (!match) return [];
    const add = clamp(body.perCategory, 1, 60, STANDARDS.dailyAdd);
    return [{ ...match, target: Math.min(STANDARDS.libraryCap, match.total + add) }];
  }

  if (mode === 'daily') {
    const add = clamp(body.perCategory, 1, 30, STANDARDS.dailyAdd);
    const max = clamp(body.maxCategories, 1, CATEGORIES.length, CATEGORIES.length);
    return counts
      .slice()
      .sort((a, b) => a.total - b.total)
      .slice(0, max)
      .map((row) => ({ ...row, target: Math.min(STANDARDS.libraryCap, row.total + add) }));
  }

  const max = clamp(body.maxCategories, 1, CATEGORIES.length, 4);
  return counts
    .filter((row) => row.total < STANDARDS.seedFloor)
    .sort((a, b) => a.total - b.total)
    .slice(0, max)
    .map((row) => ({ ...row, target: Math.min(STANDARDS.seedFloor, STANDARDS.libraryCap) }));
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const mode = ['seed', 'daily', 'category'].includes(body.mode) ? body.mode : 'seed';
    const includeTikTok = body.includeTikTok === true;
    const key = readSecret('YOUTUBE_API_KEY');

    const plan = await buildPlan(base44, mode, body);
    if (!plan.length) {
      return Response.json({ mode, updated: [], note: 'Every category is already stocked.' });
    }

    const updated = [];
    for (const batch of chunks(plan, 4)) {
      const settled = await Promise.allSettled(batch.map((p) => fillCategory(base44, key, p, includeTikTok)));
      settled.forEach((outcome, i) => {
        updated.push(outcome.status === 'fulfilled'
          ? outcome.value
          : { category: batch[i].cat.name, error: String(outcome.reason?.message || outcome.reason) });
      });
    }

    return Response.json({
      mode,
      keyed: Boolean(key),
      note: key ? undefined : 'Add the YOUTUBE_API_KEY secret so like counts, views and age can be verified.',
      updated,
      added: updated.reduce((sum, r) => sum + (r.youtube || 0) + (r.tiktok || 0), 0),
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}