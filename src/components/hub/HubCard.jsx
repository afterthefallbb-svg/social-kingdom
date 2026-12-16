import React from "react";
import { Clock, Heart, Play, Trophy, Users } from "lucide-react";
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
  // A game card opens that game's own page in Level Up, so it carries the
  // game's likes underneath rather than a caption.
  const game = kind === "games";
  // A team card carries its game, its roster size and its record.
  const team = kind === "teams";
  const likes = item.likes ?? cardLikes(item.id);
  const Card = item.linkProps ? "a" : "button";
  const actionProps = item.linkProps || { type: "button", onClick };
  return (
    <Card {...actionProps} aria-label={item.label} className={`kingdom-card ${stream ? "kingdom-card-stream" : ""} ${game ? "kingdom-card-game" : ""} ${zoomed ? "is-zoomed" : ""}`}>
      <span className="kingdom-card-picture">
        <Image src={item.image} fallback={fallback} alt="" className="h-full w-full" />
        {item.isVideo && <Play className="kingdom-card-play" fill="currentColor" />}
      </span>
      {team ? (
        <span className="kingdom-card-content">
          {item.meta && <span className="kingdom-card-meta"><Users /><span>{item.meta}</span></span>}
          <span className="kingdom-card-likes"><Trophy strokeWidth={2} />{item.record}</span>
        </span>
      ) : game ? (
        <span className="kingdom-card-content">
          {item.meta && <span className="kingdom-card-meta"><Users /><span>{item.meta}</span></span>}
          <span className="kingdom-card-likes"><Heart fill="currentColor" strokeWidth={0} />{formatCount(likes)} likes</span>
        </span>
      ) : (
      <span className="kingdom-card-content">
        {!tagOutside && <span className="kingdom-card-title">{item.label}</span>}
        {stream ? (
          <>
            {item.author && (
              <span className="kingdom-card-author">
                <span className="kingdom-mini-avatar">{item.avatar ? <Image src={item.avatar} alt="" className="h-full w-full" /> : null}</span>
                <span><span className="kingdom-author-name">{item.author}</span></span>
              </span>
            )}
            {(item.likes > 0 || item.views > 0) && (
              <span className="kingdom-card-stats">
                <span className="kingdom-card-likes"><Heart fill="currentColor" strokeWidth={0} />{formatCount(item.likes)}</span>
                <span className="kingdom-card-watched"><StreamPlayIcon /><span>{formatCount(item.views)} watched</span></span>
              </span>
            )}
          </>
        ) : (
          <>
            <span className="kingdom-card-meta">{dated ? <Clock /> : <Users />}<span>{item.meta || "Discover more"}</span></span>
            {dated && (
              <span className="kingdom-card-likes"><Heart fill="currentColor" strokeWidth={0} />{formatCount(likes)}</span>
            )}
          </>
        )}
      </span>
      )}
    </Card>
  );
}