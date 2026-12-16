import React from "react";
import { ChevronRight } from "lucide-react";
import HubCard from "@/components/hub/HubCard";
import FriendPickCard from "@/components/friends/FriendPickCard";
import KingdomSurface from "@/components/hub/KingdomSurface";
import HubRowIcon from "@/components/hub/HubRowIcon";
import RowScrollArrows from "@/components/hub/RowScrollArrows";
import useZoomedRow from "@/hooks/useZoomedRow";
import useRowRotation from "@/hooks/useRowRotation";

// These rows carry each card's name above it instead of inside it, so the photo
// fills the whole card and the name travels with its card as the row scrolls.
const TAGGED_ROWS = ["stream", "events", "artists", "games", "teams"];

export default function HubCategoryRow({ title, subtitle, kind, onTitle, titleLink, children, items = [], emptyText, onVideoClick, onRemovePerson, tour }) {
  const row = useZoomedRow();
  const Heading = titleLink ? "a" : "button";
  const headingProps = titleLink || { type: "button", onClick: onTitle };
  const hasTitleAction = !!(titleLink || onTitle);
  // Each row slides on to its next two cards every twenty seconds.
  useRowRotation(row.track, items.length, row.active >= 0);
  const stream = kind === "stream";
  const tagged = TAGGED_ROWS.includes(kind);
  return (
    <section className={`kingdom-panel kingdom-panel-${kind}`} aria-label={title} data-tour={tour}>
      <KingdomSurface />
      <div className="kingdom-panel-heading">
        <span className="kingdom-panel-icon" aria-hidden="true"><HubRowIcon kind={kind} /></span>
        {hasTitleAction && <span className="kingdom-see-all kingdom-see-all-ghost" aria-hidden="true"><span>See All</span><ChevronRight /></span>}
        <Heading {...headingProps} className={`kingdom-panel-title ${subtitle ? "kingdom-panel-title-stack" : ""}`}>
          <span>{title}</span>
          {subtitle && <span className="kingdom-panel-subtitle">{subtitle}</span>}
        </Heading>
        {hasTitleAction && <Heading {...headingProps} className="kingdom-see-all" aria-label={`See all ${title}`}><span>See All</span><ChevronRight /></Heading>}
      </div>
      {children}
      {items.length ? (
        <div ref={row.track} className="kingdom-track kingdom-track-zoom no-scrollbar" {...row.handlers}>
          {items.map((item, index) => {
            if (kind === "friends") {
              return <FriendPickCard key={item.id} person={item} zoomed={index === row.active} onOpen={item.onClick} onDone={onRemovePerson} />;
            }
            const card = (
              <HubCard
                item={item}
                stream={stream}
                kind={kind}
                tagOutside={tagged}
                zoomed={index === row.active}
                onClick={() => (item.isVideo && onVideoClick ? onVideoClick(index) : item.onClick?.())}
              />
            );
            if (!tagged) return <React.Fragment key={item.id}>{card}</React.Fragment>;
            return (
              <div key={item.id} className="hub-item">
                <span className="hub-tag">{item.label}</span>
                {card}
              </div>
            );
          })}
        </div>
      ) : <p className="kingdom-empty">{emptyText}</p>}
      {items.length > 2 && <RowScrollArrows trackRef={row.track} title={title} />}
    </section>
  );
}