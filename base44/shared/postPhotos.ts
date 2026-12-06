/*
 * The pictures the community's posts carry: ordinary phone snapshots of whatever
 * the post is about — a plate of food, the dog on the couch, a street corner, a
 * gym mirror — never polished stock photography, and never with a watermark,
 * caption or logo burned in. Every photo is served small and flat, like a phone
 * upload rather than a magazine shot.
 *
 * A post only gets a picture when its words point at something worth
 * photographing. Everything else stays text-only, the way a real feed is.
 */

/* Served the way a phone uploads a picture: small, flat and heavily
   compressed, so it reads as a snapshot rather than a photo-bank shot. */
const snap = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&crop=entropy&w=800&h=800&q=30&sat=-34&con=-14&fm=jpg`;

const DOG = ["1517849845537-4d257902454a", "1552053831-71594a27632d", "1583337130417-3346a1be7dee", "1543466835-00a7907e9de1"];
const COFFEE = ["1495474472287-4d71bcdd2085", "1509042239860-f550ce710b93", "1447933601403-0c6688de566e"];
const FOOD = ["1504674900247-0877df9cc836", "1555939594-58d7cb561ad1", "1414235077428-338989a2e8c0", "1529193591184-b1d58069ecdd", "1544025162-d76694265947", "1558030006-450675393462"];
const PLANTS = ["1416879595882-3373a0480b5b", "1485955900006-10f4d324d411", "1471286174890-9c112ffca5b4"];
const GYM = ["1571019613454-1cb2f99b2d8b", "1552674605-db6ffd4facb5", "1574629810360-7efbbe195018", "1546519638-68e109498ffc"];
const NIGHT = ["1533174072545-7a4b6ad7a6c3", "1517457373958-b7bdd4587205", "1470225620780-dba8ba36b745", "1514525253161-7a46d19cd819", "1493225457124-a3eb161ffa5f"];
const CITY = ["1449824913935-59a10b8d2000", "1477959858617-67f85cf4f1df", "1488459716781-31db52582fe9", "1529156069898-49953e39b3ac"];
const OUTDOORS = ["1507525428034-b723cf961d3e", "1495616811223-4d98c6e9c869", "1470252649378-9c29740c9fa8", "1476514525535-07fb3b4ae5f1", "1526772662000-3f88f10405ff"];
const HOME = ["1522708323590-d24dbb6b0267", "1488190211105-8b0e65b80b4e", "1534723452862-4c874018d66d"];
const BOOKS = ["1512820790803-83ca734da794"];
const FAMILY = ["1503919545889-aef636e10ad4", "1516627145497-ae6968895b74", "1503454537195-1dcabb73ffb9", "1560582861-45078880e48e"];
const CAR = ["1494976388531-d1058494cdd8", "1492144534655-ae79c964c9d7", "1503376780353-7e6692767b70", "1502877338535-766e1452684a"];
const WORK = ["1521737604893-d14cc237f11d", "1522202176988-66273c2fd55f", "1517245386807-bb43f82c33c4", "1556761175-b413da4baf72"];

/* Checked in this order: the more specific thing a post is about wins. */
const TOPICS: { match: RegExp; pool: string[] }[] = [
  { match: /dog|puppy|shelter|treat bag/i, pool: DOG },
  { match: /coffee|barista|latte|espresso|cafe/i, pool: COFFEE },
  { match: /basketball|pickup game|gym|pull-up|10k|\brun\b|sneakers|trail|hike|summit/i, pool: GYM },
  { match: /beach|sunset|ocean|clouds|\bsky\b|leaves/i, pool: OUTDOORS },
  { match: /car|mechanic|motorcycle|tire|tractor|\btruck\b|parking ticket|drive/i, pool: CAR },
  { match: /book|reading|read\b|bookstore/i, pool: BOOKS },
  { match: /plant|garden|tomato|flowers/i, pool: PLANTS },
  { match: /sink|plumber|paint|garage|apartment|cabinet|shelves|kitchen|lawn|mow|stir fry|cookbook|stove/i, pool: HOME },
  { match: /niece|nephew|toddler|grandma|grandmother|\bmom\b|\bdad\b|sister|brother|wedding|parents|my kids/i, pool: FAMILY },
  { match: /cook|dinner|pizza|pasta|recipe|taco|cereal|sourdough|dumpling|cake|bakery|peach|nachos|snacks|food|eat\b|grill|barbecue|market/i, pool: FOOD },
  { match: /karaoke|\bbar\b|drink|dance|party|concert|\bshow\b|playlist|music|rooftop|night out/i, pool: NIGHT },
  { match: /city|downtown|street|skyline|neighborhood|\bbus\b|block party|sidewalk/i, pool: CITY },
  { match: /job|raise|customer|office|class|volunteer|work from home|interview/i, pool: WORK },
];

const hash = (value: string) => [...value].reduce((sum, c) => sum + c.charCodeAt(0), 0);

/** A snapshot for a post, or "" when the post has nothing to photograph. */
export function postPhoto(content: string, seed = 0): string {
  const text = String(content || "");
  const topic = TOPICS.find((t) => t.match.test(text));
  if (!topic) return "";
  const pick = topic.pool[Math.abs(hash(text) + Math.trunc(seed)) % topic.pool.length];
  return snap(pick);
}