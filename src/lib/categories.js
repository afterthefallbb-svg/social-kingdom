/* Every event category, and the black-and-gold graphic that stands for it on the
   map pins, the category bars, the event cards and the event creator.
   Each graphic is a high-detail 3D render on a fully transparent background,
   cropped and reframed to a fixed share of its square, so every pin shows at the
   same small size on the map with no box or backdrop behind it. */
const art = (file) =>
  `https://base44.app/api/apps/6ac40db708d83e8619ab9efd/files/mp/public/6ac40db708d83e8619ab9efd/${file}_pin.png`;

export const CATEGORIES = [
  { id: "local_sale", label: "Local Sale", emoji: "🏷️", color: "#0ea5e9", art: art("62b0e83324f76ffd54bc371aeabcecde_local_sale") },
  // The map calls this category Music; the hub keeps its own longer title.
  { id: "artists", label: "Artists", mapLabel: "Music", emoji: "🎤", color: "#9333ea", art: art("ec459220a505cae9831be00a8b8694f4_artists") },
  { id: "sports", label: "Sports", emoji: "🏀", color: "#f97316", art: art("3ec542b063a0646bbc00f63a40048e8c_sports") },
  { id: "activities", label: "Activities", emoji: "🎨", color: "#06b6d4", art: art("ef3bfcdd9d5f850eb57397bccb27eb07_activities") },
  { id: "parties", label: "Parties", emoji: "🎉", color: "#d946ef", art: art("1e6f087532aaa486ae3002dabc0a21a9_parties") },
  { id: "birthday", label: "Birthday", emoji: "🎁", color: "#ec4899", art: art("6408a7eacda7d50e7297764f259bd4ba_birthday") },
  { id: "christmas", label: "Christmas", emoji: "🎄", color: "#16a34a", art: art("d14fd196c3b45448da48c13b168fcb09_christmas") },
  { id: "drinks", label: "Drinks", emoji: "🍸", color: "#8b5cf6", art: art("a8f633a41499d31bde55d55499ff714a_drinks") },
  { id: "barbecue", label: "Barbecue", emoji: "🍔🌭", color: "#ef4444", art: art("521f9bb15176d3599a7249ebdb85bac3_barbecue") },
  { id: "kids", label: "Kids", emoji: "🧒", color: "#22c55e", art: art("8aa3f2d8c404643b5aa20482ce4f5912_kids") },
  { id: "family", label: "Family", emoji: "👨‍👩‍👧", color: "#10b981", art: art("91a169f40afabe3f9e6e483f16915483_family") },
  { id: "professional", label: "Professional", emoji: "💼", color: "#3b82f6", art: art("83ab0641def5efa1914c758e9cd24b20_professional") },
  { id: "resource_fairs", label: "Resource Fairs", emoji: "🤝", color: "#14b8a6", art: art("f5fdd6c646afce5aab448b8e41bea818_resource_fairs") },
  { id: "religious", label: "Religious", emoji: "⛪", color: "#f59e0b", art: art("06dc216b87346a425d011c729a95d8d4_religious") },
  { id: "automotive", label: "Automotive", emoji: "🚗", color: "#64748b", art: art("29bfc34aa773e2e1ad6fa3de79e78548_automotive") },
  { id: "daycare", label: "Daycare", emoji: "👶", color: "#ec4899", art: art("3f97e045ea999649cfdcdb84702b6db8_daycare") }
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export function getCategory(id) {
  return CATEGORY_MAP[id] || CATEGORIES[0];
}