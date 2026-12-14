import React from "react";
import { Clock, Heart, Play, Users } from "lucide-react";
import { Image } from "@/components/ui/sk-image";
import { coverPhoto } from "@/lib/coverPhotos";
import StreamPlayIcon from "@/components/hub/StreamPlayIcon";
import { formatCount } from "@/lib/spotlight";
import { cardLikes } from "@/lib/cardLikes";

export default function HubCard({ item, stream, kind, zoomed, tagOutside, onClick }) {
  const fallback = coverPhoto(item.id || item.label, item.category, item.kind || (stream ? "stream" : ""));
  // Events and local music show when it happens — a clock, never a person —
  // with the card's likes underneath, the way the stream cards carry theirs.
  const dated = kind === "events" || kind === "artists";
  const likes = item.likes ?? cardLikes(item.id);
  return (
    <button type="button" onClick={onClick} className={`kingdom-card ${stream ? "kingdom-card-stream" : ""} ${zoomed ? "is-zoomed" : ""}`}>
      <span className="kingdom-card-picture">
        <Image src={item.image} fallback={fallback} alt="" className="h-full w-full" />
        {item.isVideo && <Play className="kingdom-card-play" fill="currentColor" />}
        {/* A stream card's photo fills the whole card, so its author and counts
            ride on the photo itself. */}
        {stream && (item.author || item.likes > 0 || item.views > 0) && (
          <span className="kingdom-card-overlay">
            {item.author && (
              <span className="kingdom-card-overlay-author">
                <span className="kingdom-mini-avatar">{item.avatar ? <Image src={item.avatar} alt="" className="h-full w-full" /> : null}</span>
                <span>{item.author}</span>
              </span>
            )}
            {(item.likes > 0 || item.views > 0) && (
              <span className="kingdom-card-overlay-stats">
                <span><Heart fill="currentColor" />{formatCount(item.likes)}</span>
                <span><StreamPlayIcon />{formatCount(item.views)} watched</span>
              </span>
            )}
          </span>
        )}
      </span>
      {!stream && (
        <span className="kingdom-card-content">
          {!tagOutside && <span className="kingdom-card-title">{item.label}</span>}
          <span className="kingdom-card-meta">{dated ? <Clock /> : <Users />}<span>{item.meta || "Discover more"}</span></span>
          {dated && (
            <span className="kingdom-card-likes"><Heart fill="currentColor" strokeWidth={0} />{formatCount(likes)}</span>
          )}
        </span>
      )}
    </button>
  );
}