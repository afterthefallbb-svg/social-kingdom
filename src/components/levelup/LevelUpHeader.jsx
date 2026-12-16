import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Gamepad2, LayoutGrid, Radio, ShieldHalf, Play, MessageSquare, UserRound } from "lucide-react";

const links = [
  { to: "/games", label: "Hub", icon: LayoutGrid },
  { to: "/level-up/feed", label: "Feed", icon: Radio },
  { to: "/teams", label: "Teams", icon: ShieldHalf },
  { to: "/hubs", label: "Games", icon: Gamepad2 },
  { to: "/games?tab=all", label: "Play Now", icon: Play },
  { to: "/level-up/messages", label: "Messages", icon: MessageSquare },
  { to: "/level-up/profile", label: "My Avatar", icon: UserRound },
];
export default function LevelUpHeader() {
  const { pathname, search } = useLocation();
  const playing = pathname === "/games" && new URLSearchParams(search).get("tab") !== null && new URLSearchParams(search).get("tab") !== "hub";
  return (
    <header className="lu-header">
      <div className="lu-header-inner">
        <Link to="/games" className="lu-brand"><span className="lu-brand-icon"><Gamepad2 size={21} /></span><span><strong>Social Kingdom</strong><small>Level Up · Gaming wing</small></span></Link>
        <Link to="/" className="lu-return">Social Kingdom <span aria-hidden="true">↗</span></Link>
        <nav aria-label="Level Up navigation" className="lu-navigation no-scrollbar">
          {links.map(({ to, label, icon: Icon }) => {
            const active = to.includes("?") ? playing : to === "/games" ? pathname === to && !playing : pathname.startsWith(to);
            return <Link key={to} to={to} aria-current={active ? "page" : undefined} className={active ? "lu-nav-link lu-nav-active" : "lu-nav-link"}><Icon size={15} strokeWidth={1.6} />{label}</Link>;
          })}
        </nav>
      </div>
    </header>
  );
}