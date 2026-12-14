import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, MapPin } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { getUserLocation } from "@/lib/localSeed";
import { saveMapView } from "@/lib/mapView";

const FB = "#2b4edb";
const DAY = 86400000;

/* Never in the first moments of a visit, and only once the welcome and the
   profile screens are out of the way — these are asks, not a gate. */
const ASK_DELAY = 30000;
const LOC_RETRY = 7 * DAY;
const NOTIFY_RETRY = 4 * DAY;
const LOC_ASKED = "sk:location_prompt_at";
const NOTIFY_ASKED = "sk:notify_prompt_at";

const askedWithin = (key, wait) => {
  const at = Number(localStorage.getItem(key) || 0);
  return at > 0 && Date.now() - at < wait;
};

async function locationState() {
  if (localStorage.getItem("sk:location_granted") === "1") return "granted";
  try {
    const status = await navigator.permissions?.query({ name: "geolocation" });
    return status?.state || "prompt";
  } catch {
    return "prompt";
  }
}

/* Two quiet asks, one at a time, well after someone has signed up and set up
   their profile: turn on location so their map fills with events in their own
   area, and turn on notifications so a message, like or friend request reaches
   them. A "not now" is respected for days, and a granted one never asks again. */
export default function PermissionPrompts() {
  const navigate = useNavigate();
  const [card, setCard] = useState(null);
  const [busy, setBusy] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    let active = true;

    const nextCard = async () => {
      if (await locationState() === "prompt" && !askedWithin(LOC_ASKED, LOC_RETRY)) return "location";
      if (
        typeof Notification !== "undefined" &&
        Notification.permission === "default" &&
        !askedWithin(NOTIFY_ASKED, NOTIFY_RETRY)
      ) return "notify";
      return null;
    };

    const ask = async () => {
      const which = await nextCard();
      if (!active || !which) return;
      // Shown counts as asked: a card someone scrolls past never comes back
      // the same day, only after the wait above.
      localStorage.setItem(which === "location" ? LOC_ASKED : NOTIFY_ASKED, String(Date.now()));
      setCard(which);
    };

    const start = () => {
      timer.current = setTimeout(ask, ASK_DELAY);
    };

    (async () => {
      const me = await base44.auth.me().catch(() => null);
      if (!active || !me) return;
      // Only someone who has finished signing up and setting up a profile.
      if (!me.avatar_url) return;
      if (sessionStorage.getItem("sk:permission_asked") === "1") return;
      sessionStorage.setItem("sk:permission_asked", "1");
      if (window.__skWelcomeOpen) window.addEventListener("sk:welcome_done", start, { once: true });
      else start();
    })();

    return () => {
      active = false;
      clearTimeout(timer.current);
      window.removeEventListener("sk:welcome_done", start);
    };
  }, []);

  async function enableLocation() {
    setBusy(true);
    const loc = await getUserLocation();
    setBusy(false);
    if (!loc) {
      setCard(null);
      return;
    }
    localStorage.setItem("sk:location_granted", "1");
    localStorage.setItem("sk:location_prompt", "done");
    // The map opens on their own area, with the events already there.
    saveMapView({ center: [loc.latitude, loc.longitude], zoom: 14, located: true });
    setCard(null);
    navigate("/map");
  }

  async function enableNotifications() {
    setBusy(true);
    try {
      const result = await Notification.requestPermission();
      if (result === "granted") localStorage.setItem("sk:notify_prompt", "done");
    } catch {
      /* the device refused the ask — it is offered again in a few days */
    }
    setBusy(false);
    setCard(null);
  }

  if (!card) return null;

  const isLocation = card === "location";

  return (
    <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+96px)] z-[2147482000] px-4">
      <div className="mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-4 shadow-xl">
        <div className="flex items-start gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
            style={{ background: FB }}
          >
            {isLocation ? <MapPin size={19} /> : <Bell size={19} />}
          </span>
          <div className="min-w-0">
            <p className="text-[15px] font-bold leading-tight text-gray-900">
              {isLocation ? "See events happening near you" : "Get notified when someone reaches out"}
            </p>
            <p className="mt-1 text-[13px] font-medium leading-snug text-gray-600">
              {isLocation
                ? "Turn on location and your map fills with real events, parties and get-togethers in your own area."
                : "Turn on notifications and you'll know right away when someone messages you, likes your photo or asks to be your friend."}
            </p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={isLocation ? enableLocation : enableNotifications}
            disabled={busy}
            className="flex-1 rounded-xl py-2.5 text-sm font-bold text-white shadow-md disabled:opacity-50"
            style={{ background: FB }}
          >
            {busy ? "One moment…" : isLocation ? "Enable location" : "Turn on notifications"}
          </button>
          <button
            type="button"
            onClick={() => setCard(null)}
            className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-bold text-gray-600"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
}