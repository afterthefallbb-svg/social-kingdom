import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, UserRound, Users } from "lucide-react";
import AdminAnalyticsPanel from "@/components/admin/AdminAnalyticsPanel";
import { Image } from "@/components/ui/sk-image";
import HubMenu from "@/components/hub/HubMenu";
import KingdomBrand from "@/components/hub/KingdomBrand";
import { SK_LOGO } from "@/lib/brand";
import VerifiedBadge from "@/components/VerifiedBadge";

export default function HubHeader({ me }) {
  const [numbersOpen, setNumbersOpen] = useState(false);

  return (
    <header className="kingdom-header">
      <Link to={me ? "/profile" : "/login?returnTo=" + encodeURIComponent("/profile")} className="kingdom-profile" data-tour="profile-link" aria-label={me ? "My Profile" : "Log in"}>
        <span className={`kingdom-avatar${me && !me.avatar_url ? " kingdom-avatar-new" : ""}`}>
          <span className="kingdom-avatar-image">
            <Image src={me?.avatar_url || SK_LOGO} alt="" className="h-full w-full" fittingType="fill" />
          </span>
        </span>
        <span className={`kingdom-profile-name${me && !me.avatar_url ? " is-reminder" : ""}`}>
          <span>{me ? (me.avatar_url ? me.full_name || "My Profile" : "Add a photo") : "Log In"}</span>
          {me && <VerifiedBadge user={me} compact className="ml-1" />}
        </span>
      </Link>
      <KingdomBrand />
      <div className="kingdom-header-actions">
        {me?.role === "admin" && (
          <button
            type="button"
            onClick={() => setNumbersOpen(true)}
            className="kingdom-menu-toggle sk-viewers-toggle"
            aria-label="Your numbers"
          >
            <Eye />
          </button>
        )}
        <Link
          to={me ? "/profile" : "/login?returnTo=" + encodeURIComponent("/profile")}
          className="kingdom-menu-toggle kingdom-view-profile"
          aria-label="View my profile"
          data-tour="view-profile"
        >
          <UserRound />
          <span>Profile</span>
        </Link>
        <HubMenu me={me} buttonClassName="kingdom-menu-toggle" />
        <Link to="/clicks/create" className="kingdom-create-cliq"><Users /><span>CliQ +</span></Link>
      </div>

      {me?.role === "admin" && (
        <AdminAnalyticsPanel open={numbersOpen} onClose={() => setNumbersOpen(false)} />
      )}
    </header>
  );
}