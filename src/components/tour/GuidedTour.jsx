import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { TOUR_STEPS, TOUR_KEY } from "@/components/tour/tourSteps";
import { base44 } from "@/api/base44Client";
import useGuest from "@/hooks/useGuest";
import { trackTourOutcome } from "@/lib/viewTracking";
import "@/components/tour/tour.css";

const PAD = 8;

/* A hands-off walk through the app: the spotlight finds each element by its
   data-tour marker, moves to the page it lives on, and the card explains it.
   Some steps drive the app itself — moving the map to the barbecue and opening
   it — so the person watches it happen instead of reading about it. */
export default function GuidedTour() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState(null);
  const scrolledFor = useRef(null);
  const { checking, guest, me } = useGuest();

  /* Seen is recorded on the person's own account as well as on the device: a
     phone's web view can wipe its storage between launches, and the walk must
     not start over because of that. */
  const markSeen = useCallback(() => {
    localStorage.setItem(TOUR_KEY, "1");
    base44.auth.updateMe({ tour_seen: true }).catch(() => {});
  }, []);

  // A visitor's walk ends on the sign-up screen; a member's on their own home.
  const steps = useMemo(
    () => TOUR_STEPS.filter((s) => (guest ? !s.memberOnly : !s.guestOnly)),
    [guest]
  );

  // The walk opens by itself once, for a brand-new account. A visitor meets the
  // sign-up screen first instead, and can replay the walk from the "?" tile.
  useEffect(() => {
    if (checking || !me) return undefined;
    if (localStorage.getItem(TOUR_KEY)) return undefined;
    // Nobody who already uses the app is walked through it again.
    if (me.tour_seen === true) return undefined;
    const ageDays = (Date.now() - Date.parse(me.created_date || 0)) / 86400000;
    if (!(ageDays >= 0 && ageDays < 1)) return undefined;

    // The announcement comes first: the walk never starts on top of it, only
    // after the person closes it by hand.
    let timer = null;
    let started = false;
    const start = () => {
      if (started || window.__skWelcomeOpen === true) return;
      started = true;
      markSeen();
      timer = setTimeout(() => {
        setIndex(0);
        setOpen(true);
      }, 600);
    };
    window.addEventListener("sk:welcome_done", start);
    // Once the announcement decides it is not showing, the walk may begin.
    const watch = setInterval(() => {
      if (!window.__skWelcomeKnown || window.__skWelcomeOpen === true) return;
      clearInterval(watch);
      start();
    }, 250);
    // No announcement on this screen at all: the walk can start on its own,
    // and the guard above still keeps it off an open one.
    const fallback = setTimeout(start, 20000);
    return () => {
      window.removeEventListener("sk:welcome_done", start);
      clearInterval(watch);
      clearTimeout(fallback);
      clearTimeout(timer);
    };
  }, [checking, me, markSeen]);

  // The walk can also be started from the "?" tile at any time.
  useEffect(() => {
    const start = () => {
      scrolledFor.current = null;
      setIndex(0);
      setOpen(true);
    };
    window.addEventListener("sk:start_tour", start);
    return () => window.removeEventListener("sk:start_tour", start);
  }, []);

  /* Steps that do something to the app rather than just describe it. */
  const runAction = useCallback((action) => {
    if (!action) return;
    // The pin is tapped for the person, so they watch a gathering open.
    if (action === "click-pin") {
      let tries = 0;
      const tap = () => {
        const pin = document.querySelector('[data-tour="pin"]');
        if (pin) {
          pin.click();
          return;
        }
        if (tries++ < 40) setTimeout(tap, 200);
      };
      setTimeout(tap, 900);
    }
    // The map picks the first gathering already on screen and rings its pin.
    if (action === "focus-event") window.dispatchEvent(new Event("sk:tour_focus_event"));
    if (action === "open-event") window.dispatchEvent(new Event("sk:tour_open_event"));
    if (action === "open-drawer") window.dispatchEvent(new Event("sk:open_event_drawer"));
    // Show that the shortcut row moves, then put it back where it started.
    if (action === "swipe-apps") {
      const row = document.querySelector('[data-tour="hub-apps"]');
      if (row) {
        row.scrollBy({ left: 150, behavior: "smooth" });
        setTimeout(() => row.scrollTo({ left: 0, behavior: "smooth" }), 1600);
      }
    }
    if (action === "go-home") navigate("/");
  }, [navigate]);

  const step = steps[index];

  useEffect(() => {
    if (!open || !step) return undefined;
    setRect(null);
    if (step.route && pathname !== step.route) {
      navigate(step.route);
      return undefined;
    }
    // A step can reveal or open the thing it talks about, so it is seen, not named.
    // It waits a beat so the page it lands on has mounted its listeners.
    let showTimer = null;
    if (step.onShow) showTimer = setTimeout(() => runAction(step.onShow), 220);
    if (!step.target) return () => clearTimeout(showTimer);

    let alive = true;
    let retry = null;
    let target = null;
    const selectors = Array.isArray(step.target) ? step.target : [step.target];
    const observer = new ResizeObserver(() => measure());

    const findEl = () => {
      for (const sel of selectors) {
        const el = document.querySelector(sel);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.width && r.height) return el;
      }
      return null;
    };

    function measure() {
      if (!alive) return false;
      const el = findEl();
      if (!el) return false;
      if (target !== el) {
        observer.disconnect();
        target = el;
        observer.observe(el);
      }
      const r = el.getBoundingClientRect();
      setRect((prev) =>
        prev &&
        Math.abs(prev.top - r.top) < 0.5 &&
        Math.abs(prev.left - r.left) < 0.5 &&
        Math.abs(prev.width - r.width) < 0.5 &&
        Math.abs(prev.height - r.height) < 0.5
          ? prev
          : { top: r.top, left: r.left, width: r.width, height: r.height }
      );
      return true;
    }

    // Long pages: bring the thing being explained into view before pointing at it.
    const find = () => {
      if (!alive) return;
      const el = findEl();
      if (el) {
        const r = el.getBoundingClientRect();
        const offscreen = r.top < 10 || r.bottom > window.innerHeight - 10;
        if (offscreen && scrolledFor.current !== step.id) {
          scrolledFor.current = step.id;
          el.scrollIntoView({ block: "center", behavior: "smooth" });
          retry = setTimeout(find, 420);
          return;
        }
        measure();
        return;
      }
      retry = setTimeout(find, 140);
    };

    // Measure the real page after its entrance transition, not the loading shell.
    retry = setTimeout(find, 300);

    const remeasure = () => measure();
    // A map pin glides to its spot as the map flies, so the ring follows it.
    const follow = setInterval(measure, 260);
    window.addEventListener("resize", remeasure);
    window.addEventListener("scroll", remeasure, true);
    return () => {
      alive = false;
      clearTimeout(retry);
      clearTimeout(showTimer);
      clearInterval(follow);
      observer.disconnect();
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("scroll", remeasure, true);
    };
  }, [open, index, pathname, step, navigate, runAction]);

  const finish = useCallback((outcome = "watched") => {
    markSeen();
    setOpen(false);
    trackTourOutcome(outcome);
  }, [markSeen]);

  const next = () => {
    if (index >= steps.length - 1) {
      finish();
      return;
    }
    setIndex((i) => i + 1);
  };

  const primary = () => {
    if (step?.action === "signup") {
      finish();
      navigate("/register");
      return;
    }
    if (step?.onNext) runAction(step.onNext);
    next();
  };

  if (!open || !step || typeof document === "undefined") return null;

  // The hand always sits on the side of the element closer to the middle of the
  // screen, so it never lands off the edge.
  const pointerBelow = rect ? rect.top + rect.height / 2 < window.innerHeight * 0.55 : true;

  return createPortal(
    <div className="sk-tour">
      <div className={`sk-tour-veil${rect ? " is-cutout" : ""}`} />
      {rect && (
        <div
          className="sk-tour-spot"
          style={{
            top: rect.top - PAD,
            left: rect.left - PAD,
            width: rect.width + PAD * 2,
            height: rect.height + PAD * 2,
          }}
          aria-hidden="true"
        />
      )}
      {rect && (
        <span
          className="sk-tour-hand"
          style={
            pointerBelow
              ? { top: rect.top + rect.height + 2, left: rect.left + rect.width / 2 - 15 }
              : { top: rect.top - 32, left: rect.left + rect.width / 2 - 15 }
          }
          aria-hidden="true"
        >
          {pointerBelow ? "👇" : "👆"}
        </span>
      )}

      <div className="sk-tour-card" role="dialog" aria-modal="true" aria-labelledby="sk-tour-title" aria-describedby="sk-tour-description">
        <p className="sk-tour-step">Step {index + 1} of {steps.length}</p>
        <h2 id="sk-tour-title">{step.title}</h2>
        <p id="sk-tour-description" className="sk-tour-body">{step.body}</p>
        <div className="sk-tour-actions">
          <button type="button" className="sk-tour-next" onClick={primary}>
            {step.cta || "Next"}
            <ChevronRight size={16} />
          </button>
          <button type="button" className="sk-tour-skip" onClick={() => finish("skipped")}>
            Skip tour
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}