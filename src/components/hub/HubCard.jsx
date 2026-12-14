import React from "react";
import { Heart, Play, Users } from "lucide-react";
import { Image } from "@/components/ui/sk-image";
import { coverPhoto } from "@/lib/coverPhotos";
import StreamPlayIcon from "@/components/hub/StreamPlayIcon";
import { formatCount } from "@/lib/spotlight";

export default function HubCard({ item, stream, zoomed, tagOutside, onClick }) {
  const fallback = coverPhoto(item.id || item.label, item.category, item.kind || (stream ? "stream" : ""));
  return (
    <button type="button" onClick={onClick} className={`kingdom-card ${stream ? "kingdom-card-stream" : ""} ${zoomed ? "is-zoomed" : ""}`}>
      <span className="kingdom-card-picture">
        <Image src={item.image} fallback={fallback} alt="" className="h-full w-full" />
        {item.isVideo && <Play className="kingdom-card-play" fill="currentColor" />}
      </span>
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
                <span className="kingdom-card-likes"><Heart fill="currentColor" />{formatCount(item.likes)}</span>
                <span className="kingdom-card-watched"><StreamPlayIcon /><span>{formatCount(item.views)} watched</span></span>
              </span>
            )}
          </>
        ) : (
          <span className="kingdom-card-meta"><Users /><span>{item.meta || "Discover more"}</span></span>
        )}
      </span>
    </button>
  );
}