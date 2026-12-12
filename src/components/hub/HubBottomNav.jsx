import React, { useState } from "react";
import { createPortal } from "react-dom";
import { NavLink, useLocation } from "react-router-dom";
import { Home, MessageSquare, Navigation, Plus, UserRound } from "lucide-react";
import { useTabHistory } from "@/context/TabHistoryContext";
import useGuest from "@/hooks/useGuest";
import useUnreadMessages from "@/components/hub/useUnreadMessages";
import { Image } from "@/components/ui/sk-image";
import SignUpSheet from "@/components/auth/SignUpSheet";
import { cn } from "@/lib/utils";
import "@/components/hub/kingdom.css";
import "@/components/hub/kingdom-materials.css";

/* The orb navigation is mounted on document.body: no page wrapper, scroll
   container, transform or stacking context can move it or paint over it, so the
   five orbs stay pinned to the bottom of the screen while anything scrolls.
   Left to right: the social hub, your own profile, the event map, your
   messages, and creating a gathering. The orb for the page you are on is gray;
   every other orb stays royal blue. */
export default function HubBottomNav() {
  const { pathname } = useLocation();
  const { restoreTab } = useTabHistory();
  const { checking, guest, me } = useGuest();
  const unread = useUnreadMessages(me);
  const [join, setJoin] = useState(null);

  if (typeof document === "undefined") return null;

  const tabbed = (tab, isActive) => (e) => {
    // Re-tapping the tab you are on resets it to its root page.
    if (isActive) {
      e.preventDefault();
      restoreTab(tab);
    }
  };

  // Anything that needs an account asks a visitor to join right here.
  const needsAccount = (intent) => (e) => {
    if (!checking && guest) {
      e.preventDefault();
      setJoin(intent);
      return true;
    }
    return false;
  };

  const onBrowse = pathname === "/hub" || pathname === "/browse" || pathname.startsWith("/browse/");
  const onProfile = pathname === "/profile" || pathname.startsWith("/profile/");
  const onMap = pathname === "/" || pathname === "/map";
  const onMessages = pathname === "/messages" || pathname.startsWith("/messages/");
  const onCreate = pathname === "/create" || pathname.startsWith("/create/");

  const orb = (active, tint = "kingdom-orb-blue") =>
    cn("kingdom-orb", active ? "kingdom-orb-active" : tint);

  return createPortal(
    <nav className="kingdom-bottom-nav" aria-label="Main navigation">
      <div className="kingdom-orb-item">
        <span className="kingdom-orb-label">Social Media</span>
        <NavLink
          to="/hub"
          data-tour="hub-button"
          aria-label="Social media"
          onClick={tabbed("browse", onBrowse)}
          className={orb(onBrowse)}
        >
          <Home fill="currentColor" />
        </NavLink>
      </div>

      <div className="kingdom-orb-item">
        <span className="kingdom-orb-label">Profile</span>
        <NavLink
          to="/profile"
          data-tour="orb-profile"
          aria-label="My profile"
          onClick={needsAccount("Claim your profile")}
          className={orb(onProfile)}
        >
          {/* Your own photo is the profile button. */}
          {me?.avatar_url ? (
            <Image src={me.avatar_url} alt="" className="kingdom-orb-photo" fittingType="fill" />
          ) : (
            <UserRound />
          )}
        </NavLink>
      </div>

      <div className="kingdom-orb-item">
        <span className="kingdom-orb-label">Events Map</span>
        <NavLink to="/" aria-label="Events map" onClick={tabbed("map", onMap)} className={orb(onMap)}>
          <Navigation fill="currentColor" />
        </NavLink>
      </div>

      <div className="kingdom-orb-item">
        <span className="kingdom-orb-label">Messages</span>
        <NavLink
          to="/messages"
          data-tour="orb-messages"
          aria-label="My messages"
          onClick={needsAccount("Message your friends")}
          className={orb(onMessages)}
        >
          <MessageSquare />
          {unread > 0 && <b className="kingdom-orb-badge">{unread > 99 ? "99+" : unread}</b>}
        </NavLink>
      </div>

      <div className="kingdom-orb-item">
        <span className="kingdom-orb-label">Add Event/Party</span>
        <NavLink
          to="/create"
          data-tour="create-button"
          aria-label="Add event or party"
          onClick={(e) => {
            if (needsAccount("Start your own gathering")(e)) return;
            tabbed("create", onCreate)(e);
          }}
          className={orb(onCreate, "kingdom-orb-gold")}
        >
          <Plus />
        </NavLink>
      </div>

      <SignUpSheet open={!!join} intent={join} onClose={() => setJoin(null)} />
    </nav>,
    document.body
  );
}