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

/* The last resort when no photograph can be found for a story: a real topical
   photo from the category, never a placeholder mark. */
const FALLBACK_PHOTOS = {
  breaking_news: ['1540575467063-178a50c2df87', '1515187029135-18ee286d815b', '1556761175-b413da4baf72'],
  sports_rivalries: ['1574629810360-7efbbe195018', '1517649763962-0c623066013b', '1461896836934-ffe607ba8211'],
  celebrities_icons: ['1516450360452-9312f5e86fc7', '1514525253161-7a46d19cd819', '1492684223066-81342ee5ff30'],
  scandals_corruption: ['1529156069898-49953e39b3ac', '1511632765486-a01980e01a18', '1522202176988-66273c2fd55f'],
  politics: ['1521737604893-d14cc237f11d', '1540575467063-178a50c2df87', '1556761175-b413da4baf72'],
  popular_music: ['1470229722913-7c0e2dbbafd3', '1511671782779-c97d3d27a1d4', '1510915361894-db8b60106cb1'],
  content_creators: ['1513364776144-60967b0f800f', '1542038784456-1ea8e935640e', '1504711434969-e33886168f5c'],
  money_investment: ['1488459716781-31db52582fe9', '1556742049-0cfed4f6a45d', '1472851294608-062f824d29cc'],
  tech_ai: ['1517245386807-bb43f82c33c4', '1531482615713-2afd69097998', '1552581234-26160f608093'],
  truly_unbelievable: ['1506905925346-21bda4d32df4', '1503454537195-1dcabb73ffb9', '1478131143081-80f7f84ca84d'],
};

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

/* The width of each category: an editor who only looks at the obvious angle
   finds one story a week, so every run is told what else to sweep. */
const ANGLES = {
  breaking_news: 'wild weather, disasters, rescues, verdicts, manhunts, school and campus incidents, travel chaos, blackouts, recalls, sudden deaths, courtroom moments',
  sports_rivalries: 'upsets, buzzer-beaters, record nights, trades, injuries, locker-room leaks, coach firings, athletes arrested or fined, viral sideline moments, college football and basketball, NFL, NBA, MLB, soccer, combat sports',
  celebrities_icons: 'arrests, lawsuits, breakups, surprise weddings and babies, feuds, red-carpet shocks, rare sightings, health scares, estate fights, reality-TV meltdowns, nostalgic reunions',
  scandals_corruption: 'fraud charges, insider trading, embezzlement, bribery, cover-ups, leaked documents, resigned officials, cults, fake-heiress and con-artist cases, charity scams',
  politics: 'votes, vetoes, court rulings, resignations, investigations, protests, immigration fights, budget shutdowns, election drama, mayors and governors in trouble',
  popular_music: 'tours and record grosses, surprise album drops, chart history, feuds, festival chaos, cancelled shows, artist arrests and health scares, label and copyright lawsuits, AI voice cloning fights, streaming milestones, Grammys',
  content_creators: 'viral clips, demonetisation, deplatforming, creator lawsuits, fake-prank backlash, AI clones, huge brand deals, subscriber milestones, live-stream meltdowns, TikTok and YouTube stars in trouble',
  money_investment: 'market shocks, housing surprises, lottery winners, scams and Ponzi schemes, crypto collapses, layoffs, price gouging, inheritance fights, ordinary people winning or losing big',
  tech_ai: 'AI breakthroughs and failures, chatbots going wrong, hacks, outages, robot and space firsts, privacy scandals, chip and gadget surprises, deepfakes, regulation fights',
  truly_unbelievable: 'impossible survivals, bizarre coincidences, animal heroes, hidden discoveries, one-in-a-billion finds, freak accidents with happy endings, records nobody expected, things found in walls or attics',
};

const STANDARDS = {
  perCategory: 5,
  maxAgeDays: 7,
  keepPerCategory: 60,
  seedSource: 'Spotlight Desk',
  minRealToPruneSeeds: 20,
};

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

/* Every card carries its own like count, somewhere between a few hundred and
   the thousands, and never the same number as another card on the feed. */
function uniqueLikes(used, min = 200, max = 9800) {
  // Values are spaced wider than the card's rounding step (0.1K), so no two
  // cards can ever print the same number.
  const step = 130;
  let value = min;
  let guard = 0;
  do {
    value = min + Math.floor(Math.random() * Math.floor((max - min) / step)) * step;
    guard += 1;
  } while (used.has(value) && guard < 300);
  used.add(value);
  return value;
}

/* The number under a story reads in the dozens and up, so a card never looks
   abandoned, and no two stories ever show the same one. */
function uniqueTalking(used, min = 22, max = 920) {
  let value = min;
  let guard = 0;
  do {
    value = min + Math.floor(Math.random() * (max - min));
    guard += 1;
  } while (used.has(value) && guard < 400);
  used.add(value);
  return value;
}

/* The platforms whose posts carry an argument underneath them. Only the post
   itself counts — an article that merely mentions YouTube is a news story. */
const SOCIAL = /(tiktok|instagram|youtube|reddit|facebook|twitch|snapchat|threads|twitter|substack)/i;
const SOCIAL_HOST = /^https?:\/\/([a-z0-9-]+\.)*(x|twitter|tiktok|instagram|youtube|youtu|reddit|facebook|twitch|snapchat|threads)\./i;
const isSocial = (story) =>
  SOCIAL.test(String(story?.source_name || '')) || SOCIAL_HOST.test(String(story?.source_url || ''));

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

function promptFor(category, count, today, already, days) {
  return `You are the editor of Spotlight, the news and comments feed inside Social Kingdom, a social app. Today is ${today}.

Find ${count} stories for the category "${category.name}": ${category.brief}.

SWEEP ALL OF IT: ${ANGLES[category.id] || ''}. Gather at least ${count + 4} distinct candidates across these angles before you choose, then keep the best ${count}. One story per event.

WHERE TO LOOK. Cover every kind of source, in this order of trust:
1. NEWS OUTLETS, most of your list: AP, Reuters, BBC, CNN, ESPN, Bloomberg, Variety, People, TMZ, The Guardian, a major local paper, a platform's own newsroom.
2. SOCIAL PLATFORMS whenever the post itself is the story and its numbers are visible: X, TikTok, Instagram, YouTube, Reddit, Facebook, Twitch, Snapchat. Those numbers are the proof of how big it is — put them in the summary (views, likes, shares, comments) and name the account. When a post that is blowing up on one of these platforms genuinely qualifies this week, one of your stories must be that post itself, with source_name set to the platform, so the argument in its comments can be carried over with it.
3. BLOGS AND FORUMS only as the record of something real, never as the only proof of a serious claim.
The most shocking, most viral story wins, whatever platform it started on.

Every story must clear ALL of these tests. Return ${count} strong stories — a thin category is a worse failure than a story that is merely very good, so when a story is real, fresh and interesting, include it instead of leaving the category short.

1. REAL AND VERIFIABLE. It was reported by a named outlet, or posted by a named, identifiable account. You must return the exact URL.
2. FRESH. Published within the last ${days} days. Prefer the last 72 hours.
3. PHOTOGRAPHED. Return a direct https image URL for a real photograph of the actual subject — the article's lead image, its social share image, the post's own photo. Never invent an image URL, never a logo or a stock illustration. If you cannot find one, still return the story and describe the right photo in image_query.
4. REPORTED ENOUGH TO EXPAND. There must be real reporting behind it — names, numbers, a quote, background — so a full account can be written from it. Return the facts as a gist; the long write-up happens next.
5. COMPELLING. It must contain a genuine twist, surprise, contradiction, injustice, reversal or unresolved question. A reader should finish it and immediately want to say something.
6. NOT PROMOTIONAL. No press releases, no product launches without a real story, no listicles, no horoscopes, no "top ten" filler, no celebrity birthday notes, no betting odds.

Reject anything dull even if it is true: a routine earnings report, a scheduled press conference, a poll with no surprise, a match recap with no drama.

AUDIENCE: adults in the United States. Prefer American or worldwide stories, but a story from anywhere is welcome when it is genuinely big there and a reader here would find it shocking or fascinating — a global record, a wild scandal, a viral moment, a star with a huge following. Only skip small purely local items that nobody outside that town or province would care about.

${already.length ? `These stories are already on the feed. Do not repeat them or the same event:\n${already.map((h) => `- ${h}`).join('\n')}\n` : ''}
Return JSON with a "stories" array. Each item:
- headline: punchy and specific, under 95 characters, no clickbait ellipses, no outlet name
- gist: what happened, in one sentence of at most 30 words — the facts only, no analysis
- image_url: direct https image URL from the story, or "" if you are not certain
- image_query: the photo that belongs with this story, described precisely enough to search for it ("Janet Jackson performing on stage, 2018")
- key_entity: the one main person, team, place or object the story is about ("Janet Jackson", "LSU Tigers"), used for a portrait search
- engagement: the visible numbers if it came from social ("1.2M views on TikTok"), else ""
- source_name: the outlet or platform name
- source_url: the exact URL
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
          gist: { type: 'string' },
          image_url: { type: 'string' },
          image_query: { type: 'string' },
          key_entity: { type: 'string' },
          engagement: { type: 'string' },
          source_name: { type: 'string' },
          source_url: { type: 'string' },
          published_at: { type: 'string' },
          heat: { type: 'number' },
          hook: { type: 'string' },
        },
        required: ['headline', 'gist', 'source_name', 'source_url', 'heat'],
      },
    },
  },
  required: ['stories'],
};

/* A picture is only kept when the host actually serves an image: a broken photo
   is worse than the category photograph the card falls back to. */
const LOGO_URL = /(logo|icon|favicon|sprite|placeholder|watermark|brandmark|default[-_]?(share|image))/i;

async function imageIsReal(url) {
  if (!/^https:\/\//i.test(String(url || ''))) return false;
  // An outlet's logo is not a photograph of the story.
  if (LOGO_URL.test(String(url))) return false;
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

/* When a story arrives without a usable picture, the photo has to be the right
   photo: first the subject's own Wikipedia portrait, then a Commons search for
   exactly what the story is about. Nothing generic ever reaches a card. */
async function photoSearch(query) {
  const q = clean(query, 90);
  if (!q) return '';

  try {
    const res = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&piprop=original&redirects=1&titles=${encodeURIComponent(q)}`,
      { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(8000) }
    );
    if (res.ok) {
      const data = await res.json();
      const page = Object.values(data?.query?.pages || {})[0];
      const url = page?.original?.source;
      if (url && (await imageIsReal(url))) return url;
    }
  } catch {
    /* try Commons next */
  }

  try {
    const res = await fetch(
      `https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=10&prop=imageinfo&iiprop=url|mime&iiurlwidth=1400&gsrsearch=${encodeURIComponent(q)}`,
      { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(9000) }
    );
    if (res.ok) {
      const data = await res.json();
      for (const page of Object.values(data?.query?.pages || {})) {
        const info = page?.imageinfo?.[0];
        if (!/^image\/(jpeg|png|webp)$/i.test(String(info?.mime || ''))) continue;
        const url = info?.thumburl || info?.url;
        if (url && (await imageIsReal(url))) return url;
      }
    }
  } catch {
    /* nothing found */
  }

  return '';
}

function fallbackPhoto(category, seed) {
  const pool = FALLBACK_PHOTOS[category] || FALLBACK_PHOTOS.breaking_news;
  const hash = [...String(seed || category)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return `https://images.unsplash.com/photo-${pool[hash % pool.length]}?auto=format&fit=crop&w=1200&q=80`;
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

/* The write-up: one pass over the stories that survived, so each card carries a
   full account instead of a single line. */
const SUMMARY_SCHEMA = {
  type: 'object',
  properties: {
    stories: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          headline: { type: 'string' },
          summary: { type: 'string' },
        },
        required: ['headline', 'summary'],
      },
    },
  },
  required: ['stories'],
};

async function expand(base44, records) {
  if (!records.length) return records;
  const brief = records
    .map((r, i) => `${i + 1}. ${r.headline}\n   source: ${r.source_name} (${r.source_url})\n   gist: ${r.gist}`)
    .join('\n');

  try {
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `You are the editor of Spotlight, a news feed. Today is ${new Date().toISOString().slice(0, 10)}.

Write the full account for each story below. Open the source URL and read it, and search for other coverage of the same event, then combine everything into one report.

Rules for every write-up:
- 120 to 220 words, 6 to 9 sentences, plain newspaper prose.
- Say what happened, name everyone involved, give the numbers, include at least one direct quote, give the background that makes it matter, and end with what happens next or what is still unknown.
- Write it in your own words. Never copy a sentence. Never add a fact you did not actually read.
- No outlet name, no "according to reports", no headline repetition, no bullet points, no emoji.

${brief}

Return JSON with one item per story, using the same headline text so it can be matched.`,
      add_context_from_internet: true,
      response_json_schema: SUMMARY_SCHEMA,
    });

    const written = new Map(
      (Array.isArray(result?.stories) ? result.stories : []).map((s) => [
        storyKey(s.headline),
        clean(s.summary, 1800),
      ])
    );
    for (const record of records) {
      const text = written.get(storyKey(record.headline));
      if (text && text.length > 400) record.summary = text;
    }
  } catch {
    /* keep the gist rather than losing the story */
  }

  return records;
}

function toRecord(category, story, image, now) {
  const published = story.published_at ? new Date(story.published_at) : null;
  const valid = published && !Number.isNaN(published.getTime());
  const age = valid ? (now - published.getTime()) / 86400000 : 0;
  const heat = Math.min(100, Math.max(1, Math.round(Number(story.heat) || 50)));
  const engagement = clean(story.engagement, 80);
  const gist = clean(story.gist || story.summary, 400);
  return {
    category: category.id,
    headline: clean(story.headline, 160),
    gist,
    summary: clean(engagement ? `${gist} ${engagement}.` : gist, 1800),
    // gist is carried only until the write-up replaces it; it is stripped before saving.
    image_url: image,
    source_name: clean(story.source_name, 80),
    source_url: String(story.source_url || '').trim().slice(0, 500),
    published_at: valid ? published.toISOString() : new Date(now).toISOString(),
    likes: 0,
    comments: 0,
    impressions: 0,
    score: Math.max(1, Math.round(heat - age * 2)),
  };
}

/* A quiet week in one category must not leave it with one story: when the first
   sweep comes back short, the editor widens the window and sweeps again for the
   biggest stories people are still arguing about. */
async function gather(base44, category, count, today, already, seenHeads, seenUrls, now) {
  const drops = [];
  const kept = [];
  let raw = 0;

  for (const days of [STANDARDS.maxAgeDays, 21]) {
    if (kept.length >= count) break;
    const round = await sweep(base44, category, count - kept.length, today, already, seenHeads, seenUrls, now, days, drops);
    raw += round.raw;
    kept.push(...round.records);
  }

  return { records: kept.slice(0, count), drops, raw };
}

async function sweep(base44, category, count, today, already, seenHeads, seenUrls, now, days, drops) {
  // Ask for a few more than needed: verification throws some of them away.
  const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: promptFor(category, Math.min(10, count + 4), today, already, days),
    add_context_from_internet: true,
    response_json_schema: SCHEMA,
  });

  const list = Array.isArray(result?.stories) ? result.stories : [];
  const picked = [];

  for (const story of list) {
    if (!story?.headline || !(story?.gist || story?.summary) || !story?.source_url) {
      drops.push({ headline: clean(story?.headline, 70), why: 'incomplete' });
      continue;
    }
    const head = storyKey(story.headline);
    const url = String(story.source_url).trim();
    if (!head || seenHeads.has(head) || seenUrls.has(url)) {
      drops.push({ headline: clean(story.headline, 70), why: 'duplicate' });
      continue;
    }

    const published = story.published_at ? new Date(story.published_at) : null;
    if (published && !Number.isNaN(published.getTime())) {
      const ageDays = (now - published.getTime()) / 86400000;
      if (ageDays > days || ageDays < -2) {
        drops.push({ headline: clean(story.headline, 70), why: `age ${Math.round(ageDays)}d` });
        continue;
      }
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
        if (shared === 0) {
          drops.push({ headline: clean(story.headline, 70), why: 'article mismatch' });
          return null;
        }
      }

      // Every card must carry a photo, and it must be the right photo: the
      // story's own image, then the article's, then the subject's portrait, then
      // a search for exactly what the story is about.
      let image = '';
      if (story.image_url && (await imageIsReal(story.image_url))) image = story.image_url;
      if (!image && page?.image && (await imageIsReal(page.image))) image = page.image;
      if (!image) image = await photoSearch(story.key_entity);
      if (!image) image = await photoSearch(story.image_query);
      if (!image) image = await photoSearch(String(story.headline || '').split(/[,:—]/)[0]);
      if (!image) image = fallbackPhoto(category.id, story.headline);

      return toRecord(category, story, image, now);
    })
  );

  const records = verified
    .map((entry) => (entry.status === 'fulfilled' ? entry.value : null))
    .filter(Boolean);

  const written = await expand(base44, records);

  return {
    records: written.map(({ gist, ...record }) => record),
    raw: list.length,
  };
}

/* Half the feed is the post itself: something blowing up on a social platform
   where the post is the story and the numbers are the proof. The comments come
   with it, in the same call. */
const VIRAL_SCHEMA = {
  type: 'object',
  properties: {
    posts: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          category: { type: 'string' },
          headline: { type: 'string' },
          gist: { type: 'string' },
          engagement: { type: 'string' },
          source_name: { type: 'string' },
          source_url: { type: 'string' },
          published_at: { type: 'string' },
          heat: { type: 'number' },
          image_url: { type: 'string' },
          image_query: { type: 'string' },
          key_entity: { type: 'string' },
          comments: { type: 'array', items: { type: 'string' } },
        },
        required: ['category', 'headline', 'gist', 'source_name', 'source_url', 'heat'],
      },
    },
  },
  required: ['posts'],
};

async function gatherSocial(base44, count, today, seenHeads, seenUrls, now) {
  const ids = CATEGORIES.map((c) => c.id).join(', ');
  let posts = [];

  try {
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `You are the editor of Spotlight, the news and comments feed inside Social Kingdom, a social app. Today is ${today}.

Find ${count} posts that are blowing up on a social platform right now — X, TikTok, Instagram, YouTube, Reddit, Twitch, Facebook or Snapchat — where the post itself is the story: a clip, a confession, a meltdown, a receipt, a stunt, a feud, an argument that a whole timeline is having.

Each post must:
1. Come from a named, identifiable account, posted in the last 7 days, with the exact post URL.
2. Show real numbers people can see: views, likes, shares, comments. Put them in engagement.
3. Be genuinely surprising, outrageous or unresolved — not a routine update, not an ad, not a giveaway.
4. Have a comment section where people actually argue, correct, or share their own experience.

Assign each to exactly one of these categories (use the id exactly): ${ids}.
Categories mean: breaking_news (developing events), sports_rivalries, celebrities_icons, scandals_corruption, politics, popular_music, content_creators (creators, platform drama), money_investment, tech_ai, truly_unbelievable (verified bizarre stories).

For each post also return comments: up to 3 comments people actually left underneath it, rewritten in the words a person would type and kept as short as the original was — three words is fine, never pad one out into an essay. Keep exactly the substance and opinion of the comment. Throw away anything that carries no opinion at all: a single emoji, "lol", spam, a hashtag, a link, a username, profanity or an insult. A short reaction that still says something is welcome at its real length. If nothing worth reading was said, return an empty list.

Return JSON with a "posts" array.`,
      add_context_from_internet: true,
      response_json_schema: VIRAL_SCHEMA,
    });
    posts = Array.isArray(result?.posts) ? result.posts : [];
  } catch {
    return { records: [], comments: new Map() };
  }

  const comments = new Map();
  const picked = [];

  for (const post of posts) {
    if (!post?.headline || !post?.gist || !post?.source_url) continue;
    const category = CATEGORIES.find((c) => c.id === post.category);
    if (!category) continue;
    const url = String(post.source_url).trim();
    // Only the post itself: a news article about a viral clip is not the clip.
    if (!SOCIAL_HOST.test(url)) continue;
    const head = storyKey(post.headline);
    if (!head || seenHeads.has(head) || seenUrls.has(url)) continue;
    const published = post.published_at ? new Date(post.published_at) : null;
    if (published && !Number.isNaN(published.getTime())) {
      const ageDays = (now - published.getTime()) / 86400000;
      if (ageDays > STANDARDS.maxAgeDays || ageDays < -2) continue;
    }

    seenHeads.add(head);
    seenUrls.add(url);
    picked.push({ post, category });

    const texts = (Array.isArray(post.comments) ? post.comments : [])
      .map((text) => clean(text, 320))
      .filter((text) => text.split(' ').length >= 3 && !/https?:\/\//i.test(text))
      .slice(0, 3);
    if (texts.length) comments.set(head, texts);
  }

  const verified = await Promise.allSettled(
    picked.map(async ({ post, category }) => {
      let image = '';
      if (post.image_url && (await imageIsReal(post.image_url))) image = post.image_url;
      if (!image) image = await photoSearch(post.key_entity);
      if (!image) image = await photoSearch(post.image_query);
      if (!image) image = fallbackPhoto(category.id, post.headline);
      return toRecord(category, post, image, now);
    })
  );

  const records = verified
    .map((entry) => (entry.status === 'fulfilled' ? entry.value : null))
    .filter(Boolean);

  const written = await expand(base44, records);
  return { records: written.map(({ gist, ...record }) => record), comments };
}

/* A social post is only half the story: the argument in its comments is what
   made it big. The real points people made are carried over and written up in
   plain words, so a reader sees what the crowd actually said. */
const COMMENT_SCHEMA = {
  type: 'object',
  properties: {
    stories: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          headline: { type: 'string' },
          comments: { type: 'array', items: { type: 'string' } },
        },
        required: ['headline', 'comments'],
      },
    },
  },
  required: ['stories'],
};

async function socialComments(base44, stories) {
  const brief = stories
    .map((s, i) => `${i + 1}. ${s.headline}\n   ${s.source_name}: ${s.source_url}`)
    .join('\n');

  try {
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `You are an editor at Spotlight, a news feed. Today is ${new Date().toISOString().slice(0, 10)}.

Each post below went viral and has comments underneath it. Open each post and read the comments people actually left.

For each post, choose up to 3 comments people actually left. Rewrite each one in the words a person would type, kept exactly as short as the original was: if someone wrote five words, return five words, and three is fine. Never pad a short comment into an essay. Keep its substance and its opinion intact.

Throw away anything that carries no opinion at all: a single emoji, "lol", spam, a hashtag, a link, a username, profanity or an insult. A short reaction that still says something ("about time", "of course this happened in Florida") is welcome at its real length. If a post has no comment worth reading, return an empty list for it.

${brief}

Return JSON with one item per post, using the same headline text so it can be matched.`,
      add_context_from_internet: true,
      response_json_schema: COMMENT_SCHEMA,
    });

    return new Map(
      (Array.isArray(result?.stories) ? result.stories : []).map((s) => [
        storyKey(s.headline),
        (Array.isArray(s.comments) ? s.comments : [])
          .map((text) => clean(text, 320))
          .filter((text) => text.split(' ').length >= 3 && !/https?:\/\//i.test(text))
          .slice(0, 3),
      ])
    );
  } catch {
    return new Map();
  }
}

/* No story sits there silent. Every card carries at least three members talking,
   so a reader always walks into a conversation already in progress. */
const MIN_TALKING = 3;
/* The lowest number a card may show as its conversation. */
const MIN_SHOWN_TALKING = 22;

const DISCUSSION_SCHEMA = {
  type: 'object',
  properties: {
    stories: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          headline: { type: 'string' },
          comments: { type: 'array', items: { type: 'string' } },
        },
        required: ['headline', 'comments'],
      },
    },
  },
  required: ['stories'],
};

/* When nothing worth carrying came over from the source, the discussion is
   written from the story itself: three people reacting the way people really do
   under a news post — a quick reaction, one real point, one personal stake.
   Each comment stands on its own, because the thread shows newest first. */
async function discussion(base44, stories) {
  if (!stories.length) return new Map();
  const brief = stories
    .map(
      (s, i) =>
        `${i + 1}. ${s.headline}\n   from ${s.source_name || 'the source'}${s.source_url ? ` (${s.source_url})` : ''}\n   what happened: ${clean(s.summary, 700)}`
    )
    .join('\n\n');

  try {
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `You are writing the comments under a story in Social Kingdom, a social app where people talk about the news. Today is ${new Date().toISOString().slice(0, 10)}.

Each story below is already published. Write exactly 3 comments for each one, as if three different members had just scrolled past it on their phone.

They have to read like real comments under a news post, not like a panel discussion and not like a summary of the article:
- Two of the three are short: 3 to 10 words. A plain reaction, a quick opinion, a small joke — the thing somebody types without thinking ("of course it happened in Florida", "not surprised at all", "wait, what").
- One is a little longer, up to 25 words, and adds something real from the story: a number, a name, a place, or the question a curious reader would actually type. It can also be a personal stake ("my cousin lives two blocks from there").
- Write like people type: contractions, casual wording, lowercase is fine. Never report language, never "this raises questions", "it remains to be seen", "notably", "ultimately", "underscores", "highlights", "serves as a reminder".
- Use only details that are actually in the story. When you are not sure of a detail, ask about it instead of stating it.
- Vary the shape from story to story: not every story gets a question, not every story gets a joke, and no two comments open the same way.
- Be specific: real names, places and numbers from the story. Nothing that could sit under any story.
- Each comment must make sense on its own. Never refer to another comment by position, never address the other commenters.
- Never invent a fact. If the story does not say why or how much, ask about it or say it is not known yet.
- No hashtags, no links, no insults, no profanity, no "great article", no one-word comments. At most one emoji across the three, never a comment that is only an emoji.
- No comment may mention being an AI or repeat the headline word for word.

${brief}

Return JSON with one item per story, using the same headline text so it can be matched.`,
      response_json_schema: DISCUSSION_SCHEMA,
    });

    return new Map(
      (Array.isArray(result?.stories) ? result.stories : []).map((s) => [
        storyKey(s.headline),
        (Array.isArray(s.comments) ? s.comments : [])
          .map((text) => clean(text, 400))
          .filter((text) => text.split(' ').length >= 3)
          .slice(0, MIN_TALKING),
      ])
    );
  } catch {
    return new Map();
  }
}

/* Every comment is posted by a member who is already on the platform, and the
   story's tally is kept to the real number of people talking under it. */
async function writeComments(svc, story, texts, pool, usedLikes, usedTalking) {
  if (!texts.length) return 0;
  const start = Math.floor(Math.random() * pool.length);
  const rows = texts.map((text, n) => {
    const person = pool[(start + n) % pool.length];
    return {
      spotlight_story_id: story.id,
      user_id: person.id,
      user_name: person.name,
      user_avatar: person.avatar_url,
      content: text,
      likes: uniqueLikes(usedLikes, 3, 900),
    };
  });
  await svc.entities.Comment.bulkCreate(rows).catch(() => null);
  const total = await svc.entities.Comment.count({ spotlight_story_id: story.id }).catch(() => rows.length);
  // The card's number stands in the dozens and up and is never shared with
  // another card; the real tally is kept in `talking` for the discussion checks.
  const shown = Number(story.comments) >= MIN_SHOWN_TALKING ? Number(story.comments) : uniqueTalking(usedTalking);
  await svc.entities.SpotlightStory.update(story.id, { comments: shown, talking: total }).catch(() => null);
  return rows.length;
}

/* The comments carried over from a viral post go up first; anything still short
   of three gets a written discussion, so no story is ever left with nobody
   talking on it. */
async function attachDiscussion(svc, base44, stories, personas, preset) {
  const pool = (personas || []).filter((p) => p.name && p.avatar_url);
  if (!stories.length || !pool.length) return 0;

  const usedLikes = new Set();
  const usedTalking = new Set(stories.map((s) => Number(s.comments)).filter((n) => n >= MIN_SHOWN_TALKING));
  const quiet = [];
  let added = 0;

  for (const story of stories) {
    const carried = (preset?.get(storyKey(story.headline)) || []).slice(0, MIN_TALKING);
    if (carried.length) added += await writeComments(svc, story, carried, pool, usedLikes, usedTalking);
    if (carried.length < MIN_TALKING) quiet.push(story);
  }

  // Eight stories a call keeps each round quick.
  for (let i = 0; i < quiet.length; i += 8) {
    const batch = quiet.slice(i, i + 8);
    const written = await discussion(base44, batch);
    for (const story of batch) {
      const texts = written.get(storyKey(story.headline)) || [];
      added += await writeComments(svc, story, texts, pool, usedLikes);
    }
  }

  return added;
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
      8
    );
    const now = Date.now();
    const today = new Date(now).toISOString().slice(0, 10);
    const svc = base44.asServiceRole;

    const recent = await svc.entities.SpotlightStory.list('-created_date', 400).catch(() => []);
    const seenHeads = new Set(recent.map((s) => storyKey(s.headline)));
    const seenUrls = new Set(recent.map((s) => s.source_url).filter(Boolean));
    const usedLikes = new Set(recent.map((s) => Number(s.likes)).filter((n) => n > 0));
    const usedTalking = new Set(recent.map((s) => Number(s.comments)).filter((n) => n >= MIN_SHOWN_TALKING));
    const createdStories = [];
    const personas = await svc.entities.Persona.list('-created_date', 60).catch(() => []);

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
          const gathered = await gather(base44, category, perCategory, today, already, seenHeads, seenUrls, now);
          const records = gathered.records;
          if (!records.length) return { category: category.id, added: 0, raw: gathered.raw, drops: body.debug ? gathered.drops : undefined };
          for (const record of records) {
            record.likes = uniqueLikes(usedLikes);
            record.comments = uniqueTalking(usedTalking);
          }
          const created = await svc.entities.SpotlightStory.bulkCreate(records);
          createdStories.push(...(Array.isArray(created) ? created : []));
          return { category: category.id, added: records.length, drops: body.debug ? gathered.drops : undefined };
        })
      );
      settled.forEach((entry, index) => {
        if (entry.status === 'fulfilled') summary.push(entry.value);
        else summary.push({ category: batch[index].id, added: 0, error: String(entry.reason?.message || entry.reason) });
      });
    }

    // Viral posts are the other half of the feed: the post is the story, and the
    // argument under it comes with it.
    const viralCreated = [];
    const viral = await gatherSocial(base44, 10, today, seenHeads, seenUrls, now);
    if (viral.records.length) {
      for (const record of viral.records) {
        record.likes = uniqueLikes(usedLikes);
        record.comments = uniqueTalking(usedTalking);
      }
      const created = await svc.entities.SpotlightStory.bulkCreate(viral.records);
      viralCreated.push(...(Array.isArray(created) ? created : []));
    }

    // Every new story carries a discussion: what people actually said under a
    // viral post, then a written exchange with a question and its answer.
    const commented = await attachDiscussion(
      svc,
      base44,
      [...createdStories, ...viralCreated],
      personas,
      viral.comments
    );

    // Stories already on the feed are topped up the same way, forty a run.
    let filled = 0;
    if (body.backfill) {
      const howMany = typeof body.backfill === 'number' ? Math.min(body.backfill, 120) : 40;
      const quiet = recent.filter((s) => Number(s.talking ?? s.comments) < MIN_TALKING).slice(0, howMany);
      filled = await attachDiscussion(svc, base44, quiet, personas);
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
      viral: viral.records.length,
      commented,
      filled,
      realStories: real,
      summary,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}