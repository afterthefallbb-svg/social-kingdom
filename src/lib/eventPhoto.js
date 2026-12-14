// A photo that actually shows what an event is about.
//
// Ingested events arrive with a generic picture for their category, so a
// kickboxing card could show a track runner and a bridge run could show a
// street party. Every event card resolves its photo here instead: the picture
// is chosen from what the event's own title names, so a bridge run shows a
// bridge, a boxing card shows a ring, and a wine tasting shows wine. Only when
// nothing in the title is recognizable does it fall back to the category.
import { coverPhoto } from "@/lib/coverPhotos";

const photo = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;

const hash = (value) => [...String(value || "")].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100003, 7);

/* Most specific first: "bridge run" is a bridge, not a run, so the bridge rule
   has to be reached before the running rule. Each word is a stem matched at the
   start of a word, so "run" finds "runner" and "running". */
const SUBJECTS = [
  { words: ["bridge"], photos: ["1482341232961-3e5973a98e7b", "1666664333159-af126ac1d2e2", "1691902589182-40fd6ae0de81", "1680422997368-87fdeb2334cf"] },
  { words: ["kickbox", "boxing", "boxer", "mma", "muay thai", "martial", "fight night", "sparring"], photos: ["1517438322307-e67111335449", "1486215397028-cb4f31efea3e", "1552072092-7f9b8d63efcb", "1549719386-74dfcbf7dbed"] },
  { words: ["marathon", "half marathon", "5k", "10k", "fun run", "running", "runner", "race", "relay", "track meet", "cross country"], photos: ["1777788613992-5f2655a97e72", "1759674861540-afed9f86f94a", "1590333748338-d629e4564ad9", "1452626038306-9aae5e071dd3"] },
  { words: ["basketball", "hoops"], photos: ["1546519638-68e109498ffc", "1504450758481-7338eba7524a", "1577416336755-0b86c3e4f1d8", "1767016697775-001518392206"] },
  { words: ["soccer"], photos: ["1579952363873-27f3bade9f55", "1552667466-07770ae110d0"] },
  { words: ["football", "tailgate"], photos: ["1566577739112-5180d4bf9390", "1781650104690-a5309d91a26b"] },
  { words: ["baseball", "softball"], photos: ["1471295253337-3ceaaedca402", "1784550806155-01d8e2aba97a"] },
  { words: ["hockey", "skating rink"], photos: ["1545471977-94cac22e71ed"] },
  { words: ["tennis", "pickleball"], photos: ["1545151414-8a948e1ea54f", "1780087585348-681c2bee2634"] },
  { words: ["golf", "putting"], photos: ["1500932334442-8761ee4810a7", "1776717163992-1919b844d715"] },
  { words: ["swim", "aquatic", "pool party"], photos: ["1530549387789-4c1017266635", "1519315901367-f34ff9154487"] },
  { words: ["cycl", "bike ride", "bicycle", "bike race", "biker"], photos: ["1452573992436-6d508f200b30", "1758301059007-0726677b55bb"] },
  { words: ["yoga", "pilates", "stretch"], photos: ["1544367567-0f2fcb009e0b", "1761035005546-62b8018b212a"] },
  { words: ["ballet", "dance", "salsa", "ballroom", "swing night"], photos: ["1547153760-18fc86324498", "1758670334659-5a58d87fb8d7"] },
  { words: ["choir", "chorus", "sing-along", "singalong", "vocal"], photos: ["1761901219315-bfe7d72340b9", "1482627750753-afdba16659ef"] },
  { words: ["orchestra", "symphony", "violin", "philharmonic", "classical"], photos: ["1551696785-927d4ac2d35b", "1465847899084-d164df4dedc6"] },
  { words: ["comedy", "stand-up", "standup", "improv"], photos: ["1514306191717-452ec28c7814", "1558970439-add78fc68990"] },
  { words: ["karaoke", "open mic", "mic night"], photos: ["1507676184212-d03ab07a01bf"] },
  { words: ["pottery", "clay", "ceramic"], photos: ["1595351298020-038700609878", "1781389004999-d1a7e41639c5"] },
  { words: ["art show", "art walk", "art exhibit", "art festival", "gallery", "painting", "sculpture", "craft fair", "artisan"], photos: ["1606819717115-9159c900370b", "1780328863518-59a2105192ac"] },
  { words: ["farmer", "farmers market", "produce", "pumpkin patch"], photos: ["1526399743290-f73cb4022f48", "1761839257664-ecba169506c1"] },
  { words: ["food truck", "food trucks"], photos: ["1785324909704-86a007c5c9e6", "1565123409695-7b5ef63a2efb"] },
  { words: ["beer", "brew", "brewery", "ale"], photos: ["1584225064536-d0fbc0a10f18", "1623937228271-992646fb0fba"] },
  { words: ["wine", "winery", "vineyard", "champagne"], photos: ["1510812431401-41d2bd2722f3", "1770135005669-0094609c733e"] },
  { words: ["coffee", "cafe", "espresso"], photos: ["1509042239860-f550ce710b93", "1759269106058-a52e5ac35e01"] },
  { words: ["pizza", "pizzeria"], photos: ["1513104890138-7c749659a591", "1769458313988-2cd932ab2777"] },
  { words: ["barbecue", "bbq", "cookout", "cook-off", "grill"], photos: ["1555939594-58d7cb561ad1", "1558030006-450675393462", "1529193591184-b1d58069ecdd"] },
  { words: ["parade", "procession"], photos: ["1609051589207-264fb1f91000", "1781105349842-52e0546fae02"] },
  { words: ["firework", "fourth of july", "4th of july"], photos: ["1560986752-2e31d9507413", "1777799034756-b07fdb93a5cf"] },
  { words: ["carnival", "county fair", "state fair", "fairground", "amusement"], photos: ["1739080662561-74acabd779de", "1567129318332-9141ad4b9805"] },
  { words: ["flea market", "swap meet", "antique", "vendor"], photos: ["1784897390386-ed76ed8f79d6", "1597668900045-b9283c0de174"] },
  { words: ["church", "worship", "prayer", "bible", "mass", "revival"], photos: ["1478147427282-58a87a120781", "1762013728525-4e093240ae7b"] },
  { words: ["volunteer", "charity", "fundraiser", "benefit dinner", "cleanup", "clean-up"], photos: ["1559027615-cd4628902d4a", "1557660559-42497f78035b"] },
  { words: ["health fair", "wellness", "blood drive", "clinic", "vaccine"], photos: ["1761250027507-c0be614c0254", "1783622913605-a168cb8357f1"] },
  { words: ["job fair", "career", "hiring", "resume"], photos: ["1521791136064-7986c2920216", "1561489422-45de3d015e3e"] },
  { words: ["tech", "coding", "hackathon", "startup", "developer", "ai ", "robotics", "stem"], photos: ["1540575467063-178a50c2df87", "1760367120107-2b734a515cdd"] },
  { words: ["dog", "puppy", "pet adoption", "animal", "cat ", "kitten"], photos: ["1561037404-61cd46aa615b", "1762062313689-5ae5398c1c13"] },
  { words: ["car show", "car meet", "classic car", "cars and coffee", "auto show", "motorsport", "raceway", "drag strip"], photos: ["1775955352267-dae2922a8dce", "1777861583392-dc48efeef3ec"] },
  { words: ["motorcycle", "bike rally", "biker rally"], photos: ["1609630875171-b1321377ee65", "1763244737839-220b4cd0259e"] },
  { words: ["camp", "camping", "campfire", "scout"], photos: ["1504280390367-361c6d9f38f4", "1786579372510-34591c5321df"] },
  { words: ["hike", "hiking", "trail", "nature walk", "outdoor adventure"], photos: ["1501554728187-ce583db33af7", "1762635293732-6cece59da6fb"] },
  { words: ["garden", "plant sale", "flower", "horticultur"], photos: ["1534710961216-75c88202f43e", "1778594006034-230d11763ebb"] },
  { words: ["beach", "lake", "shore", "pier", "river clean"], photos: ["1790274742487-31d48580c801", "1768006273852-07a34dede095"] },
  { words: ["christmas", "holiday market", "santa", "tree lighting"], photos: ["1544212415-85fec3f52087", "1766355583257-680e48b7189c"] },
  { words: ["halloween", "pumpkin", "haunted", "costume"], photos: ["1477516561410-f0b5dd8319e4", "1761501701190-315d76541167"] },
  { words: ["thanksgiving", "turkey"], photos: ["1547573854-74d2a71d0826", "1771161409360-e07e34e20c1b"] },
  { words: ["easter", "egg hunt"], photos: ["1711483667294-77be302059e3", "1773491355068-4ca459e029b7"] },
  { words: ["kids", "children", "playground", "toddler", "storytime", "family fun", "play date"], photos: ["1575783970733-1aaedde1db74", "1763561553595-a60112a2977e"] },
  { words: ["library", "book", "reading", "author", "poetry"], photos: ["1469013078550-305e63b7c8f7", "1716329106544-612b35aa9f8e"] },
  { words: ["chess"], photos: ["1560174038-da43ac74f01b", "1764105720554-695f1673fb50"] },
  { words: ["gaming", "esports", "video game", "tournament"], photos: ["1542751371-adc38448a05e", "1534423861386-85a16f5d13fd"] },
  { words: ["concert", "live music", "band", "jazz", "singer", "guitar", "dj", "music festival", "vinyl", "songwriter"], photos: ["1470229722913-7c0e2dbbafd3", "1514525253161-7a46d19cd819", "1516450360452-9312f5e86fc7", "1493225457124-a3eb161ffa5f", "1501386761578-eac5c94b800a", "1524368535928-5b5e00ddc76b"] },
  { words: ["party", "club night", "nightlife", "rave", "block party"], photos: ["1533174072545-7a4b6ad7a6c3", "1492684223066-81342ee5ff30", "1517457373958-b7bdd4587205"] },
  { words: ["birthday"], photos: ["1530103862676-de8c9debad1d", "1464349095431-e9a21285b5f3"] },
  { words: ["food", "dinner", "tasting", "brunch", "feast", "fest"], photos: ["1414235077428-338989a2e8c0", "1504674900247-0877df9cc836"] },
];

const MATCHERS = SUBJECTS.map((s) => ({ re: new RegExp(`\\b(${s.words.join("|")})`, "i"), photos: s.photos }));

/* The photo an event card shows: its own uploaded picture if it has one,
   otherwise the picture its title names, otherwise its category's cover. */
export function eventPhoto(event = {}) {
  const own = event.image_url || event.image || "";
  if (own.includes("media.base44.com")) return own;
  const title = String(event.title || event.label || "");
  const match = MATCHERS.find((m) => m.re.test(title));
  if (match) return photo(match.photos[hash(event.id || title) % match.photos.length]);
  return coverPhoto(event.id || title, event.category, "events");
}

/* True when the photo came from the event's title, so a row keeps it instead of
   swapping it for a category stand-in to avoid a repeat. */
export function hasSubjectPhoto(event = {}) {
  return MATCHERS.some((m) => m.re.test(String(event.title || event.label || "")));
}