// Sample tiles with realistic photos so the Social Hub rows look fully populated.
const u = (id) => `https://images.unsplash.com/photo-${id}?w=300&h=300&fit=crop&q=80`;

/* A hub row shows a full set of tiles; a category page keeps the very same
   tiles, so both always list the same cards. */
export const HUB_ROW_LENGTH = 10;

export function withSamples(items = [], samples = [], prefix = "s") {
  const fill = samples.slice(0, Math.max(0, HUB_ROW_LENGTH - items.length));
  return [...items, ...fill.map((s, i) => ({ ...s, id: `${prefix}-${i}`, isSample: true }))];
}

export const STREAM_SAMPLES = [
  { label: "Live Music Tonight", image: u("1470229722913-7c0e2dbbafd3") },
  { label: "Hiking Adventure", image: u("1551632811-561732d1e306") },
  { label: "City Vibes", image: "https://media.base44.com/images/public/6ac40db708d83e8619ab9efd/f41147e4b_generated_image.png" },
  { label: "Photography", image: u("1542038784456-1ea8e935640e") },
  { label: "Bike Race", image: u("1517649763962-0c623066013b") },
  { label: "Track Meet", image: u("1461896836934-ffe607ba8211") },
  { label: "Swim Finals", image: u("1530549387789-4c1017266635") },
  { label: "Local News", image: u("1504711434969-e33886168f5c") },
  { label: "Cooking Live", image: u("1504674900247-0877df9cc836") },
  { label: "Car Meet", image: u("1492144534655-ae79c964c9d7") },
].map((s) => ({ ...s, kind: "stream" }));

export const EVENT_SAMPLES = [
  { label: "Community BBQ", image: u("1555939594-58d7cb561ad1"), meta: "Food & community", category: "barbecue" },
  { label: "Wine Festival", image: u("1414235077428-338989a2e8c0"), meta: "Local experiences", category: "drinks" },
  { label: "Valley Concert", image: u("1514525253161-7a46d19cd819"), meta: "Live music", category: "parties" },
  { label: "Food Truck Fest", image: u("1504674900247-0877df9cc836"), meta: "Food & community", category: "barbecue" },
  { label: "Summer Fest", image: u("1492684223066-81342ee5ff30"), category: "parties" },
  { label: "Biz Mixer", image: u("1540575467063-178a50c2df87"), category: "professional" },
  { label: "Group Hike", image: u("1551632811-561732d1e306"), category: "activities" },
  { label: "Soccer League", image: u("1574629810360-7efbbe195018"), category: "sports" },
  { label: "Dinner Club", image: u("1529193591184-b1d58069ecdd"), category: "barbecue" },
  { label: "Block Party", image: u("1533174072545-7a4b6ad7a6c3"), category: "parties" },
];

export const ARTIST_SAMPLES = [
  { label: "DJ Skyline", image: u("1516450360452-9312f5e86fc7"), meta: "Discover local talent" },
  { label: "The Midnight Band", image: u("1510915361894-db8b60106cb1"), meta: "Discover local talent" },
  { label: "Rising Phoenix", image: u("1511671782779-c97d3d27a1d4"), meta: "Discover local talent" },
  { label: "The Harmony Crew", image: u("1501386761578-eac5c94b800a"), meta: "Discover local talent" },
  { label: "Beat Maker", image: u("1511379938547-c1f69419868d") },
  { label: "The Locals", image: u("1498038432885-c6f3f1b912ee") },
  { label: "Lens & Light", image: u("1542038784456-1ea8e935640e") },
  { label: "Night Owls", image: u("1493225457124-a3eb161ffa5f") },
  { label: "Mic Check", image: u("1460661419201-fd4cecdf8a8b") },
].map((s) => ({ ...s, category: "artists" }));

export const CLIQ_SAMPLES = [
  { label: "Weekend Crew", image: u("1529156069898-49953e39b3ac") },
  { label: "Trail Buddies", image: u("1511632765486-a01980e01a18") },
  { label: "Study Squad", image: u("1522202176988-66273c2fd55f") },
  { label: "Party People", image: u("1517457373958-b7bdd4587205") },
  { label: "Founders", image: u("1515187029135-18ee286d815b") },
  { label: "Work Fam", image: u("1556761175-b413da4baf72") },
  { label: "Campers", image: u("1478131143081-80f7f84ca84d") },
  { label: "Peak Baggers", image: u("1506905925346-21bda4d32df4") },
  { label: "Play Dates", image: u("1503454537195-1dcabb73ffb9") },
  { label: "Car Club", image: u("1494976388531-d1058494cdd8") },
].map((s) => ({ ...s, kind: "cliqs" }));