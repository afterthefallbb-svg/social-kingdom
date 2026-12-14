/* The Spotlight feed: ten news & comments categories, in the order they lead
   the hub — most popular first. Every story is stored against one of these ids,
   so the order here is only display order and never changes a story's home. */
export const SPOTLIGHT_CATEGORIES = [
  { id: "breaking_news", name: "Breaking News", sub: "Global" },
  { id: "sports_rivalries", name: "Sports & Rivalries" },
  { id: "celebrities_icons", name: "Celebrities & Icons" },
  { id: "scandals_corruption", name: "Scandals & Corruption" },
  { id: "politics", name: "Politics" },
  { id: "popular_music", name: "Popular Music" },
  { id: "content_creators", name: "Content Creators" },
  { id: "money_investment", name: "Money & Investment" },
  { id: "tech_ai", name: "Tech & AI" },
  { id: "truly_unbelievable", name: "Truly Unbelievable" },
];

export function spotlightCategory(id) {
  return SPOTLIGHT_CATEGORIES.find((c) => c.id === id) || { id, name: "Spotlight" };
}

/* Four six-hour windows a day. The hub's category covers change at midnight,
   six, noon and six, so every category card turns over four times a day and
   never sits on the same photo — or on yesterday's. */
const SLOT_MS = 6 * 60 * 60 * 1000;

export function spotlightSlot(now = Date.now()) {
  return Math.floor(now / SLOT_MS);
}

const slotHash = (value) => [...String(value || "")].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100003, 7);

/** The story a category leads with right now: drawn from its most popular few,
 *  moving on one place every six hours. */
export function featuredStory(stories = [], categoryId = "", slot = spotlightSlot()) {
  if (!stories.length) return null;
  const pool = stories.slice(0, 6);
  return pool[(slot + slotHash(categoryId)) % pool.length];
}

/** 12,480 → "12K", 1,240,000 → "1.2M" — the counts every card carries. */
export function formatCount(n) {
  const v = Number(n) || 0;
  if (v >= 1000000) return `${(v / 1000000).toFixed(v >= 10000000 ? 0 : 1).replace(/\.0$/, "")}M`;
  if (v >= 1000) return `${(v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(/\.0$/, "")}K`;
  return String(v);
}