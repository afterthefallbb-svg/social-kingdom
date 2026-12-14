// The picture an event is saved with.
//
// A category alone cannot describe an event, so a photo picked from the category
// pool put a track runner on a kickboxing card and a street party on a bridge
// run. The photo is now chosen from what the event's own title names, and only
// falls back to the category when the title names nothing recognizable. Every
// event saved from now on is stored with a photo that shows what it is about.
const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=900&h=600&fit=crop&q=80`;

const hash = (value: string) => [...String(value || '')].reduce((a, c) => a + c.charCodeAt(0), 0);

export const PHOTOS: Record<string, string[]> = {
  sports: ['photo-1574629810360-7efbbe195018', 'photo-1461896836934-ffe607ba8211', 'photo-1546519638-68e109498ffc', 'photo-1517649763962-0c623066013b'],
  artists: ['photo-1470229722913-7ea0d1d1cd1f', 'photo-1493225457124-a3eb161ffa5f', 'photo-1501386761578-eac5c94b800a', 'photo-1524368535928-5b5e00ddc76b'],
  activities: ['photo-1551632811-561732d1e306', 'photo-1528605248644-14dd04022da1', 'photo-1490750967868-88aa4486c946', 'photo-1516450360452-9312f5e86fc7'],
  parties: ['photo-1533174072545-7a4b6ad7a6c3', 'photo-1514525253161-7a46d19cd819', 'photo-1492684223066-81342ee5ff30', 'photo-1470225620780-dba8ba36b745'],
  family: ['photo-1492684223066-81342ee5ff30', 'photo-1511632765486-a01980e01a18', 'photo-1476234251651-f353703a034d', 'photo-1503919545889-aef636e10ad4'],
  kids: ['photo-1471286174890-9c112ffca5b4', 'photo-1503454537195-1dcabb73ffb9', 'photo-1519689680058-324335c77eba', 'photo-1596464716127-f2a82984de30'],
  drinks: ['photo-1414235077428-338989a2e8c0', 'photo-1514933651103-005eec06c04b', 'photo-1470337458703-46ad1756a187', 'photo-1543007630-9710e4a00a20'],
  barbecue: ['photo-1555939594-58d7cb561ad1', 'photo-1529193591184-b1d58069ecdd', 'photo-1558030006-450675393462', 'photo-1550547660-d9450f859349'],
  professional: ['photo-1511578314322-379afb476865', 'photo-1540575467063-178a50c2df87', 'photo-1505373877841-8d25f7d46678', 'photo-1556761175-b413da4baf72'],
  resource_fairs: ['photo-1517245386807-bb43f82c33c4', 'photo-1488459716781-31db52582fe9', 'photo-1523580494863-6f3031224c94', 'photo-1472851294608-062f824d29cc'],
  religious: ['photo-1438032005730-c779502df39b', 'photo-1507692049790-de58290a4334', 'photo-1470229722913-7ea0d1d1cd1f', 'photo-1490730141103-6cac27aaab94'],
  automotive: ['photo-1503376780353-7e6692767b70', 'photo-1553440569-bcc63803a83d', 'photo-1492144534655-ae79c964c9d7', 'photo-1502877338535-766e1452684a'],
  daycare: ['photo-1587654780291-39c9404d746b', 'photo-1516627145497-ae6968895b74', 'photo-1544776193-352d25ca82cd', 'photo-1503454537195-1dcabb73ffb9'],
  local_sale: ['photo-1488459716781-31db52582fe9', 'photo-1472851294608-062f824d29cc', 'photo-1441986300917-64674bd600d8', 'photo-1555529669-e69e7aa0ba9a'],
  birthday: ['photo-1530103862676-de8c9debad1d', 'photo-1464349095431-e9a21285b5f3', 'photo-1513151233558-d860c5398176', 'photo-1533294455009-a77b7557d2d1'],
  christmas: ['photo-1512389142860-9c449e58a543', 'photo-1543589077-47d81606c1bf', 'photo-1482517967863-00e15c9b44be', 'photo-1513885535751-8b9238bd345a'],
};

/* Most specific first, each word a stem matched at the start of a word, so
   "bridge run" is a bridge before it is a run. */
const SUBJECTS: { words: string[]; photos: string[] }[] = [
  { words: ['bridge'], photos: ['1482341232961-3e5973a98e7b', '1666664333159-af126ac1d2e2', '1691902589182-40fd6ae0de81', '1680422997368-87fdeb2334cf'] },
  { words: ['kickbox', 'boxing', 'boxer', 'mma', 'muay thai', 'martial', 'fight night', 'sparring'], photos: ['1517438322307-e67111335449', '1486215397028-cb4f31efea3e', '1552072092-7f9b8d63efcb', '1549719386-74dfcbf7dbed'] },
  { words: ['marathon', '5k', '10k', 'fun run', 'running', 'runner', 'race', 'relay', 'track meet', 'cross country'], photos: ['1777788613992-5f2655a97e72', '1759674861540-afed9f86f94a', '1590333748338-d629e4564ad9', '1452626038306-9aae5e071dd3'] },
  { words: ['basketball', 'hoops'], photos: ['1546519638-68e109498ffc', '1504450758481-7338eba7524a', '1577416336755-0b86c3e4f1d8', '1767016697775-001518392206'] },
  { words: ['soccer'], photos: ['1579952363873-27f3bade9f55', '1552667466-07770ae110d0'] },
  { words: ['football', 'tailgate'], photos: ['1566577739112-5180d4bf9390', '1781650104690-a5309d91a26b'] },
  { words: ['baseball', 'softball'], photos: ['1471295253337-3ceaaedca402', '1784550806155-01d8e2aba97a'] },
  { words: ['hockey'], photos: ['1545471977-94cac22e71ed'] },
  { words: ['tennis', 'pickleball'], photos: ['1545151414-8a948e1ea54f', '1780087585348-681c2bee2634'] },
  { words: ['golf', 'putting'], photos: ['1500932334442-8761ee4810a7', '1776717163992-1919b844d715'] },
  { words: ['swim', 'aquatic'], photos: ['1530549387789-4c1017266635', '1519315901367-f34ff9154487'] },
  { words: ['cycl', 'bike ride', 'bicycle', 'bike race'], photos: ['1452573992436-6d508f200b30', '1758301059007-0726677b55bb'] },
  { words: ['yoga', 'pilates', 'stretch'], photos: ['1544367567-0f2fcb009e0b', '1761035005546-62b8018b212a'] },
  { words: ['ballet', 'dance', 'salsa', 'ballroom'], photos: ['1547153760-18fc86324498', '1758670334659-5a58d87fb8d7'] },
  { words: ['choir', 'chorus', 'sing-along', 'singalong', 'vocal'], photos: ['1761901219315-bfe7d72340b9', '1482627750753-afdba16659ef'] },
  { words: ['orchestra', 'symphony', 'violin', 'philharmonic', 'classical'], photos: ['1551696785-927d4ac2d35b', '1465847899084-d164df4dedc6'] },
  { words: ['comedy', 'stand-up', 'standup', 'improv'], photos: ['1514306191717-452ec28c7814', '1558970439-add78fc68990'] },
  { words: ['karaoke', 'open mic', 'mic night'], photos: ['1507676184212-d03ab07a01bf'] },
  { words: ['pottery', 'clay', 'ceramic'], photos: ['1595351298020-038700609878', '1781389004999-d1a7e41639c5'] },
  { words: ['art show', 'art walk', 'art exhibit', 'art festival', 'gallery', 'painting', 'sculpture', 'craft fair', 'artisan'], photos: ['1606819717115-9159c900370b', '1780328863518-59a2105192ac'] },
  { words: ['farmer', 'farmers market', 'produce', 'pumpkin patch'], photos: ['1526399743290-f73cb4022f48', '1761839257664-ecba169506c1'] },
  { words: ['food truck'], photos: ['1785324909704-86a007c5c9e6', '1565123409695-7b5ef63a2efb'] },
  { words: ['beer', 'brew', 'brewery', 'ale'], photos: ['1584225064536-d0fbc0a10f18', '1623937228271-992646fb0fba'] },
  { words: ['wine', 'winery', 'vineyard', 'champagne'], photos: ['1510812431401-41d2bd2722f3', '1770135005669-0094609c733e'] },
  { words: ['coffee', 'cafe', 'espresso'], photos: ['1509042239860-f550ce710b93', '1759269106058-a52e5ac35e01'] },
  { words: ['pizza'], photos: ['1513104890138-7c749659a591', '1769458313988-2cd932ab2777'] },
  { words: ['barbecue', 'bbq', 'cookout', 'cook-off', 'grill'], photos: ['1555939594-58d7cb561ad1', '1558030006-450675393462', '1529193591184-b1d58069ecdd'] },
  { words: ['parade', 'procession'], photos: ['1609051589207-264fb1f91000', '1781105349842-52e0546fae02'] },
  { words: ['firework', 'fourth of july', '4th of july'], photos: ['1560986752-2e31d9507413', '1777799034756-b07fdb93a5cf'] },
  { words: ['carnival', 'county fair', 'state fair', 'fairground', 'amusement'], photos: ['1739080662561-74acabd779de', '1567129318332-9141ad4b9805'] },
  { words: ['flea market', 'swap meet', 'antique', 'vendor'], photos: ['1784897390386-ed76ed8f79d6', '1597668900045-b9283c0de174'] },
  { words: ['church', 'worship', 'prayer', 'bible', 'mass', 'revival'], photos: ['1478147427282-58a87a120781', '1762013728525-4e093240ae7b'] },
  { words: ['volunteer', 'charity', 'fundraiser', 'cleanup', 'clean-up'], photos: ['1559027615-cd4628902d4a', '1557660559-42497f78035b'] },
  { words: ['health fair', 'wellness', 'blood drive', 'clinic', 'vaccine'], photos: ['1761250027507-c0be614c0254', '1783622913605-a168cb8357f1'] },
  { words: ['job fair', 'career', 'hiring', 'resume'], photos: ['1521791136064-7986c2920216', '1561489422-45de3d015e3e'] },
  { words: ['tech', 'coding', 'hackathon', 'startup', 'developer', 'robotics', 'stem'], photos: ['1540575467063-178a50c2df87', '1760367120107-2b734a515cdd'] },
  { words: ['dog', 'puppy', 'pet adoption', 'animal', 'kitten'], photos: ['1561037404-61cd46aa615b', '1762062313689-5ae5398c1c13'] },
  { words: ['car show', 'car meet', 'classic car', 'cars and coffee', 'auto show', 'motorsport', 'raceway'], photos: ['1775955352267-dae2922a8dce', '1777861583392-dc48efeef3ec'] },
  { words: ['motorcycle', 'bike rally'], photos: ['1609630875171-b1321377ee65', '1763244737839-220b4cd0259e'] },
  { words: ['camp', 'camping', 'campfire', 'scout'], photos: ['1504280390367-361c6d9f38f4', '1786579372510-34591c5321df'] },
  { words: ['hike', 'hiking', 'trail', 'nature walk'], photos: ['1501554728187-ce583db33af7', '1762635293732-6cece59da6fb'] },
  { words: ['garden', 'plant sale', 'flower', 'horticultur'], photos: ['1534710961216-75c88202f43e', '1778594006034-230d11763ebb'] },
  { words: ['beach', 'lake', 'shore', 'pier'], photos: ['1790274742487-31d48580c801', '1768006273852-07a34dede095'] },
  { words: ['christmas', 'holiday market', 'santa', 'tree lighting'], photos: ['1544212415-85fec3f52087', '1766355583257-680e48b7189c'] },
  { words: ['halloween', 'pumpkin', 'haunted', 'costume'], photos: ['1477516561410-f0b5dd8319e4', '1761501701190-315d76541167'] },
  { words: ['thanksgiving', 'turkey'], photos: ['1547573854-74d2a71d0826', '1771161409360-e07e34e20c1b'] },
  { words: ['easter', 'egg hunt'], photos: ['1711483667294-77be302059e3', '1773491355068-4ca459e029b7'] },
  { words: ['kids', 'children', 'playground', 'toddler', 'storytime', 'play date'], photos: ['1575783970733-1aaedde1db74', '1763561553595-a60112a2977e'] },
  { words: ['library', 'book', 'reading', 'author', 'poetry'], photos: ['1469013078550-305e63b7c8f7', '1716329106544-612b35aa9f8e'] },
  { words: ['chess'], photos: ['1560174038-da43ac74f01b', '1764105720554-695f1673fb50'] },
  { words: ['gaming', 'esports', 'video game', 'tournament'], photos: ['1542751371-adc38448a05e', '1534423861386-85a16f5d13fd'] },
  { words: ['concert', 'live music', 'band', 'jazz', 'singer', 'guitar', 'dj', 'music festival', 'vinyl', 'songwriter'], photos: ['1470229722913-7c0e2dbbafd3', '1514525253161-7a46d19cd819', '1516450360452-9312f5e86fc7', '1493225457124-a3eb161ffa5f', '1501386761578-eac5c94b800a', '1524368535928-5b5e00ddc76b'] },
  { words: ['party', 'club night', 'nightlife', 'rave', 'block party'], photos: ['1533174072545-7a4b6ad7a6c3', '1492684223066-81342ee5ff30', '1517457373958-b7bdd4587205'] },
  { words: ['birthday'], photos: ['1530103862676-de8c9debad1d', '1464349095431-e9a21285b5f3'] },
  { words: ['food', 'dinner', 'tasting', 'brunch', 'feast', 'fest'], photos: ['1414235077428-338989a2e8c0', '1504674900247-0877df9cc836'] },
];

const MATCHERS = SUBJECTS.map((s) => ({ re: new RegExp(`\\b(${s.words.join('|')})`, 'i'), photos: s.photos }));

export function photoForEvent({ title = '', category = '', seed = '' }: { title?: string; category?: string; seed?: string }) {
  const match = MATCHERS.find((m) => m.re.test(String(title)));
  if (match) return photo(match.photos[Math.abs(hash(seed || title)) % match.photos.length]);
  const list = PHOTOS[category] || PHOTOS.activities;
  return photo(list[Math.abs(hash(seed || title || category)) % list.length]);
}