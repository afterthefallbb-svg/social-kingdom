/* Every event category, and the black-and-gold graphic that stands for it on the
   map pins, the category bars, the event cards and the event creator.
   Each graphic is a high-detail 3D render on a fully transparent background, so
   the object floats on its own shadow with no box or backdrop behind it. */
const art = (file) =>
  `https://base44.app/api/apps/6ac40db708d83e8619ab9efd/files/mp/public/6ac40db708d83e8619ab9efd/${file}_3d_512.png`;

export const CATEGORIES = [
  { id: "local_sale", label: "Local Sale", emoji: "🏷️", color: "#0ea5e9", art: art("119b5250c8007dd98414e44052eab211_local_sale") },
  { id: "artists", label: "Artists", emoji: "🎤", color: "#9333ea", art: art("a37bc34fcf1bf885205f1857af1fa5ec_artists") },
  { id: "sports", label: "Sports", emoji: "🏀", color: "#f97316", art: art("f583b70af20ed9409d720be8ac5679fb_sports") },
  { id: "activities", label: "Activities", emoji: "🎨", color: "#06b6d4", art: art("068831f6c2f55c9958951f629c956e89_activities") },
  { id: "parties", label: "Parties", emoji: "🎉", color: "#d946ef", art: art("05eb429eb5973441119a553985e5a738_parties") },
  { id: "birthday", label: "Birthday", emoji: "🎁", color: "#ec4899", art: art("2ffff4067bf879a1dd528f26525e7cde_birthday") },
  { id: "christmas", label: "Christmas", emoji: "🎄", color: "#16a34a", art: art("8081befd6a78ef359bb8b59e9d2a3f54_christmas") },
  { id: "drinks", label: "Drinks", emoji: "🍸", color: "#8b5cf6", art: art("7590804e559e740fefdd7bbf723c066f_drinks") },
  { id: "barbecue", label: "Barbecue", emoji: "🍔🌭", color: "#ef4444", art: art("bf82d1f5f1e917fbdd4463fa9551e8d6_barbecue") },
  { id: "kids", label: "Kids", emoji: "🧒", color: "#22c55e", art: art("6decc84506e6a1ecc733f92bc06dce8c_kids") },
  { id: "family", label: "Family", emoji: "👨‍👩‍👧", color: "#10b981", art: art("53e426a4a6f98ad621f4bfaac4a8e55c_family") },
  { id: "professional", label: "Professional", emoji: "💼", color: "#3b82f6", art: art("410db829c931c02eb66700903a2ec148_professional") },
  { id: "resource_fairs", label: "Resource Fairs", emoji: "🤝", color: "#14b8a6", art: art("32bb8ac3f7b8e907cd281999e0685a52_resource_fairs") },
  { id: "religious", label: "Religious", emoji: "⛪", color: "#f59e0b", art: art("91493e15b70dd5b61ad0d0fbe72a6ecd_religious") },
  { id: "automotive", label: "Automotive", emoji: "🚗", color: "#64748b", art: art("3de63345d033e717aedf1a0d410866ce_automotive") },
  { id: "daycare", label: "Daycare", emoji: "👶", color: "#ec4899", art: art("c65884729785538a551740745d620d72_daycare") }
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export function getCategory(id) {
  return CATEGORY_MAP[id] || CATEGORIES[0];
}