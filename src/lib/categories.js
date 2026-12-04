/* Every event category, and the black-and-gold graphic that stands for it on the
   map pins, the category bars, the event cards and the event creator. */
const art = (file) =>
  `https://media.base44.com/images/public/6ac40db708d83e8619ab9efd/${file}_generated_image.png`;

export const CATEGORIES = [
  { id: "local_sale", label: "Local Sale", emoji: "🏷️", color: "#0ea5e9", art: art("75d2491f597df4600d47baeb4a5120cf") },
  { id: "artists", label: "Artists", emoji: "🎤", color: "#9333ea", art: art("7707303d8eb62a7fd99eb6cb9d85a735") },
  { id: "sports", label: "Sports", emoji: "🏀", color: "#f97316", art: art("8e05d94ebf48b07446a60a51518fc6b8") },
  { id: "activities", label: "Activities", emoji: "🎨", color: "#06b6d4", art: art("60ba6c489bb08fc76f9304570b415dc0") },
  { id: "parties", label: "Parties", emoji: "🎉", color: "#d946ef", art: art("3dae907dea4b31f32dbf037ccd4e5085") },
  { id: "birthday", label: "Birthday", emoji: "🎁", color: "#ec4899", art: art("8821e21ebd580474e815033ba0230170") },
  { id: "christmas", label: "Christmas", emoji: "🎄", color: "#16a34a", art: art("f39875d3559889a317c99f3410f8afd1") },
  { id: "drinks", label: "Drinks", emoji: "🍸", color: "#8b5cf6", art: art("ba25bb8c1b3fb9eaf21ee6cefe987d62") },
  { id: "barbecue", label: "Barbecue", emoji: "🍔🌭", color: "#ef4444", art: art("e9d22829f883137921052229395629ee") },
  { id: "kids", label: "Kids", emoji: "🧒", color: "#22c55e", art: art("7e24fc7d94fba6fd4feb5ef74367fb57") },
  { id: "family", label: "Family", emoji: "👨‍👩‍👧", color: "#10b981", art: art("9cf1eafbfbe784e5fae7d6fe0ac2369d") },
  { id: "professional", label: "Professional", emoji: "💼", color: "#3b82f6", art: art("bfd9dbaa71ad5a17a404c92438b78efd") },
  { id: "resource_fairs", label: "Resource Fairs", emoji: "🤝", color: "#14b8a6", art: art("63721a0c4c5672d4f504bdf39d5d853b") },
  { id: "religious", label: "Religious", emoji: "⛪", color: "#f59e0b", art: art("0a3ae297d43172f414c0b43c27a10452") },
  { id: "automotive", label: "Automotive", emoji: "🚗", color: "#64748b", art: art("987b8a5779c27c480fce44c662b06adb") },
  { id: "daycare", label: "Daycare", emoji: "👶", color: "#ec4899", art: art("175605478cebbe28b630cd6e37fdbd3b") }
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

export function getCategory(id) {
  return CATEGORY_MAP[id] || CATEGORIES[0];
}