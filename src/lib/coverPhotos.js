// Real cover photos used whenever a record has no picture of its own, so the
// app shows a photo instead of a placeholder mark. Each category draws from a
// large library of topical photos (photoLibrary.json) plus a curated Unsplash
// pool, so neighbouring cards never show the same picture.
import photoLibrary from "@/lib/photoLibrary.json";

const photo = (id, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const POOLS = {
  // event categories
  sports: ["1574629810360-7efbbe195018", "1517649763962-0c623066013b", "1461896836934-ffe607ba8211", "1546519638-68e109498ffc", "1579952363873-27f3bade9f55", "1552667466-07770ae110d0", "1521412644187-c49fa049e84d", "1530549387789-4c1017266635"],
  automotive: ["1494976388531-d1058494cdd8", "1492144534655-ae79c964c9d7", "1503376780353-7e6692767b70", "1552519507-da3b142c6e3d", "1502877338535-766e1452684a", "1541899481282-d53bffe3c35d"],
  barbecue: ["1555939594-58d7cb561ad1", "1414235077428-338989a2e8c0", "1504674900247-0877df9cc836", "1529193591184-b1d58069ecdd", "1544025162-d76694265947", "1558030006-450675393462"],
  drinks: ["1514933651103-005eec06c04b", "1533174072545-7a4b6ad7a6c3", "1470337458703-46ad1756a187", "1514362545857-3bc16c4c7d1b", "1544145945-f90425340c7e", "1572116469696-31de0f17cc34", "1543007630-9710e4a00a20"],
  parties: ["1533174072545-7a4b6ad7a6c3", "1517457373958-b7bdd4587205", "1492684223066-81342ee5ff30", "1470225620780-dba8ba36b745", "1524368535928-5b5e00ddc76b", "1496337589254-7e19d01cec44", "1514525253161-7a46d19cd819", "1470229722913-7c0e2dbbafd3"],
  professional: ["1540575467063-178a50c2df87", "1515187029135-18ee286d815b", "1556761175-b413da4baf72", "1521737604893-d14cc237f11d", "1531482615713-2afd69097998", "1517245386807-bb43f82c33c4", "1552581234-26160f608093"],
  resource_fairs: ["1540575467063-178a50c2df87", "1522202176988-66273c2fd55f", "1529156069898-49953e39b3ac", "1587337657836-5084db88308c", "1559223607-a43c990c692c", "1591115765373-5207764f72e7"],
  daycare: ["1503454537195-1dcabb73ffb9", "1478131143081-80f7f84ca84d", "1543342384-1f1350e27861", "1560582861-45078880e48e", "1596464716127-f2a82984de30", "1503919545889-aef636e10ad4"],
  kids: ["1471286174890-9c112ffca5b4", "1596464716127-f2a82984de30", "1551632811-561732d1e306", "1503454537195-1dcabb73ffb9", "1560582861-45078880e48e", "1543342384-1f1350e27861", "1516627145497-ae6968895b74"],
  family: ["1506905925346-21bda4d32df4", "1492684223066-81342ee5ff30", "1519457431-44ccd64a579b", "1488190211105-8b0e65b80b4e", "1503919545889-aef636e10ad4", "1516627145497-ae6968895b74", "1471286174890-9c112ffca5b4"],
  religious: ["1438032005730-c779502df39b", "1548625149-fc4a29cf7092", "1507692049790-de58290a4334", "1519892300165-cb5542fb47c7", "1506905925346-21bda4d32df4"],
  activities: ["1551632811-561732d1e306", "1542038784456-1ea8e935640e", "1516197370049-569c4eaba1d6", "1506126613408-eca07ce68773", "1526772662000-3f88f10405ff", "1476514525535-07fb3b4ae5f1", "1533105079780-92b9be482077"],
  artists: ["1516450360452-9312f5e86fc7", "1510915361894-db8b60106cb1", "1511671782779-c97d3d27a1d4", "1501386761578-eac5c94b800a", "1511379938547-c1f69419868d", "1498038432885-c6f3f1b912ee", "1493225457124-a3eb161ffa5f", "1460661419201-fd4cecdf8a8b", "1547153760-18fc86324498"],
  local_sale: ["1472851294608-062f824d29cc", "1556742049-0cfed4f6a45d", "1488459716781-31db52582fe9", "1534723452862-4c874018d66d", "1504674900247-0877df9cc836"],
  // non-event kinds
  stream: ["1470229722913-7c0e2dbbafd3", "1551632811-561732d1e306", "1542038784456-1ea8e935640e", "1517649763962-0c623066013b", "1530549387789-4c1017266635", "1504711434969-e33886168f5c", "1524368535928-5b5e00ddc76b", "1514525253161-7a46d19cd819", "1516450360452-9312f5e86fc7", "1501386761578-eac5c94b800a", "1492684223066-81342ee5ff30", "1511379938547-c1f69419868d"],
  cliqs: ["1529156069898-49953e39b3ac", "1511632765486-a01980e01a18", "1522202176988-66273c2fd55f", "1517457373958-b7bdd4587205", "1478131143081-80f7f84ca84d", "1494976388531-d1058494cdd8", "1521737604893-d14cc237f11d", "1517245386807-bb43f82c33c4"],
  generic: ["1533174072545-7a4b6ad7a6c3", "1514525253161-7a46d19cd819", "1540575467063-178a50c2df87", "1551632811-561732d1e306", "1524368535928-5b5e00ddc76b", "1496337589254-7e19d01cec44"],
};

// Every category's full library: the topical photo library first, then the
// curated Unsplash pool, so a long list of cards still never repeats.
const LIBRARY = {};
for (const key of new Set([...Object.keys(POOLS), ...Object.keys(photoLibrary)])) {
  const urls = [...(photoLibrary[key] || []), ...(POOLS[key] || []).map((id) => photo(id))];
  if (urls.length) LIBRARY[key] = urls;
}
LIBRARY.generic = [...(photoLibrary.activities || []), ...(POOLS.generic || []).map((id) => photo(id))];

const hash = (value) => [...String(value || "")].reduce((a, c) => a + c.charCodeAt(0), 0);

/** A stable photo for a record that has none: by kind, else by category, else generic. */
export function coverPhoto(seed = "", category = "", kind = "") {
  const pool = LIBRARY[kind] || LIBRARY[category] || LIBRARY.generic;
  return pool[hash(seed || category || kind) % pool.length];
}

/** Cover for an event-ish record: its own photo, or a topical stand-in. */
export function eventCover(event, kind = "events") {
  return event?.image_url || coverPhoto(event?.id || event?.title, event?.category, kind);
}

/** A photo's identity: the same shot at two sizes is still the same picture,
    so compare the Unsplash id (or the file name for a library photo), never
    the full url. */
const photoKey = (url = "") => {
  const s = String(url).split("?")[0];
  const unsplash = s.match(/images\.unsplash\.com\/photo-([\w-]+)/);
  if (unsplash) return `u:${unsplash[1]}`;
  return `c:${s.split("/").pop()}`;
};

/** Photos for a list of cards where no two repeat: a record's own photo wins,
    and a repeat falls back to another shot from its own category, so every card
    stays topical and visibly different. Pass one shared `used` set to keep a
    whole page — several rows — free of repeats. */
export function spreadCovers(items = [], used = new Set()) {
  const next = new Map();
  return items.map((item) => {
    const key = LIBRARY[item?.kind] ? item.kind : LIBRARY[item?.category] ? item.category : "generic";
    const pool = LIBRARY[key];
    if (item?.image && !used.has(photoKey(item.image))) {
      used.add(photoKey(item.image));
      return item;
    }
    const start = next.get(key) || hash(item?.id || item?.label) % pool.length;
    let pick = null;
    for (let i = 0; i < pool.length; i += 1) {
      const candidate = pool[(start + i) % pool.length];
      if (!used.has(photoKey(candidate))) {
        pick = candidate;
        next.set(key, (start + i + 1) % pool.length);
        break;
      }
    }
    if (!pick) {
      pick = pool[start % pool.length];
      next.set(key, (start + 1) % pool.length);
    }
    used.add(photoKey(pick));
    return { ...item, image: pick };
  });
}