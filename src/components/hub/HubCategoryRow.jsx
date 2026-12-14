import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import HubCard from "@/components/hub/HubCard";
import FriendPickCard from "@/components/friends/FriendPickCard";
import KingdomSurface from "@/components/hub/KingdomSurface";
import HubRowIcon from "@/components/hub/HubRowIcon";
import useZoomedRow from "@/hooks/useZoomedRow";

export default function HubCategoryRow({ title, kind, onTitle, items = [], emptyText, onVideoClick, onRemovePerson, tour }) {
  const row = useZoomedRow();
  const stream = kind === "stream";
  function scroll(direction) {
    const node = row.track.current;
    if (!node) return;
    const end = node.scrollWidth - node.clientWidth;
    const wrap = direction < 0 && node.scrollLeft <= 1 ? end : direction > 0 && node.scrollLeft >= end - 1 ? 0 : node.scrollLeft + direction * node.clientWidth;
    node.scrollTo({ left: wrap, behavior: "smooth" });
  }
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
        <div ref={row.track} className="kingdom-track no-scrollbar" {...row.handlers}>
          {items.map((item, index) => kind === "friends" ? (
            <FriendPickCard key={item.id} person={item} zoomed={index === row.active} onOpen={item.onClick} onDone={onRemovePerson} />
          ) : (
            <HubCard key={item.id} item={item} stream={stream} zoomed={index === row.active} onClick={() => item.isVideo && onVideoClick ? onVideoClick(index) : item.onClick?.()} />
          ))}
        </div>
      ) : <p className="kingdom-empty">{emptyText}</p>}
      {stream && items.length > 4 && <>
        <button type="button" className="kingdom-scroll-arrow kingdom-scroll-prev" onClick={() => scroll(-1)} aria-label={`Previous ${title}`}><ChevronLeft /></button>
        <button type="button" className="kingdom-scroll-arrow kingdom-scroll-next" onClick={() => scroll(1)} aria-label={`Next ${title}`}><ChevronRight /></button>
      </>}
    </section>
  );
}