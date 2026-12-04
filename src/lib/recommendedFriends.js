import { base44 } from "@/api/base44Client";
import { listUsers } from "@/lib/users";

/* How many people the hub row shows; the category page lists them all. */
export const RECOMMENDED_ROW_SIZE = 10;

const hash = (value) =>
  [...String(value)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100003, 7);

/* The day stamp is local, so the rotation turns over at the viewer's midnight. */
const today = () => new Date().toLocaleDateString("en-CA");

/* Everyone keeps their own photo, but a different handful leads the section
   each day: the order reshuffles once every 24 hours. */
export function rankForToday(people = [], meId = "") {
  const day = today();
  return people
    .filter((p) => p?.id && p.id !== meId && p.avatar_url)
    .sort((a, b) => hash(`${a.id}:${day}`) - hash(`${b.id}:${day}`));
}

/* Recommended friends: community profiles and real members who have put a photo
   on their profile, minus anyone this viewer already added or removed. */
export async function loadRecommendedFriends(me) {
  const [list, personaRes, pickRes] = await Promise.all([
    listUsers().catch(() => []),
    base44.entities.Persona.list({ limit: 500 }).catch(() => []),
    me?.id
      ? base44.entities.FriendPick.filter({ viewer_id: me.id }, { limit: 500 }).catch(() => [])
      : Promise.resolve([]),
  ]);
  const personas = Array.isArray(personaRes) ? personaRes : personaRes.items || [];
  const picks = Array.isArray(pickRes) ? pickRes : pickRes.items || [];
  const hidden = new Set(picks.map((p) => p.target_id));
  const locals = personas.map((p) => ({
    id: p.id,
    full_name: p.name,
    avatar_url: p.avatar_url,
    location: [p.city, p.state].filter(Boolean).join(", "),
    is_persona: true,
  }));
  return rankForToday(
    [...locals, ...(list || [])].filter((p) => !hidden.has(p.id)),
    me?.id
  );
}