import { FRIEND_PHOTOS, isFemaleName } from "@/lib/friendPhotos";

/* Real profile photos for a team roster: the same player always gets the same
   shot, so a roster reads like the community profiles elsewhere in the app. */
const hash = (value) => [...String(value || "")].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 99991, 7);

export function playerPhoto(name) {
  const pool = isFemaleName(name) ? FRIEND_PHOTOS.women : FRIEND_PHOTOS.men;
  return pool[hash(name) % pool.length];
}