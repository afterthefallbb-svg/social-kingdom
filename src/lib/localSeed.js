import { base44 } from "@/api/base44Client";

export function getUserLocation() {
  return new Promise((resolve) => {
    if (!navigator?.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  });
}

/* Five gatherings within three miles, hosted by Social Kingdom, created for the
   area the person just confirmed — each one approves them straight away. */
export async function seedLocalEventsForUser(loc) {
  const position = loc || (await getUserLocation());
  if (!position) return { seeded: false, firstInArea: false };
  try {
    const res = await base44.functions.invoke("seedLocalEvents", {
      latitude: position.latitude,
      longitude: position.longitude,
      timezone_offset: -new Date().getTimezoneOffset(),
    });
    return res?.data || { seeded: false, firstInArea: false };
  } catch {
    return { seeded: false, firstInArea: false };
  }
}

/* Every real event already scheduled in their city comes onto the map too, so
   what they see is something they can actually turn up to. */
export async function loadCityEvents(loc) {
  if (!loc) return false;
  try {
    // Once per area per half day: tapping the compass again must not re-run it.
    const key = "sk:city_events_loaded";
    const last = JSON.parse(localStorage.getItem(key) || "null");
    const sameArea =
      last &&
      Math.abs(last.latitude - loc.latitude) < 0.35 &&
      Math.abs(last.longitude - loc.longitude) < 0.35 &&
      Date.now() - last.at < 12 * 60 * 60 * 1000;
    if (sameArea) return false;
    localStorage.setItem(
      key,
      JSON.stringify({ latitude: loc.latitude, longitude: loc.longitude, at: Date.now() })
    );

    const res = await base44.functions.invoke("ingestRealEvents", {
      place: { latitude: loc.latitude, longitude: loc.longitude },
      perCity: 20,
    });
    return !!res?.data?.ok;
  } catch {
    return false;
  }
}