import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Bell, CalendarDays, Folder, Gamepad2, HelpCircle, Megaphone, Music2, Newspaper, ShoppingBag, UserRound, Users } from "lucide-react";
import FriendsBrowserDialog from "@/components/friends/FriendsBrowserDialog";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import KingdomSurface from "@/components/hub/KingdomSurface";
import useLightParallax from "@/hooks/useLightParallax";

const links = [
  { label: "Feed", to: "/feed", icon: Newspaper, tour: "icon-feed", match: ["/feed", "/"] },
  { label: "Notifications", to: "/notifications", icon: Bell, badge: "notifications", tour: "icon-notifications", match: ["/notifications"] },
  { label: "Groups", to: "/groups", icon: Users, tour: "icon-groups", match: ["/groups", "/create-group"] },
  { label: "Friends", icon: UserRound, action: "friends", tour: "icon-friends" },
  { label: "Buy/Sell", to: "/buy-sell", icon: ShoppingBag, tour: "icon-buy-sell", match: ["/buy-sell", "/sell", "/listing"] },
  { label: "Music", to: "/music", icon: Music2, match: ["/music"] },
  { label: "Games", to: "/games", icon: Gamepad2, match: ["/games"] },
  { label: "Announcements", to: "/announcements", icon: Megaphone, match: ["/announcements"] },
  { label: "Projects", to: "/projects", icon: Folder, match: ["/projects", "/project"] },
  { label: "Planner", to: "/planner", icon: CalendarDays, tour: "icon-planner", match: ["/planner"] },
  // The little question mark: walk the whole app again whenever you like.
  { label: "Help", icon: HelpCircle, action: "help", tour: "help" },
];

/* The swipeable strip of app icons. The hub and the event map share this one
   row, so both screens carry exactly the same shortcuts and unread bubbles.
   Only the tile for the page you are on is royal blue; every other tile is gray,
   so a page that lives outside this row shows no highlight at all. */
export default function HubIconRow({ me }) {
  const { pathname } = useLocation();
  const [friendsOpen, setFriendsOpen] = useState(false);
  const appsRef = useLightParallax();
  const queryClient = useQueryClient();
  const badgeKey = ["hub-unread", me?.id];

  useEffect(() => {
    if (!me?.id) return;
    const refresh = () => queryClient.invalidateQueries({ queryKey: badgeKey });
    const unsubs = [
      base44.entities.Notification.subscribe(refresh),
      base44.entities.Friendship.subscribe(refresh),
      base44.entities.Relationship.subscribe(refresh),
      base44.entities.Invite.subscribe(refresh),
    ];
    return () => unsubs.forEach((unsub) => unsub?.());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me?.id]);

  const { data: badges = {} } = useQuery({
    queryKey: badgeKey, enabled: !!me?.id,
    refetchInterval: 20000,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const [friendReqs, relReqs, invites, postNotifs] = await Promise.all([
        base44.entities.Friendship.count({ friend_id: me.id, status: "pending" }).catch(() => 0),
        base44.entities.Relationship.count({ partner_id: me.id, status: "pending" }).catch(() => 0),
        base44.entities.Invite.count({ invitee_id: me.id, status: "pending" }).catch(() => 0),
        base44.entities.Notification.count({ user_id: me.id, read: false, type: { $in: ["event_post", "click_post"] } }).catch(() => 0),
      ]);
      return { notifications: friendReqs + relReqs + invites + postNotifs };
    },
  });

  return (
    <>
      <nav ref={appsRef} className="kingdom-apps no-scrollbar" aria-label="Social hub shortcuts" data-tour="hub-apps">
        {links.map(({ label, to, icon: Icon, badge, action, tour, match }) => {
          const active = !!match?.some((path) => pathname === path || pathname.startsWith(`${path}/`));
          const tile = cn("kingdom-app", active && "kingdom-app-active");
          const glyph = (
            <>
              <KingdomSurface />
              <Icon />
              {badges[badge] > 0 && <b className="kingdom-unread">{badges[badge] > 99 ? "99+" : badges[badge]}</b>}
            </>
          );
          return (
            <div key={label} className="kingdom-app-item">
              {action === "help" ? (
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event("sk:start_tour"))}
                  className={tile}
                  aria-label="Replay the tour"
                  data-tour={tour}
                >
                  {glyph}
                </button>
              ) : action === "friends" ? (
                <button type="button" onClick={() => setFriendsOpen(true)} className={tile} aria-label={label} data-tour={tour}>
                  {glyph}
                </button>
              ) : (
                <Link to={to} className={tile} aria-label={label} data-tour={tour}>
                  {glyph}
                </Link>
              )}
              <span className="kingdom-app-label">{label}</span>
            </div>
          );
        })}
      </nav>
      <FriendsBrowserDialog open={friendsOpen} onClose={() => setFriendsOpen(false)} me={me} />
    </>
  );
}