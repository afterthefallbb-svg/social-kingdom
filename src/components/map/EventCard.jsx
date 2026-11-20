import React from "react";
import { format, isValid } from "date-fns";
import { ChevronRight, Clock, MapPin } from "lucide-react";
import { Image } from "@/components/ui/sk-image";
import { coverPhoto } from "@/lib/coverPhotos";

/* An event's own photo, else a topical stand-in picked per event — never one
   fixed photo per category, so no two cards can look identical. */
function sampleImage(ev) {
  return ev.image || ev.image_url || coverPhoto(ev.id || ev.title, ev.category, "events");
}

function when(startTime) {
  const d = startTime ? new Date(startTime) : null;
  return d && isValid(d) ? format(d, "EEE, MMM d • h:mm a") : "Date to be announced";
}

/* Rounded gold event card in the left column. */
export default function EventCard({ event, onSelect }) {
  return (
    <button type="button" onClick={() => onSelect(event)} className="sk-ev-card">
      <span className="sk-ev-thumb">
        <Image src={sampleImage(event)} alt="" fittingType="fill" className="h-full w-full" />
      </span>
      <span className="sk-ev-body">
        <span className="sk-ev-title">{event.title}</span>
        <span className="sk-ev-meta">
          <Clock />
          {when(event.start_time)}
        </span>
        <span className="sk-ev-meta">
          <MapPin />
          {event.address || "Location on map"}
        </span>
        <span className="sk-ev-foot">
          <span className="sk-ev-dist">
            {event.distanceMi != null ? `${event.distanceMi.toFixed(1)} mi` : "Nearby"}
          </span>
          <ChevronRight className="sk-ev-arrow" />
        </span>
      </span>
    </button>
  );
}