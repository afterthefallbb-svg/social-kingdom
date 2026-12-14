import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { DollarSign } from "lucide-react";
import { seedLocalEventsForUser } from "@/lib/localSeed";
import PreferencePicker from "@/components/onboarding/PreferencePicker";
import SpotlightPicker from "@/components/onboarding/SpotlightPicker";
import ProfileSetup from "@/components/onboarding/ProfileSetup";
import { readFavoriteEvents, readFavoriteSpotlight } from "@/lib/preferences";

const FB = "#2b4edb";

/* The first thing anyone sees: a big, bold hello that says the community is
   already here. Shown once per person (or per browser for a visitor). */
export default function WelcomePopup() {
  const [me, setMe] = useState(null);
  const [show, setShow] = useState(false);
  const [picking, setPicking] = useState(false);
  const [pickingSpotlight, setPickingSpotlight] = useState(false);
  const [setup, setSetup] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [needsTailoring, setNeedsTailoring] = useState(false);
  const [needsSpotlight, setNeedsSpotlight] = useState(false);
  const [firstInArea, setFirstInArea] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const u = await base44.auth.me().catch(() => null);
      if (!active) return;
      setMe(u);

      const seenKey = u ? `welcome_seen_${u.id}` : "sk_welcome_seen";
      // Once per person, and the very same announcement for everybody. A
      // brand-new account that already read it as a visitor does not meet it a
      // second time; it goes straight on to tailoring.
      const visitorSaw = localStorage.getItem("sk_welcome_seen") === "1";
      const open = !localStorage.getItem(seenKey) && !(u && visitorSaw);
      window.__skWelcomeOpen = open;
      window.__skWelcomeKnown = true;
      setShow(open);
      if (!open) window.dispatchEvent(new Event("sk:welcome_done"));

      // Tailoring is a once-per-profile question: right after sign-up, or one
      // time when an existing account signs in without ever answering it. Once
      // it is answered — here or on another device — it never asks again.
      let needs = false;
      if (u) {
        const answered =
          !!u.tailored ||
          localStorage.getItem(`tailored_${u.id}`) === "1" ||
          readFavoriteEvents().length > 0;
        if (answered && !u.tailored) {
          // Keep the profile in step with a device that already answered.
          base44.auth.updateMe({ tailored: true }).catch(() => {});
          localStorage.setItem(`tailored_${u.id}`, "1");
        }
        needs = !answered;
      }
      setNeedsTailoring(needs);
      // Spotlight arrived after the first questions, so anyone who has never
      // chosen its categories is asked once — on the next visit for an existing
      // account, right after sign-up for a new one.
      const spotlightChosen = !!u && (!!u.spotlight_picked || readFavoriteSpotlight().length > 0);
      setNeedsSpotlight(!!u && !spotlightChosen);
      // Right after signing up, the profile comes first: photo, name, age.
      // It asks once for a new account, and once more on a later visit while
      // the profile still has no photo of its own; the moment a photo is on the
      // profile it never asks again. The marker below keeps it to one ask per
      // app open, so it can never loop on the same visit.
      const setupPending =
        !!u &&
        !u.avatar_url &&
        sessionStorage.getItem(`setup_shown_${u.id}`) !== "1";
      if (setupPending) sessionStorage.setItem(`setup_shown_${u.id}`, "1");
      setNeedsSetup(setupPending);
      if (setupPending && !open) setSetup(true);
      else if (needs && !open) setPicking(true);
      else if (u && !spotlightChosen && !open) setPickingSpotlight(true);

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
    // The sign-up sheet reads this to know the announcement is out of the way.
    localStorage.setItem("sk:welcome_done_once", "1");
    window.__skWelcomeOpen = false;
    setShow(false);
    window.dispatchEvent(new Event("sk:welcome_done"));
    // A member is tailored right after the announcement, but only the one time
    // their profile has never answered. A visitor sees the map and its event
    // cards first, then the sign-up screen.
    if (me && needsSetup) setSetup(true);
    else if (me && needsTailoring) setPicking(true);
    else if (me && needsSpotlight) setPickingSpotlight(true);
  }

  /* The one answer per profile: it is recorded on the account, so signing in
     again — here or on another phone — never asks a second time. */
  function finishPicking() {
    if (me) {
      localStorage.setItem(`tailored_${me.id}`, "1");
      base44.auth.updateMe({ tailored: true, spotlight_picked: true }).catch(() => {});
    }
    setNeedsTailoring(false);
    setNeedsSpotlight(false);
    setPicking(false);
  }

  /* The Spotlight picks are saved on the account too, so the order is the same
     on every phone this person signs in on. */
  function finishSpotlight() {
    if (me) base44.auth.updateMe({ spotlight_picked: true }).catch(() => {});
    setNeedsSpotlight(false);
    setPickingSpotlight(false);
  }

  /* The profile is saved on the account; the categories follow straight after. */
  function finishSetup() {
    setNeedsSetup(false);
    setSetup(false);
    if (needsTailoring) setPicking(true);
    else if (needsSpotlight) setPickingSpotlight(true);
  }

  if (setup) return <ProfileSetup me={me} onDone={finishSetup} />;

  if (picking) return <PreferencePicker onDone={finishPicking} />;

  if (pickingSpotlight) return <SpotlightPicker onDone={finishSpotlight} />;

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[2147483200] bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full flex flex-col overflow-hidden" style={{ maxHeight: "88vh" }}>
        <div className="px-6 pt-7 pb-3 text-center">
          <h2 className="text-3xl font-black uppercase tracking-tight leading-tight text-gray-900">
            Welcome to<br />Social Kingdom
          </h2>
          <p className="mt-3 text-lg font-bold leading-snug" style={{ color: FB }}>
            Social Kingdom is a trusted social media, live party and event app that is growing
            quickly. Please help us grow the community and tell your friends to download our app!
          </p>
        </div>

        <div className="px-5 pb-4 overflow-y-auto space-y-3">
          {/* The money maker sits right under the community headline, big and
              plain, so it is the first thing read after the hello. */}
          <div className="rounded-2xl p-4 text-white shadow-lg" style={{ background: FB }}>
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
                <DollarSign size={20} strokeWidth={2.6} />
              </span>
              <p className="text-xl font-black leading-tight">Earn money hosting parties</p>
            </div>
            <p className="mt-2 text-[15px] font-semibold leading-relaxed text-white/95">
              Set a cover charge on any party you create and guests pay it when they ask to attend.
              Invite 10 friends with your referral link and hosting is free. Either way you keep
              75% of every ticket, and every paid guest gets a QR code for the door.
            </p>
          </div>

          <div className="px-1 text-sm text-gray-700 leading-relaxed space-y-3">
            <p className="text-[15px] font-bold leading-snug text-gray-900">
              Once you approve your location permission, Social Kingdom automatically searches for
              events in your area and uploads them straight to your map for you to browse through, see
              the details, and get directions.
            </p>
            {firstInArea && (
              <p>
                We have generated five Public Events, Activities, Get-togethers, and Parties in your
                area to help you see how this app works. These events are real, so be sure to invite
                your friends and family to come download the app and create profiles so that they can
                start attending events and parties along with you and the rest of us, or host your own!
              </p>
            )}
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