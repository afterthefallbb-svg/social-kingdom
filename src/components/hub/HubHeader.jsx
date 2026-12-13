import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Users } from "lucide-react";
import AdminAnalyticsPanel from "@/components/admin/AdminAnalyticsPanel";
import { Image } from "@/components/ui/sk-image";
import HubMenu from "@/components/hub/HubMenu";
import KingdomBrand from "@/components/hub/KingdomBrand";
import { SK_LOGO } from "@/lib/brand";
import VerifiedSeal from "@/components/hub/VerifiedSeal";

export default function HubHeader({ me, extraActions = null, hideCliq = false }) {
  const [numbersOpen, setNumbersOpen] = useState(false);
  const nameRef = useRef(null);
  const [stacked, setStacked] = useState(false);

  // A long first and last name wraps onto two lines; when it does, the header
  // grows so the toggle row underneath always clears the last name.
  useEffect(() => {
    const el = nameRef.current;
    if (!el) return;
    const measure = () => {
      const lineHeight = parseFloat(window.getComputedStyle(el).lineHeight) || 0;
      if (lineHeight) setStacked(el.getBoundingClientRect().height > lineHeight * 1.4);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [me?.full_name, me?.avatar_url]);

  return (
    <header className={`kingdom-header${stacked ? " is-stacked" : ""}`}>
      <Link to={me ? "/profile" : "/login?returnTo=" + encodeURIComponent("/profile")} className="kingdom-profile" data-tour="profile-link" aria-label={me ? "My Profile" : "Log in"}>
        <span className={`kingdom-avatar${me && !me.avatar_url ? " kingdom-avatar-new" : ""}`}>
          <span className="kingdom-avatar-image">
            <Image src={me?.avatar_url || SK_LOGO} alt="" className="h-full w-full" fittingType="fill" />
          </span>
          {me && <VerifiedSeal user={me} />}
        </span>
        <span ref={nameRef} className={`kingdom-profile-name${me && !me.avatar_url ? " is-reminder" : ""}`}>
          <span>{me ? (me.avatar_url ? me.display_name || me.full_name || "My Profile" : "Add a photo") : "Log In"}</span>
        </span>
      </Link>
      <div className="kingdom-header-side">
        {/* The action pills own the very top-right corner; the wordmark sits
            below them so nothing is ever laid over the logo. */}
        <div className="kingdom-header-actions">
          {extraActions}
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
          <HubMenu me={me} buttonClassName="kingdom-menu-toggle" />
          {!hideCliq && (
            <Link to="/clicks/create" className="kingdom-create-cliq"><Users /><span>CliQ +</span></Link>
          )}
        </div>
        <KingdomBrand />
      </div>

      {me?.role === "admin" && (
        <AdminAnalyticsPanel open={numbersOpen} onClose={() => setNumbersOpen(false)} />
      )}
    </header>
  );
}