import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import EventCard from "@/components/map/EventCard";
import { spreadCovers } from "@/lib/coverPhotos";

/* The floating left tray of gatherings, closest first. It is already rolled out
   when the map first opens, so the nearest gatherings are the first thing seen;
   the royal pill and the VIEW handle roll it away and back at any time. */
export default function EventPanel({ events = [], count = 0, onSelect, searching = false }) {
  const [open, setOpen] = useState(true);
  const toggle = () => setOpen((value) => !value);

  // The guided tour rolls the cards out for this step so the drawer is seen.
  useEffect(() => {
    const reveal = () => setOpen(true);
    window.addEventListener("sk:open_event_drawer", reveal);
    return () => window.removeEventListener("sk:open_event_drawer", reveal);
  }, []);

  // Typing rolls the tray out with the matches; clearing the search tucks it
  // away. The first render is left alone so the tray stays open on arrival.
  const firstSearch = useRef(true);
  useEffect(() => {
    if (firstSearch.current) {
      firstSearch.current = false;
      return;
    }
    setOpen(searching);
  }, [searching]);

  // Moving the map rolls the tray away so more of the map shows, and it stays
  // tucked until the handle is tapped again.
  useEffect(() => {
    const tuck = () => setOpen(false);
    window.addEventListener("sk:map_moved", tuck);
    return () => window.removeEventListener("sk:map_moved", tuck);
  }, []);

  // No two cards in the tray show the same photo.
  const cards = useMemo(() => spreadCovers(events.map((ev) => ({ ...ev, image: ev.image_url }))), [events]);

  const label = open ? "Hide current events" : "Show current events";

  return (
    <section className={`sk-map-panel${open ? " is-open" : ""}`} data-tour="event-list">
      <button
        type="button"
        className="sk-map-tray-toggle"
        onClick={toggle}
        aria-expanded={open}
        aria-label={label}
      >
        <span className="sk-map-tray-title">{searching ? "Matching Events" : "Current Events"}</span>
        <span className="sk-map-panel-count">{count}</span>
      </button>
      <div className="sk-map-tray">
        <div className="sk-map-tray-inner">
          <div className="sk-map-cards no-scrollbar">
            {events.length === 0 ? (
              <p className="sk-ev-empty">
                {searching
                  ? "No gatherings match that spelling yet — keep typing."
                  : "No gatherings match this view yet."}
              </p>
            ) : (
              cards.map((ev) => <EventCard key={ev.id} event={ev} onSelect={onSelect} />)
            )}
          </div>
        </div>
      </div>
      <button
        type="button"
        className={`sk-map-tray-handle${open ? " is-open" : ""}`}
        onClick={toggle}
        aria-expanded={open}
        aria-label={label}
        data-tour="event-drawer"
      >
        <span className="sk-map-tray-view">View Events</span>
        <span className="sk-map-tray-chevrons" aria-hidden="true">
          <ChevronDown />
          <ChevronDown />
        </span>
      </button>
    </section>
  );
}