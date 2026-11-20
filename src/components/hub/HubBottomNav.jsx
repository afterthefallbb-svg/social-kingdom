import React, { useState } from "react";
import { createPortal } from "react-dom";
import { NavLink, useLocation } from "react-router-dom";
import { Navigation, Plus, UserRound } from "lucide-react";
import { useTabHistory } from "@/context/TabHistoryContext";
import useGuest from "@/hooks/useGuest";
import { Image } from "@/components/ui/sk-image";
import SignUpSheet from "@/components/auth/SignUpSheet";
import "@/components/hub/kingdom.css";
import "@/components/hub/kingdom-materials.css";

/* The orb navigation is mounted on document.body: no page wrapper, scroll
   container, transform or stacking context can move it or paint over it, so the
   three orbs stay pinned to the bottom of the screen while anything scrolls. */
export default function HubBottomNav() {
  const { pathname } = useLocation();
  const { restoreTab } = useTabHistory();
  const { checking, guest, me } = useGuest();
  const [join, setJoin] = useState(null);

  if (typeof document === "undefined") return null;

  const tabbed = (tab, isActive) => (e) => {
    // Re-tapping the tab you are on resets it to its root page.
    if (isActive) {
      e.preventDefault();
      restoreTab(tab);
    }
  };

  const onBrowse = pathname === "/browse" || pathname.startsWith("/browse/");
  const onMap = pathname === "/map" || pathname === "/";
  const onCreate = pathname === "/create" || pathname.startsWith("/create/");

  return createPortal(
    <nav className="kingdom-bottom-nav" aria-label="Main navigation">
      <div className="kingdom-orb-item">
        <NavLink
          to="/browse"
          data-tour="hub-button"
          aria-label="Social media"
          onClick={tabbed("browse", onBrowse)}
          className="kingdom-orb kingdom-orb-gold"
        >
          {/* The person's own photo is the social hub button. */}
          {me?.avatar_url ? (
            <Image src={me.avatar_url} alt="" className="kingdom-orb-photo" fittingType="fill" />
          ) : (
            <UserRound />
          )}
        </NavLink>
        <span className="kingdom-orb-label">Social Media</span>
      </div>
      <div className="kingdom-orb-item">
        <NavLink to="/map" aria-label="Events map" onClick={tabbed("map", onMap)} className="kingdom-orb kingdom-orb-blue">
          <Navigation fill="currentColor" />
        </NavLink>
        <span className="kingdom-orb-label">Events Map</span>
      </div>
      <div className="kingdom-orb-item">
        <NavLink
          to="/create"
          data-tour="create-button"
          aria-label="Add event or party"
          onClick={(e) => {
            // Creating is an action: a visitor is asked to join right here.
            if (!checking && guest) {
              e.preventDefault();
              setJoin("Start your own gathering");
              return;
            }
            tabbed("create", onCreate)(e);
          }}
          className="kingdom-orb kingdom-orb-gold"
        >
          <Plus />
        </NavLink>
        <span className="kingdom-orb-label">Add Event/Party</span>
      </div>
      <SignUpSheet open={!!join} intent={join} onClose={() => setJoin(null)} />
    </nav>,
    document.body
  );
}