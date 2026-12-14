import { base44 } from "@/api/base44Client";
import { listUsers } from "@/lib/users";
import { rotationSlot } from "@/lib/dailyRotation";

/* How many people the hub row shows; the category page lists them all. */
export const RECOMMENDED_ROW_SIZE = 10;

const hash = (value) =>
  [...String(value)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100003, 7);

/* Everyone keeps their own photo, but a different handful leads the section
   every six hours: the order reshuffles four times a day, so the row is never
   the same faces all day long. */
export function rankForNow(people = [], meId = "", slot = rotationSlot()) {
  return people
    .filter((p) => p?.id && p.id !== meId && p.avatar_url)
    .sort((a, b) => hash(`${a.id}:${slot}`) - hash(`${b.id}:${slot}`));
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
  return rankForNow(
    [...locals, ...(list || [])].filter((p) => !hidden.has(p.id)),
    me?.id
  );
}