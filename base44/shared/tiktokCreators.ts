/* TikTok is the first source for the Stream library: its player fills the whole
   screen, so every category is stocked with TikTok clips before YouTube tops it
   up. The clips come straight from TikTok's own creator embed pages, which
   publish each creator's newest clips with their cover art and play counts —
   no key and no third-party service in between. */

export const TIKTOK_CREATORS: Record<string, string[]> = {
  'Products': ['target', 'walmart', 'lego', 'dave2d'],
  'Life Hacks': ['5.minute.crafts', 'blossom', 'target', 'walmart'],
  'Talent': ['bellapoarch', 'addisonre', 'charlidxmelio', 'lizzo'],
  'Foodies': ['iamtabithabrown', 'cookingwithlynja', 'nickdigiovanni', 'gordonramsay'],
  'music clips': ['taylorswift', 'lizzo', 'bellapoarch', 'dualipa'],
  'Fashion/Thrift': ['fashionnova', 'nike', 'adidas', 'styledby'],
  'Fitness': ['gymshark', 'therock', 'nike', 'adidas'],
  'Comedy/Laughs': ['khaby.lame', 'zachking', 'addisonre', 'mrbeast', '420doggface208'],
  'Self-care/Health': ['dr.karanr', 'headspace', 'toneitup', 'skincarebyhyram'],
  'Paranormal': ['theparanormalfiles', 'mrballen', 'chills'],
  'Tech/Science': ['markrober', 'nasa', 'billnye', 'mkbhd', 'dave2d'],
  'Pets/animals': ['nala_cat', 'dougthepug', 'mayapolarbear', 'natgeo'],
  'Transformations': ['5.minute.crafts', 'blossom', 'zachking'],
  'make up': ['hudabeauty', 'jamescharles', 'nikki_makeup'],
  'Qoutes/Affirmations': ['motivation', 'goalcast', 'mindset', 'dr.karanr'],
  'all other': ['mrbeast', '420doggface208', 'lego', 'natgeo', 'disney'],
};

// A clip earns its place on the row by the plays it has drawn.
export const TIKTOK_MIN_PLAYS = 50000;

const EMBED_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
};

export type TikTokClip = {
  id: string;
  desc: string;
  coverUrl: string;
  playCount: number;
  author: string;
};

/* The creator's newest clips, read from the JSON TikTok puts inside its own
   creator embed page. */
export async function fetchCreatorClips(handle: string): Promise<TikTokClip[]> {
  const res = await fetch(`https://www.tiktok.com/embed/@${handle}`, {
    headers: EMBED_HEADERS,
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) return [];
  const html = await res.text();
  const match = html.match(/<script[^>]*id="__FRONTITY_CONNECT_STATE__"[^>]*>([\s\S]*?)<\/script>/);
  if (!match) return [];

  let state: any;
  try {
    state = JSON.parse(match[1]);
  } catch {
    return [];
  }

  let items: any[] | null = null;
  const find = (node: any, depth: number) => {
    if (items || !node || typeof node !== 'object' || depth > 7) return;
    if (Array.isArray(node)) {
      if (node.length && node[0] && node[0].id && node[0].coverUrl) {
        items = node;
        return;
      }
      node.forEach((child) => find(child, depth + 1));
      return;
    }
    for (const key of Object.keys(node)) find(node[key], depth + 1);
  };
  find(state, 0);
  if (!items) return [];

  return (items as any[])
    .filter((item) => item && item.id && item.coverUrl && !item.privateItem)
    .map((item) => ({
      id: String(item.id),
      desc: String(item.desc || '').trim(),
      coverUrl: String(item.coverUrl),
      playCount: Number(item.playCount || 0),
      author: String(item.authorUniqueId || handle),
    }));
}