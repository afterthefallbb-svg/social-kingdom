/* Real, varied profile photos for the app's community profiles: people at home
   with their dog, parents with their kids, someone leaning on their car, mirror
   selfies and a few black-and-white shots — never studio headshots on a blank
   backdrop. Every id below is a live Unsplash photo. */

const shot = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&crop=faces&w=600&h=600&q=80`;

const WOMEN = [
  "1596645116033-bbcf5a34dccb",
  "1741872458628-dceb70952c7c",
  "1753685724244-8080b761bcde",
  "1753685725058-1230c9a6586b",
  "1786920415697-764ac422c7ba",
  "1741872329231-c31765f16ee6",
  "1753685724325-3835f53ed84a",
  "1753685727034-2a653ffedb94",
  "1601758003122-53c40e686a19",
  "1753685727529-4f77f7bede29",
  "1753685725777-0d1bf5796b3a",
  "1606788075819-9574a6edfab3",
  "1577897113292-3b95936e5206",
  "1758598737529-3b326b4c8a55",
  "1758598738327-82de3cb31c56",
  "1476703993599-0035a21b17a9",
  "1543342384-1f1350e27861",
  "1758598737810-7489fde716af",
  "1758598737516-ffd38ba74838",
  "1581952976147-5a2d15560349",
  "1588979355313-6711a095465f",
  "1612709060421-596380268eaf",
  "1524841268495-3921a3fb80c3",
  "1534708112740-cb40ecb0663e",
  "1584672202732-1308a6e909cf",
  "1678733519667-3f117361e0fc",
  "1748841354578-bc895112c5bd",
  "1477071285213-9ba413bf77b2",
  "1670577835546-9e5607da332d",
  "1605170444329-61aa23227b07",
  "1787172806949-a1f676482e15",
  "1652180126561-330d88fd83ea",
  "1545580140-ab89a0426d37",
  "1772471586699-a770c551f442",
  "1758525865217-88f23a005e99",
  "1758526213969-61068ad19a8c",
  "1758525864515-aaa9d028800b",
  "1758526213831-748bb045c99b",
  "1758525864386-9acd2c422e23",
  "1758525864653-ba22d11272fe",
  "1506863530036-1efeddceb993",
  "1620122303020-87ec826cf70d",
  "1540172777610-b15b605dd68d",
  "1495462911434-be47104d70fa",
  "1641901960200-1e878f0cbf63",
  "1541519481457-763224276691",
  "1518611540400-6b85a0704342",
];

const MEN = [
  "1611700885802-4ea038105709",
  "1531128876895-5a2ea2f3be17",
  "1611703372447-18bb54c621b4",
  "1601931935934-17c3717239ab",
  "1611703371650-333f912c9311",
  "1611701234876-1a3865953611",
  "1760528606760-0ba714ffda0b",
  "1626415345766-ee1a2af4f861",
  "1758805770239-dbb817b7c0fb",
  "1609220136736-443140cffec6",
  "1758687126254-03b19c28c4a2",
  "1758611969756-2b3b0327df6a",
  "1758598303636-49c369ce939c",
  "1758611970342-675fed2dea68",
  "1758876203711-2d1cff25eee1",
  "1758523673378-425e731aace6",
];

export const FRIEND_PHOTOS = { women: WOMEN.map(shot), men: MEN.map(shot) };

const FEMALE_NAMES = new Set([
  "Ava", "Bianca", "Camila", "Danielle", "Elena", "Faith", "Gabriela", "Hannah",
  "Isabel", "Jasmine", "Kayla", "Layla", "Maya", "Nadia", "Olivia", "Priya",
  "Quinn", "Rosa", "Sofia", "Tessa", "Uma", "Valeria", "Whitney", "Ximena",
  "Yara", "Zoe", "Adriana", "Brianna", "Chloe", "Delia", "Erica", "Felicity",
  "Gina", "Hollis", "Imani", "Jade", "Keisha", "Leah", "Monica", "Naomi",
]);

const MALE_NAMES = new Set([
  "James", "Marcus", "Diego", "Ethan", "Andre", "Caleb", "Noah", "Luis", "Tyler",
  "Omar", "Nathan", "Julian", "Ryan", "Malik", "Xavier", "Cole", "Elias", "Mateo",
  "Aaron", "Trevon", "Wes", "Curtis", "Devon", "Grant", "Isaiah", "Jonah",
  "Kendrick", "Logan", "Micah", "Nico", "Owen", "Preston", "Quentin", "Rafael",
  "Silas", "Terrence", "Victor", "Wyatt", "Zane", "Brody",
]);

/** True when the first name is one of the app's own female profile names. */
export function isFemaleName(name = "") {
  return FEMALE_NAMES.has(String(name).trim().split(" ")[0]);
}

/** True when the first name is one of the app's own male profile names. */
export function isMaleName(name = "") {
  return MALE_NAMES.has(String(name).trim().split(" ")[0]);
}