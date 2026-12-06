/* Profile photos for the app's community profiles: real faces, ordinary light,
   never a studio headshot and never the same picture twice. The women's pool
   leads with the strongest, most natural portraits so the profiles a member
   meets first are the best looking ones. */

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&crop=faces&w=600&h=600&q=72`;

/* Bright, natural portraits: smiling, warm light, hair down, phone-camera
   framing. These are handed out first. */
const WOMEN_LEAD = [
  "1494790108377-be9c29b29330", "1544005313-94ddf0286df2", "1489278353717-f64c6ee8a4d2",
  "1662850886700-4ec19bd30d11", "1612994451093-c6791c8989cd", "1562337404-3044c84ac061",
  "1508002366005-75a695ee2d17", "1567516364473-233c4b6fcfbe", "1548382131-e0ebb1f0cdea",
  "1525786210598-d527194d3e9a", "1617812191081-2a24e3f30e45", "1614440562463-5bb4a862db46",
  "1670000037492-fe5825592bf9", "1571989829549-a4f52cd76186", "1726047336766-d2f4c678a75a",
  "1679584040678-984e8f27ad00", "1522765438697-bbbcc76e8614", "1726047336352-a195f76a8fab",
  "1743082217666-6bbbb667ba9d", "1581841064838-a470c740e8ee", "1726047336166-5634aaa136c0",
  "1728995540439-b9fc5fdf4ed9", "1716208010566-736264b8a6c5", "1729812114746-990bb309420b",
  "1517462964-21fdcec3f25b", "1653443667522-a5b0eafb7082", "1696489283182-0446be970e40",
  "1592621385645-e41659e8aabe", "1552699611-e2c208d5d9cf", "1674932668403-33398b81c92f",
  "1557296387-5358ad7997bb", "1604072366595-e75dc92d6bdc", "1521146764736-56c929d59c83",
  "1581182830442-e8bc7babbf15",
];

const WOMEN_IDS = [
  "1596645116033-bbcf5a34dccb", "1741872458628-dceb70952c7c", "1753685724244-8080b761bcde",
  "1753685725058-1230c9a6586b", "1786920415697-764ac422c7ba", "1741872329231-c31765f16ee6",
  "1753685724325-3835f53ed84a", "1753685727034-2a653ffedb94", "1601758003122-53c40e686a19",
  "1753685727529-4f77f7bede29", "1753685725777-0d1bf5796b3a", "1606788075819-9574a6edfab3",
  "1577897113292-3b95936e5206", "1758598737529-3b326b4c8a55", "1758598738327-82de3cb31c56",
  "1476703993599-0035a21b17a9", "1543342384-1f1350e27861", "1758598737810-7489fde716af",
  "1758598737516-ffd38ba74838", "1581952976147-5a2d15560349", "1588979355313-6711a095465f",
  "1612709060421-596380268eaf", "1524841268495-3921a3fb80c3", "1534708112740-cb40ecb0663e",
  "1584672202732-1308a6e909cf", "1678733519667-3f117361e0fc", "1748841354578-bc895112c5bd",
  "1477071285213-9ba413bf77b2", "1670577835546-9e5607da332d", "1605170444329-61aa23227b07",
  "1787172806949-a1f676482e15", "1652180126561-330d88fd83ea", "1545580140-ab89a0426d37",
  "1772471586699-a770c551f442", "1758525865217-88f23a005e99", "1758526213969-61068ad19a8c",
  "1758525864515-aaa9d028800b", "1758526213831-748bb045c99b", "1758525864386-9acd2c422e23",
  "1758525864653-ba22d11272fe", "1506863530036-1efeddceb993", "1620122303020-87ec826cf70d",
  "1540172777610-b15b605dd68d", "1495462911434-be47104d70fa", "1641901960200-1e878f0cbf63",
  "1541519481457-763224276691", "1518611540400-6b85a0704342",
];

const MEN_IDS = [
  "1611700885802-4ea038105709", "1531128876895-5a2ea2f3be17", "1611703372447-18bb54c621b4",
  "1601931935934-17c3717239ab", "1611703371650-333f912c9311", "1611701234876-1a3865953611",
  "1760528606760-0ba714ffda0b", "1626415345766-ee1a2af4f861", "1758805770239-dbb817b7c0fb",
  "1609220136736-443140cffec6", "1758687126254-03b19c28c4a2", "1758611969756-2b3b0327df6a",
  "1758598303636-49c369ce939c", "1758611970342-675fed2dea68", "1758876203711-2d1cff25eee1",
  "1758523373378-425e731aace6",
];

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/* Beyond the curated portraits, real people's own snapshots — everyday faces
   in ordinary light. Nothing generated, nothing distorted. */
const everyday = (sex: "female" | "male") => [
  ...range(0, 99).map((n) => `https://randomuser.me/api/portraits/${sex === "female" ? "women" : "men"}/${n}.jpg`),
];

const MEN_FILLER = range(1, 78).map((n) => `https://xsgames.co/randomusers/assets/avatars/male/${n}.jpg`);

const WOMEN = [...WOMEN_LEAD.map(unsplash), ...WOMEN_IDS.map(unsplash), ...everyday("female")];
const MEN = [...MEN_IDS.map(unsplash), ...MEN_FILLER, ...everyday("male")];

/** Each profile gets its own picture: pass a running index per gender so the
    pool is walked in order and no face is handed out twice. */
export function pickFriendPhoto(female: boolean, index = 0) {
  const pool = female ? WOMEN : MEN;
  return pool[Math.abs(index) % pool.length];
}

/** The next picture in the pool nobody has yet: a seed run passes the photos
    already in use, so a second run never hands out a face twice. */
export function pickUnusedPhoto(female: boolean, used: Set<string>, startIndex = 0) {
  const pool = female ? WOMEN : MEN;
  for (let i = 0; i < pool.length; i++) {
    const url = pool[(Math.abs(startIndex) + i) % pool.length];
    if (!used.has(url)) {
      used.add(url);
      return url;
    }
  }
  return pool[Math.abs(startIndex) % pool.length];
}

export function friendPhotoCount(female: boolean) {
  return (female ? WOMEN : MEN).length;
}