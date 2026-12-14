import React from "react";
import { ChevronRight } from "lucide-react";
import HubCard from "@/components/hub/HubCard";
import FriendPickCard from "@/components/friends/FriendPickCard";
import KingdomSurface from "@/components/hub/KingdomSurface";
import HubRowIcon from "@/components/hub/HubRowIcon";
import RowScrollArrows from "@/components/hub/RowScrollArrows";
import useZoomedRow from "@/hooks/useZoomedRow";

export default function HubCategoryRow({ title, kind, onTitle, items = [], emptyText, onVideoClick, onRemovePerson, tour }) {
  const row = useZoomedRow();
  const stream = kind === "stream";
  return (
    <section className={`kingdom-panel kingdom-panel-${kind}`} aria-label={title} data-tour={tour}>
      <KingdomSurface />
      <div className="kingdom-panel-heading">
        <span className="kingdom-panel-icon" aria-hidden="true"><HubRowIcon kind={kind} /></span>
        {onTitle && <span className="kingdom-see-all kingdom-see-all-ghost" aria-hidden="true"><span>See All</span><ChevronRight /></span>}
        <button type="button" onClick={onTitle} className="kingdom-panel-title"><span>{title}</span></button>
        {onTitle && <button type="button" onClick={onTitle} className="kingdom-see-all" aria-label={`See all ${title}`}><span>See All</span><ChevronRight /></button>}
      </div>
      {items.length ? (
        <div ref={row.setTrack} className="kingdom-track kingdom-track-zoom no-scrollbar" {...row.handlers}>
          <span className="kingdom-track-pad" aria-hidden="true" />
          {items.map((item, index) => kind === "friends" ? (
            <FriendPickCard key={item.id} person={item} zoomed={index === row.active} onOpen={item.onClick} onDone={onRemovePerson} />
          ) : (
            <HubCard key={item.id} item={item} stream={stream} zoomed={index === row.active} onClick={() => item.isVideo && onVideoClick ? onVideoClick(index) : item.onClick?.()} />
          ))}
          <span className="kingdom-track-pad" aria-hidden="true" />
        </div>
      ) : <p className="kingdom-empty">{emptyText}</p>}
      {items.length > 2 && <RowScrollArrows trackRef={row.track} title={title} />}
    </section>
  );
}