import { base44 } from "@/api/base44Client";
import { rankPeople } from "@/lib/personSearch";

/*
 * The User entity can only be listed by admins, so the public directory comes
 * from the listPeople function: every member's public profile, safe fields
 * only. Admin callers fall back to a direct list if the function is unavailable.
 */

const TTL = 15000;
let cache = null;
let cachedAt = 0;

export async function listUsers(force = false) {
  if (!force && cache && Date.now() - cachedAt < TTL) return cache;
  let users = [];
  try {
    const res = await base44.functions.invoke("listPeople", {});
    const people = res?.data?.people;
    if (Array.isArray(people)) users = people;
  } catch {
    users = [];
  }
  if (!users.length) {
    const direct = await base44.entities.User.list().catch(() => []);
    users = Array.isArray(direct) ? direct : [];
  }
  cache = users;
  cachedAt = Date.now();
  return cache;
}

export async function usersByIds(ids) {
  const wanted = [...new Set((ids || []).filter(Boolean))];
  if (!wanted.length) return {};
  const all = await listUsers();
  const byId = {};
  all.forEach((u) => {
    if (wanted.includes(u.id)) byId[u.id] = u;
  });
  const missing = wanted.filter((id) => !byId[id]);
  if (missing.length) {
    const found = await Promise.all(missing.map((id) => base44.entities.User.get(id).catch(() => null)));
    found.forEach((u) => {
      if (u?.id) byId[u.id] = u;
    });
  }
  return byId;
}

export async function getUser(id) {
  if (!id) return null;
  const all = await listUsers();
  const hit = all.find((u) => u.id === id);
  if (hit) return hit;
  const member = await base44.entities.User.get(id).catch(() => null);
  if (member) return member;
  // Community profiles post videos too, so their page opens from the same
  // shape as a member's: photo, name, bio and everything they have shared.
  const persona = await base44.entities.Persona.get(id).catch(() => null);
  if (!persona) return null;
  return {
    id: persona.id,
    full_name: persona.name,
    avatar_url: persona.avatar_url,
    bio: persona.bio,
    job: persona.job,
    location: [persona.city, persona.state].filter(Boolean).join(", "),
    is_persona: true,
  };
}

/* Typo-tolerant people search: a near miss still finds the person, and when
   two names match equally well the closer one comes first. */
export async function searchUsers(term, { limit = 30, excludeIds = [], filter = null, origin = null } = {}) {
  const q = (term || "").trim();
  const exclude = new Set((excludeIds || []).filter(Boolean));
  const users = await listUsers();
  const pool = users
    .filter((u) => u.id && !exclude.has(u.id))
    .filter((u) => u.public_profile !== false)
    .filter((u) => (filter ? filter(u) : true));
  if (!q) return pool.slice(0, limit);
  return rankPeople(pool, q, origin).slice(0, limit);
}