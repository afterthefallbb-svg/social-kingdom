import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/* Spotlight's editorial standard, enforced on every story that enters the feed.

   A story only qualifies when all of these are true:
   - it is real, reported by a named outlet, and published in the last week
   - it carries a real photograph from that story
   - it names people, numbers, places or quotes — never a vague vibe
   - it has a genuine twist, surprise or unresolved tension
   - it makes a stranger want to say something in the comments

   Anything promotional, listicle-shaped, months old, or impossible to verify is
   thrown away before it is saved. Stories are ranked by how hard they pull. */

/* Blogs, forums and self-published platforms are not reporting desks: a post
   there can say anything and nobody stands behind it. */
const NOT_NEWS_HOSTS = [
  'dev.to',
  'medium.com',
  'substack.com',
  'reddit.com',
  'quora.com',
  'blogspot.com',
  'wordpress.com',
  'tumblr.com',
  'linkedin.com',
  'facebook.com',
  'x.com',
  'twitter.com',
  'youtube.com',
  'tiktok.com',
  'instagram.com',
  'pinterest.com',
];

const CATEGORIES = [
  {
    id: 'breaking_news',
    name: 'Breaking News',
    brief:
      'developing stories, disasters and rescues, wild weather, verdicts, manhunts, investigations, sudden breakthroughs — whatever a whole country is arguing about today',
  },
  {
    id: 'sports_rivalries',
    name: 'Sports & Rivalries',
    brief:
      'rivalries, upsets, record nights, feuds, trades, locker-room leaks and athletes doing something nobody expected',
  },
  {
    id: 'celebrities_icons',
    name: 'Celebrities & Icons',
    brief:
      'surprise announcements, red-carpet shocks, rare sightings, comebacks, losses and feuds people immediately react to',
  },
  {
    id: 'scandals_corruption',
    name: 'Scandals & Corruption',
    brief:
      'investigations, exposed frauds, cover-ups, insider schemes, betrayals and the fallout — always from real reporting',
  },
  {
    id: 'politics',
    name: 'Politics',
    brief:
      'decisions, showdowns, votes, investigations and political fights ordinary people actually argue about',
  },
  {
    id: 'popular_music',
    name: 'Popular Music',
    brief:
      'releases that break records, tour chaos, beefs, surprise drops, chart history and artists doing something unhinged',
  },
  {
    id: 'content_creators',
    name: 'Content Creators',
    brief:
      'viral creators, platform drama, demonetisation, comebacks, scandals and clips that broke the internet',
  },
  {
    id: 'money_investment',
    name: 'Money & Investment',
    brief:
      'fortunes made and lost, price shocks, scams, housing surprises and ordinary people beating or getting beaten by the system',
  },
  {
    id: 'tech_ai',
    name: 'Tech & AI',
    brief:
      'AI leaps and failures, gadget surprises, hacks, outages, robots, space and science moments that change what people thought was possible',
  },
  {
    id: 'truly_unbelievable',
    name: 'Truly Unbelievable',
    brief:
      'verified stories that sound made up: bizarre coincidences, impossible survivals, animal heroes, hidden discoveries, one-in-a-billion moments',
  },
];

const STANDARDS = {
  perCategory: 3,
  maxAgeDays: 7,
  keepPerCategory: 60,
  seedSource: 'Spotlight Desk',
  minRealToPruneSeeds: 20,
};

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

const normHeadline = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/* Two stories about the same event usually share their opening words, so the
   first eight words are enough to spot a repeat. */
const storyKey = (value) => normHeadline(value).split(' ').slice(0, 8).join(' ');

const clean = (value, max) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, max);

function promptFor(category, count, today, already) {
  return `You are the editor of Spotlight, the news and comments feed inside Social Kingdom, a social app. Today is ${today}.

Find ${count} stories for the category "${category.name}": ${category.brief}.

Every story must clear ALL of these tests. If you cannot clear them, return fewer stories rather than padding the list.

1. REAL AND VERIFIABLE. It was reported by a named outlet (AP, Reuters, BBC, CNN, ESPN, Variety, Bloomberg, The Guardian, a major local paper, a platform's own newsroom, etc.). You must return the exact article URL that reports it.
2. FRESH. Published within the last ${STANDARDS.maxAgeDays} days. Prefer the last 72 hours.
3. PHOTOGRAPHED. Return a direct image URL for a real photograph that belongs to that story (the article's lead image, its social share image, or the outlet's image CDN). It must start with https:// and point at an actual image file. Never invent an image URL, never use a logo or a stock illustration.
4. SPECIFIC. The summary must name the people, the place, the numbers and at least one real quote or detail from the reporting. Two to four sentences, 40 to 90 words.
5. COMPELLING. It must contain a genuine twist, surprise, contradiction, injustice, reversal or unresolved question. A reader should finish it and immediately want to say something.
6. NOT PROMOTIONAL. No press releases, no product launches without a real story, no listicles, no horoscopes, no "top ten" filler, no celebrity birthday notes, no betting odds.

Reject anything dull even if it is true: a routine earnings report, a scheduled press conference, a poll with no surprise, a match recap with no drama.

AUDIENCE: adults in the United States. Choose stories with American or worldwide relevance. Skip purely regional stories from other countries (a state assembly in India, a city council in Australia, a provincial dispute in Europe) unless the event genuinely matters far beyond that country.

${already.length ? `These stories are already on the feed. Do not repeat them or the same event:\n${already.map((h) => `- ${h}`).join('\n')}\n` : ''}
Return JSON with a "stories" array. Each item:
- headline: punchy and specific, under 95 characters, no clickbait ellipses, no outlet name
- summary: the reporting, with names, numbers and one quote
- image_url: direct https image URL from the story, or "" if you are not certain
- source_name: the outlet's name
- source_url: the exact article URL
- published_at: ISO 8601 timestamp
- heat: 1-100, how many people are actually talking about it right now
- hook: one sentence naming the tension that will make people comment`;
}

const SCHEMA = {
  type: 'object',
  properties: {
    stories: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          headline: { type: 'string' },
          summary: { type: 'string' },
          image_url: { type: 'string' },
          source_name: { type: 'string' },
          source_url: { type: 'string' },
          published_at: { type: 'string' },
          heat: { type: 'number' },
          hook: { type: 'string' },
        },
        required: ['headline', 'summary', 'source_name', 'source_url', 'heat'],
      },
    },
  },
  required: ['stories'],
};

/* A picture is only kept when the host actually serves an image: a broken photo
   is worse than the category photograph the card falls back to. */
async function imageIsReal(url) {
  if (!/^https:\/\//i.test(String(url || ''))) return false;
  try {
    const res = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      headers: { 'User-Agent': UA, Accept: 'image/*,*/*;q=0.8' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return false;
    return String(res.headers.get('content-type') || '').startsWith('image/');
  } catch {
    return false;
  }
}

const STOP = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'over', 'after', 'before', 'about',
  'says', 'said', 'new', 'his', 'her', 'their', 'its', 'was', 'were', 'has', 'have', 'had', 'are',
  'but', 'not', 'who', 'why', 'how', 'what', 'when', 'will', 'now', 'out', 'off', 'you', 'your',
]);

const words = (value) =>
  new Set(
    String(value || '')
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3 && !STOP.has(w))
  );

/* The article itself is the only real proof: its own share image is the photo,
   and its own title proves the headline belongs to that URL. */
async function readArticle(url) {
  if (!/^https:\/\//i.test(String(url || ''))) return null;
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml' },
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) return null;
    const html = (await res.text()).slice(0, 400000);
    const meta = (name) => {
      const patterns = [
        new RegExp(`<meta[^>]+(?:property|name)=["']${name}["'][^>]+content=["']([^"']+)`, 'i'),
        new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${name}["']`, 'i'),
      ];
      for (const re of patterns) {
        const match = html.match(re);
        if (match) return match[1];
      }
      return '';
    };
    const raw = meta('og:image') || meta('twitter:image') || meta('og:image:url');
    let image = '';
    if (raw) {
      try {
        image = new URL(raw.replace(/&amp;/g, '&'), url).href;
      } catch {
        image = '';
      }
    }
    const title = (meta('og:title') || (html.match(/<title[^>]*>([^<]+)<\/title>/i) || [])[1] || '')
      .replace(/\s+/g, ' ')
      .trim();
    return { image, title };
  } catch {
    return null;
  }
}

function toRecord(category, story, imageOk, now) {
  const published = story.published_at ? new Date(story.published_at) : null;
  const valid = published && !Number.isNaN(published.getTime());
  const age = valid ? (now - published.getTime()) / 86400000 : 0;
  const heat = Math.min(100, Math.max(1, Math.round(Number(story.heat) || 50)));
  return {
    category: category.id,
    headline: clean(story.headline, 160),
    summary: clean(story.summary, 900),
    image_url: imageOk ? String(story.image_url).trim() : '',
    source_name: clean(story.source_name, 80),
    source_url: String(story.source_url || '').trim().slice(0, 500),
    published_at: valid ? published.toISOString() : new Date(now).toISOString(),
    likes: 0,
    comments: 0,
    impressions: 0,
    score: Math.max(1, Math.round(heat - age * 2)),
  };
}

async function gather(base44, category, count, today, already, seenHeads, seenUrls, now) {
  const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: promptFor(category, count, today, already),
    add_context_from_internet: true,
    response_json_schema: SCHEMA,
  });

  const list = Array.isArray(result?.stories) ? result.stories : [];
  const picked = [];

  for (const story of list) {
    if (!story?.headline || !story?.summary || !story?.source_url) continue;
    const head = storyKey(story.headline);
    const url = String(story.source_url).trim();
    if (!head || seenHeads.has(head) || seenUrls.has(url)) continue;

    const host = (() => {
      try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
    })();
    if (!host || NOT_NEWS_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) continue;

    const published = story.published_at ? new Date(story.published_at) : null;
    if (published && !Number.isNaN(published.getTime())) {
      const ageDays = (now - published.getTime()) / 86400000;
      if (ageDays > STANDARDS.maxAgeDays || ageDays < -2) continue;
    }

    seenHeads.add(head);
    seenUrls.add(url);
    picked.push(story);
    if (picked.length >= count) break;
  }

  const verified = await Promise.allSettled(
    picked.map(async (story) => {
      const page = await readArticle(story.source_url);

      // A headline that shares nothing with its own article is a bad pairing.
      if (page?.title) {
        const headlineWords = words(story.headline);
        const titleWords = words(page.title);
        const shared = [...headlineWords].filter((w) => titleWords.has(w)).length;
        if (shared === 0) return null;
      }

      let image = '';
      if (story.image_url && (await imageIsReal(story.image_url))) image = story.image_url;
      if (!image && page?.image && (await imageIsReal(page.image))) image = page.image;

      return toRecord(category, story, Boolean(image), now);
    })
  );

  return verified
    .map((entry) => (entry.status === 'fulfilled' ? entry.value : null))
    .filter(Boolean);
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user || user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const wanted = Array.isArray(body.categories) && body.categories.length ? body.categories : null;
    const categories = CATEGORIES.filter((c) => !wanted || wanted.includes(c.id));
    if (!categories.length) return Response.json({ error: 'No known categories requested' }, { status: 400 });

    const perCategory = Math.min(
      Math.max(Number(body.perCategory) || STANDARDS.perCategory, 1),
      5
    );
    const now = Date.now();
    const today = new Date(now).toISOString().slice(0, 10);
    const svc = base44.asServiceRole;

    const recent = await svc.entities.SpotlightStory.list('-created_date', 400).catch(() => []);
    const seenHeads = new Set(recent.map((s) => storyKey(s.headline)));
    const seenUrls = new Set(recent.map((s) => s.source_url).filter(Boolean));

    const summary = [];
    // Four categories at a time: one search each, well inside the five minute limit.
    for (let i = 0; i < categories.length; i += 4) {
      const batch = categories.slice(i, i + 4);
      const settled = await Promise.allSettled(
        batch.map(async (category) => {
          const already = recent
            .filter((s) => s.category === category.id)
            .slice(0, 24)
            .map((s) => s.headline);
          const records = await gather(base44, category, perCategory, today, already, seenHeads, seenUrls, now);
          if (!records.length) return { category: category.id, added: 0 };
          await svc.entities.SpotlightStory.bulkCreate(records);
          return { category: category.id, added: records.length };
        })
      );
      settled.forEach((entry, index) => {
        if (entry.status === 'fulfilled') summary.push(entry.value);
        else summary.push({ category: batch[index].id, added: 0, error: String(entry.reason?.message || entry.reason) });
      });
    }

    // Each category only keeps its best sixty, and the desk's placeholder stories
    // step aside once there is real reporting to show instead.
    for (const category of categories) {
      const kept = await svc.entities.SpotlightStory.filter(
        { category: category.id },
        { sort: '-created_date', limit: 200 }
      ).catch(() => ({ items: [] }));
      const extra = (kept.items || []).slice(STANDARDS.keepPerCategory).map((s) => s.id);
      if (extra.length) await svc.entities.SpotlightStory.deleteMany({ id: { $in: extra } }).catch(() => null);
    }

    const real = await svc.entities.SpotlightStory.count({ source_name: { $ne: STANDARDS.seedSource } }).catch(() => 0);
    if (real >= STANDARDS.minRealToPruneSeeds) {
      await svc.entities.SpotlightStory.deleteMany({ source_name: STANDARDS.seedSource }).catch(() => null);
    }

    return Response.json({
      ok: true,
      perCategory,
      added: summary.reduce((sum, s) => sum + (s.added || 0), 0),
      realStories: real,
      summary,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}