import React, { useState } from "react";
import { ChevronRight } from "lucide-react";
import EventCard from "@/components/map/EventCard";

/* The floating left tray of gatherings, closest first. It opens closed: the
   royal handle is always there, and tapping its arrow rolls the cards out or
   away without losing the scroll inside them. */
export default function EventPanel({ events = [], count = 0, onSelect }) {
  const [open, setOpen] = useState(false);

  return (
    <section className={`sk-map-panel${open ? " is-open" : ""}`} data-tour="event-list">
      <button
        type="button"
        className="sk-map-tray-toggle"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? "Hide current events" : "Show current events"}
      >
        <span className="sk-map-tray-title">Current Events</span>
        <span className="sk-map-panel-count">{count}</span>
        <ChevronRight className="sk-map-tray-arrow" aria-hidden="true" />
      </button>
      <div className="sk-map-tray">
        <div className="sk-map-tray-inner">
          <div className="sk-map-cards no-scrollbar">
            {events.length === 0 ? (
              <p className="sk-ev-empty">No gatherings match this view yet.</p>
            ) : (
              events.map((ev) => <EventCard key={ev.id} event={ev} onSelect={onSelect} />)
            )}
          </div>
        </div>
      </div>
    </section>
  );
}