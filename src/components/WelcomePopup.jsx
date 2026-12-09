import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { seedLocalEventsForUser } from "@/lib/localSeed";

const FB = "#2b4edb";

/* The first thing anyone sees: a big, bold hello that says the community is
   already here. Shown once per person (or per browser for a visitor). */
export default function WelcomePopup() {
  const [me, setMe] = useState(null);
  const [show, setShow] = useState(false);
  const [firstInArea, setFirstInArea] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const u = await base44.auth.me().catch(() => null);
      if (!active) return;
      setMe(u);

      const seenKey = u ? `welcome_seen_${u.id}` : "sk_welcome_seen";
      // Shown once per person, and never again on a device that has already
      // closed it — so signing up straight after does not bring it back.
      if (!localStorage.getItem(seenKey) && !localStorage.getItem("sk:welcome_done_once")) setShow(true);
      // Either way the walk knows the announcement is out of the way.
      else window.dispatchEvent(new Event("sk:welcome_done"));

      if (!u) return;

      // Seed local placeholder events once per browser session.
      const seedKey = `seed_run_${u.id}`;
      if (!sessionStorage.getItem(seedKey)) {
        sessionStorage.setItem(seedKey, "1");
        const res = await seedLocalEventsForUser();
        if (active && res?.firstInArea) {
          setFirstInArea(true);
          window.dispatchEvent(new CustomEvent("sk:area_seeded", { detail: { firstInArea: true } }));
        }
      }
    })();
    return () => { active = false; };
  }, []);

  function dismiss() {
    localStorage.setItem(me ? `welcome_seen_${me.id}` : "sk_welcome_seen", "1");
    localStorage.setItem("sk:welcome_done_once", "1");
    setShow(false);
    window.dispatchEvent(new Event("sk:welcome_done"));
  }

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[700] bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full flex flex-col overflow-hidden" style={{ maxHeight: "86vh" }}>
        <div className="px-6 pt-7 pb-3 text-center">
          <h2 className="text-3xl font-black uppercase tracking-tight leading-tight text-gray-900">
            Welcome to<br />Social Kingdom
          </h2>
          <p className="mt-3 text-lg font-bold leading-snug" style={{ color: FB }}>
            A social media app with a community of 10 million people
          </p>
          <p className="mt-3 text-[15px] font-bold leading-snug text-gray-900">
            Once you approve your location permission, Social Kingdom automatically searches for
            events in your area and uploads them straight to your map for you to browse through, see
            the details, and get directions.
          </p>
        </div>
        <div className="px-6 pb-4 overflow-y-auto text-sm text-gray-700 leading-relaxed space-y-3">
          {firstInArea && (
            <p>
              We have generated five Public Events, Activities, Get-togethers, and Parties in your
              area to help you see how this app works. These events are real, so be sure to invite
              your friends and family to come download the app and create profiles so that they can
              start attending events and parties along with you and the rest of us, or host your own!
            </p>
          )}
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
            <p className="text-[15px] font-bold" style={{ color: FB }}>Earn money hosting parties</p>
            <p className="mt-1 text-sm text-gray-800">
              Set a cover charge on any party you create and guests pay it when they request to attend.
              Invite 10 friends to join Social Kingdom with your referral link and hosting is free. Either
              way you keep 75% of every ticket, and every paid guest gets a QR code for the door.
            </p>
          </div>
          <p>
            The main feature for Social Kingdom is the ability to meet people physically by attending
            or creating any type of party, event, activity, or get-together with the maps feature.
          </p>
          <p>
            Our design is tailored for you to have whatever you need at your disposal on ONE social
            media app. Every profile is connected to a real person, so on Social Kingdom someone can
            build real meaning, quality of life, real friendships, and real relationships!
          </p>
        </div>
        <div className="px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2">
          <button
            onClick={dismiss}
            className="w-full rounded-xl py-3.5 text-base font-bold text-white shadow-md"
            style={{ background: FB }}
          >
            Let's Go
          </button>
        </div>
      </div>
    </div>
  );
}