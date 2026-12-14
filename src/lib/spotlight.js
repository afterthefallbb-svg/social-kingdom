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

/** 12,480 → "12K", 1,240,000 → "1.2M" — the counts every card carries. */
export function formatCount(n) {
  const v = Number(n) || 0;
  if (v >= 1000000) return `${(v / 1000000).toFixed(v >= 10000000 ? 0 : 1).replace(/\.0$/, "")}M`;
  if (v >= 1000) return `${(v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(/\.0$/, "")}K`;
  return String(v);
}