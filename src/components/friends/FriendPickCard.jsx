import React, { useState } from "react";
import { Plus, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/sk-image";
import { coverPhoto } from "@/lib/coverPhotos";

/* One recommended person: their own photo, their name, and the two toggles that
   add them as a friend or take them out of the section. */
export default function FriendPickCard({ person, zoomed, onOpen, onDone }) {
  const [busy, setBusy] = useState("");

  async function pick(action) {
    if (busy) return;
    setBusy(action);
    const me = await base44.auth.me().catch(() => null);
    if (!me) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    if (action === "added") {
      await base44.entities.Friendship.create({
        user_id: me.id,
        friend_id: person.id,
        friend_name: person.full_name,
        friend_avatar: person.avatar_url,
        friend_city: person.location,
        // A community profile joins straight away; a member confirms first.
        status: person.is_persona ? "accepted" : "pending",
      }).catch(() => null);
    }
    await base44.entities.FriendPick.create({
      viewer_id: me.id,
      target_id: person.id,
      target_name: person.full_name,
      target_avatar: person.avatar_url,
      action,
    }).catch(() => null);
    onDone?.(person.id);
  }

  return (
    <div className={`kingdom-card friend-pick ${zoomed ? "is-zoomed" : ""}`}>
      <button type="button" className="kingdom-card-picture friend-pick-picture" onClick={onOpen} aria-label={person.full_name || "Member"}>
        <Image
          src={person.avatar_url}
          fallback={coverPhoto(person.id)}
          alt=""
          className="h-full w-full"
        />
      </button>
      <div className="kingdom-card-content">
        <button type="button" className="kingdom-card-title friend-pick-name" onClick={onOpen}>
          {person.full_name || "Member"}
        </button>
        <span className="kingdom-card-meta">
          <span>{person.location || "On Social Kingdom"}</span>
        </span>
        <div className="friend-pick-actions">
          <button type="button" className="friend-pick-btn friend-pick-add" onClick={() => pick("added")} disabled={!!busy}>
            <Plus />Add
          </button>
          <button type="button" className="friend-pick-btn friend-pick-remove" onClick={() => pick("removed")} disabled={!!busy}>
            <X />Remove
          </button>
        </div>
      </div>
    </div>
  );
}