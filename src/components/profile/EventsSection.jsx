import React from "react";
import moment from "moment";
import { getCategory } from "@/lib/categories";
import { eventPhoto } from "@/lib/eventPhoto";
import ProfileCardRow from "@/components/profile/ProfileCardRow";

export default function EventsSection({ events, onSelect }) {
  const items = events.map((e) => ({
    id: e.id,
    label: e.title,
    image: eventPhoto(e),
    category: e.category,
    emoji: getCategory(e.category).emoji,
    meta: e.start_time ? moment(e.start_time).format("MMM D · h:mm A") : "View event",
    onClick: () => onSelect(e)
  }));

  return <ProfileCardRow title="Events" items={items} emptyText="No upcoming events." />;
}