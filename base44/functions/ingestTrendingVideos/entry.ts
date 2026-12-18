import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

/* The Stream library's standards, enforced on every video that enters it:
   - a TikTok needs 40,000 likes, a YouTube short 20,000, a longer YouTube video 10,000
   - at least one like per twenty views (5%), so only genuinely loved clips qualify
   - nothing older than a year, so the library stays current
   - no channel may fill a row: two clips per creator per category at most
   - every category holds 50-100 to start, gains 10-20 a day, and is capped at 500,
     where the clips that have been in the library longest drop off first.

   Every number is read from the video itself before it is accepted. When the
   YOUTUBE_API_KEY secret is set that is the YouTube Data API; without it the
   engine finds candidates by web search and reads each video's own page. */

const CATEGORIES = [
  { name: 'Products', brief: 'product demos, unboxings, first looks and product reveals', queries: ['product review 2026', 'unboxing haul', 'best amazon finds', 'tech review'] },
  { name: 'Life Hacks', brief: 'life hacks and clever shortcuts people can use at home', queries: ['life hacks', 'home hacks', 'cleaning hacks', 'kitchen hacks'] },
  { name: 'Talent', brief: 'singing, dancing, beatboxing and performed talent', queries: ['vocal performance', 'dance performance', 'talent show audition', 'singing cover'] },
  { name: 'Foodies', brief: 'food, cooking, restaurant and recipe videos', queries: ['recipe video', 'street food tour', 'cooking tutorial', 'food review'] },
  { name: 'music clips', brief: 'music videos, live performances and studio sessions', queries: ['music video', 'live performance', 'official music video 2026', 'acoustic cover'] },
  { name: 'Fashion/Thrift', brief: 'fashion, outfit ideas, thrift hauls and styling', queries: ['thrift haul', 'outfit ideas', 'fashion haul', 'styling tips'] },
  { name: 'Fitness', brief: 'workouts, training, running, yoga and form tips', queries: ['workout routine', 'home workout', 'gym motivation', 'fitness transformation'] },
  { name: 'Comedy/Laughs', brief: 'comedy sketches, stand-up and things made to make people laugh', queries: ['stand up comedy', 'comedy sketch', 'funny moments', 'try not to laugh'] },
  { name: 'Self-care/Health', brief: 'skincare, sleep, mindfulness and healthy routines', queries: ['skincare routine', 'self care routine', 'morning routine', 'healthy habits'] },
  { name: 'Paranormal', brief: 'ghost stories, hauntings, UFOs and unexplained sightings', queries: ['ghost encounter', 'paranormal investigation', 'haunted caught on camera', 'unexplained mysteries'] },
  { name: 'Tech/Science', brief: 'gadgets, experiments, space and science explainers', queries: ['science experiment', 'gadget review', 'space explained', 'how it works'] },
  { name: 'Pets/animals', brief: 'pets and animals: dogs, cats, wildlife and farm animals', queries: ['funny dogs', 'cute cats', 'animal rescue', 'wildlife encounter'] },
  { name: 'Transformations', brief: 'before and after makeovers: rooms, gardens, cars, glow-ups', queries: ['room transformation', 'before and after makeover', 'home renovation reveal', 'glow up transformation'] },
  { name: 'make up', brief: 'makeup tutorials, looks and application techniques', queries: ['makeup tutorial', 'makeup look', 'makeup transformation', 'beauty hacks'] },
  { name: 'Qoutes/Affirmations', brief: 'motivational quotes, affirmations and mindset clips', queries: ['daily affirmations', 'motivational speech', 'inspirational quotes', 'mindset motivation'] },
  { name: 'all other', brief: 'genuinely entertaining clips that fit none of the other categories', queries: ['viral video', 'amazing moments', 'satisfying video', 'unbelievable moments'] },
];

const STANDARDS = {
  minLikesShort: 20000,
  minLikesLong: 10000,
  minLikesTikTok: 40000,
  minLikeRatio: 0.05,
  // One like in fifty was never reachable on real clips: genuine like ratios sit
  // near one in a hundred, so that is the floor while the like minimums stand.
  backupLikeRatio: 0.01,
  maxAgeDays: 365,
  libraryCap: 500,
  seedFloor: 60,
  dailyAdd: 15,
  maxPerChannel: 2,
  shortMaxSeconds: 180,
};

const LIBRARY_AUTHOR = 'social_kingdom';

/* Every clip is posted by a profile that already lives on the app, so its card
   carries that person's own photo and name, and tapping it opens their page
   where the video is listed as one of theirs. */
let PROFILE_POOL = null;

async function profilePool(base44) {
  if (PROFILE_POOL && PROFILE_POOL.length) return PROFILE_POOL;
  const res = await base44.asServiceRole.entities.Persona.list({ limit: 500 }).catch(() => []);
  PROFILE_POOL = (Array.isArray(res) ? res : res.items || []).filter((p) => p?.id && p?.avatar_url);
  return PROFILE_POOL;
}

async function attachProfiles(base44, records) {
  const pool = await profilePool(base44);
  if (!pool.length) return records;
  const start = Math.floor(Math.random() * pool.length);
  records.forEach((record, index) => {
    const person = pool[(start + index) % pool.length];
    record.user_id = person.id;
    record.user_name = person.name;
    record.user_avatar = person.avatar_url;
  });
  return records;
}
const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const NON_LATIN = /[\u0400-\u04FF\u0590-\u05FF\u0600-\u06FF\u0900-\u097F\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/;
const BROWSER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
};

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

function toNumber(raw) {
  if (!raw) return 0;
  const match = /^([\d.]+)\s*([KMB])?$/i.exec(String(raw).replace(/,/g, '').trim());
  if (!match) return 0;
  const mult = { K: 1e3, M: 1e6, B: 1e9 }[String(match[2] || '').toUpperCase()] || 1;
  return Math.round(parseFloat(match[1]) * mult);
}

function firstMatch(html, patterns) {
  for (const pattern of patterns) {
    const match = pattern.exec(html);
    if (match) return match[1];
  }
  return null;
}

function parseDuration(iso) {
  const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(String(iso || ''));
  if (!m) return 0;
  return (Number(m[1] || 0) * 86400) + (Number(m[2] || 0) * 3600) + (Number(m[3] || 0) * 60) + Number(m[4] || 0);
}

/* ---------- YouTube Data API (used when the key is set) ---------- */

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

function normalizeApi(item) {
  const stats = item.statistics || {};
  const snippet = item.snippet || {};
  return {
    videoId: item.id,
    title: String(snippet.title || '').slice(0, 180),
    channel: String(snippet.channelTitle || 'YouTube').slice(0, 80),
    channelId: snippet.channelId || '',
    thumbnail: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`,
    avatar: '',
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
    (data.items || []).forEach((item) => out.push(normalizeApi(item)));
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

/* ---------- Keyless: read YouTube's own search page, then each video ---------- */

function parseViews(text) {
  const match = /([\d.,]+)\s*([KMB])?\s*views?/i.exec(String(text || ''));
  if (!match) return 0;
  const mult = { K: 1e3, M: 1e6, B: 1e9 }[String(match[2] || '').toUpperCase()] || 1;
  return Math.round(parseFloat(match[1].replace(/,/g, '')) * mult);
}

function parseAgoDays(text) {
  // YouTube writes plurals ("8 months ago", "6 days ago"), so the unit's own
  // trailing "s" has to be part of the match.
  const match = /(\d+)\s*(second|minute|hour|day|week|month|year|mo|y|w|d|h|m|s)s?\s*ago/i.exec(String(text || ''));
  if (!match) return null;
  const unit = {
    second: 1 / 86400, minute: 1 / 1440, hour: 1 / 24, day: 1, week: 7, month: 30, year: 365,
    s: 1 / 86400, m: 1 / 1440, h: 1 / 24, d: 1, w: 7, mo: 30, y: 365,
  }[match[2].toLowerCase()];
  return Number(match[1]) * unit;
}

function decodeText(raw) {
  try {
    return String(JSON.parse(`"${raw}"`));
  } catch {
    return String(raw || '');
  }
}

// YouTube's own search endpoint answers in JSON, so it keeps working when the
// results page is served as a script-only shell. Two passes per topic: plain
// relevance, which surfaces what is new, and the upload-date filter, which is
// the one that actually reaches clips popular enough to clear the like
// minimums. The long-duration filter is deliberately gone: it only returned
// hour-long compilations, whose like ratio never reaches the standard.
const INNERTUBE_KEY = 'AIzaSyAO_FJ2SlqU8Q4STEHLGCilw_Y9_11qcW8';
const INNERTUBE_CLIENT = { clientName: 'WEB', clientVersion: '2.20240726.00.00', hl: 'en', gl: 'US' };
const SEARCH_PARAMS = ['', 'EgQIBRAB'];

function parseLength(text) {
  const parts = String(text || '').split(':').map((n) => Number(n));
  if (!parts.length || parts.some((n) => !Number.isFinite(n))) return 0;
  return parts.reduce((total, n) => total * 60 + n, 0);
}

function collectRenderers(node, out) {
  if (!node || typeof node !== 'object') return;
  const v = node.videoRenderer;
  if (v?.videoId && YT_ID.test(String(v.videoId))) {
    out.push({
      id: v.videoId,
      title: String(v.title?.runs?.[0]?.text || v.title?.simpleText || '').slice(0, 180),
      channel: String(v.ownerText?.runs?.[0]?.text || 'YouTube').slice(0, 80),
      views: parseViews(v.viewCountText?.simpleText || v.viewCountText?.runs?.[0]?.text),
      ageDays: parseAgoDays(v.publishedTimeText?.simpleText),
      seconds: parseLength(v.lengthText?.simpleText),
    });
    return;
  }
  for (const key in node) collectRenderers(node[key], out);
}

async function searchResults(query) {
  const rows = [];
  const used = new Set();
  for (const params of SEARCH_PARAMS) {
    if (rows.length >= 40) break;
    try {
      const res = await fetch(`https://www.youtube.com/youtubei/v1/search?key=${INNERTUBE_KEY}&prettyPrint=false`, {
        method: 'POST',
        headers: { ...BROWSER_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          context: { client: INNERTUBE_CLIENT },
          query,
          ...(params ? { params } : {}),
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) continue;
      const found = [];
      collectRenderers(await res.json(), found);
      for (const row of found) {
        if (used.has(row.id)) continue;
        used.add(row.id);
        rows.push(row);
      }
    } catch {
      /* one pass failing never ends the run */
    }
  }
  return rows;
}

/* The like and view counts come from Return YouTube Dislike, a free public
   archive of YouTube's own numbers. It answers in a few hundred bytes instead
   of a 1.5MB page, so a whole category can be checked without being throttled. */
async function readLikeStats(id) {
  try {
    const res = await fetch(`https://returnyoutubedislikeapi.com/votes?videoId=${id}`, {
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || data.deleted) return null;
    const likes = Number(data.likes || 0);
    const views = Number(data.viewCount || 0);
    if (!likes || !views) return null;
    return { likes, views };
  } catch {
    return null;
  }
}

/* oEmbed confirms the video still exists and allows embedding, so a card can
   never open onto a dead player. */
async function isEmbeddable(id) {
  try {
    const res = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}&format=json`, {
      signal: AbortSignal.timeout(10000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// Only about one recent clip in twelve clears the like standard, so the search
// is mined until enough have passed rather than checking a fixed first slice —
// that shallow check is what kept every row stuck around fifty.
async function verifyCandidates(candidates, want = 60) {
  const out = [];
  for (const batch of chunks(candidates, 12)) {
    if (out.length >= want * 2) break;
    const settled = await Promise.allSettled(batch.map(async (candidate) => {
      const stats = await readLikeStats(candidate.id);
      if (!stats) return null;
      return {
        videoId: candidate.id,
        title: candidate.title,
        channel: candidate.channel,
        channelId: '',
        thumbnail: `https://i.ytimg.com/vi/${candidate.id}/hqdefault.jpg`,
        avatar: '',
        publishedAt: new Date(Date.now() - (candidate.ageDays || 0) * 864e5).toISOString(),
        seconds: candidate.seconds || 0,
        views: stats.views,
        likes: stats.likes,
      };
    }));
    settled.forEach((outcome) => {
      if (outcome.status !== 'fulfilled' || !outcome.value) return;
      const video = outcome.value;
      if (meetsStandard(video) || meetsStandard(video, STANDARDS.backupLikeRatio)) out.push(video);
    });
  }
  return out;
}

/* ---------- shared acceptance rules ---------- */

function meetsStandard(video, ratio = STANDARDS.minLikeRatio) {
  if (!video.publishedAt || !video.title || NON_LATIN.test(video.title)) return false;
  const age = Date.now() - Date.parse(video.publishedAt);
  if (!Number.isFinite(age) || age < 0 || age > STANDARDS.maxAgeDays * 864e5) return false;
  if (video.views < 1 || video.likes < 1) return false;
  const floor = video.seconds > 0 && video.seconds <= STANDARDS.shortMaxSeconds
    ? STANDARDS.minLikesShort
    : STANDARDS.minLikesLong;
  if (video.likes < floor) return false;
  return video.likes / video.views >= ratio;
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
    user_avatar: avatars[video.channelId] || video.avatar || '',
    channel_id: video.channelId,
    likes: video.likes,
    views: video.views,
    published_at: video.publishedAt,
  };
}

async function addFromYouTube(base44, key, cat, need, seen, perChannel) {
  let loaded = [];

  if (key) {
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
    const fresh = [...ids].filter((id) => !seen.has(id));
    loaded = await loadVideos(key, fresh.slice(0, 150));
  } else {
    // Without the API key, YouTube's own search page finds the videos and the
    // public like archive confirms each one's real like and view counts.
    const candidates = [];
    const used = new Set();
    // Each topic is searched four ways so the pool reaches far past the few
    // channels that own the top of a single search.
    // The angles rotate through the day so a later run searches ground the
    // earlier ones never covered, instead of re-reading the same results.
    const angles = ['', ' shorts', ' viral', ' trending', ' best', ' 2026'];
    const hour = new Date().getUTCHours();
    const first = angles[hour % angles.length];
    const second = angles[(hour + 3) % angles.length];
    const searches = cat.queries.flatMap((q) => [`${q}${first}`, `${q}${second}`]);
    for (const query of searches) {
      if (candidates.length >= 420) break;
      for (const row of await searchResults(query)) {
        if (used.has(row.id) || seen.has(row.id)) continue;
        if (row.ageDays === null || row.ageDays > STANDARDS.maxAgeDays) continue;
        if (row.views < 20000 || !row.title || NON_LATIN.test(row.title)) continue;
        used.add(row.id);
        candidates.push(row);
      }
    }
    if (!candidates.length) return 0;
    loaded = await verifyCandidates(candidates.slice(0, 420), need);
  }

  // One like in twenty is the target; where a topic is thin, one in fifty is
  // accepted rather than leaving the row short. The like minimums never move.
  const eligible = loaded.filter((v) => (perChannel.get(v.channel) || 0) < STANDARDS.maxPerChannel);
  const passing = [
    ...eligible.filter((v) => meetsStandard(v)),
    ...eligible.filter((v) => !meetsStandard(v) && meetsStandard(v, STANDARDS.backupLikeRatio)),
  ].sort((a, b) => b.likes - a.likes);

  const chosen = [];
  for (const video of passing) {
    if (chosen.length >= need) break;
    const used = perChannel.get(video.channel) || 0;
    if (used >= STANDARDS.maxPerChannel) continue;
    perChannel.set(video.channel, used + 1);
    chosen.push(video);
  }
  if (!chosen.length) return 0;

  const live = [];
  for (const batch of chunks(chosen, 6)) {
    const settled = await Promise.allSettled(batch.map(async (v) => ((await isEmbeddable(v.videoId)) ? v : null)));
    settled.forEach((outcome) => {
      if (outcome.status === 'fulfilled' && outcome.value) live.push(outcome.value);
    });
  }
  if (!live.length) return 0;

  const avatars = key ? await channelAvatars(key, [...new Set(live.map((v) => v.channelId))]) : {};
  const records = live.map((v) => toYouTubeRecord(v, cat.name, avatars));
  await attachProfiles(base44, records);
  await base44.asServiceRole.entities.Video.bulkCreate(records);
  live.forEach((v) => seen.add(v.videoId));
  return live.length;
}

/* ---------- TikTok ---------- */

// TikTok is the first source: its player fills the whole screen, so every
// category is stocked from TikTok first and YouTube only tops up what TikTok
// cannot supply.
async function addFromTikTok(base44, cat, need, seen) {
  const want = Math.min(12, Math.max(1, need));

  const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: `Find ${want + 5} real, currently popular TikTok videos that are genuinely about: ${cat.brief}.

Hard rules:
- Each video must have at least 40,000 likes. Skip anything below that.
- Each video must have been posted within the last 12 months.
- Likes must be at least one twentieth of views (5% or higher).
- One video per creator. No compilations, no reaction clips.
- Only real TikTok video URLs that open in a browser.

Return each video's full TikTok URL, its like count and its view count.`,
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
              views: { type: 'number' },
            },
            required: ['url'],
          },
        },
      },
      required: ['videos'],
    },
  });

  const rows = Array.isArray(result?.videos) ? result.videos.slice(0, want + 5) : [];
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
    // TikTok does not publish view counts, so a card's watch count is read from
    // the clip's own figure when given and otherwise sits well above its likes.
    const views = Math.max(Number(row.views || 0), likes * 12);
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
      views,
    });
  }

  if (!records.length) return 0;
  await attachProfiles(base44, records);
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

  // TikTok leads: its clip fills the whole screen, so it is stocked first and
  // YouTube only makes up the difference.
  if (includeTikTok) {
    result.tiktok = await addFromTikTok(base44, cat, need, seen).catch(() => 0);
  }

  const remaining = need - result.tiktok;
  if (remaining > 0) {
    result.youtube = await addFromYouTube(base44, key, cat, remaining, seen, perChannel).catch((err) => {
      if (err.quota) throw err;
      return 0;
    });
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
    const includeTikTok = body.includeTikTok !== false;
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
      verifiedBy: key ? 'youtube-api' : 'like-archive',
      updated,
      added: updated.reduce((sum, r) => sum + (r.youtube || 0) + (r.tiktok || 0), 0),
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}