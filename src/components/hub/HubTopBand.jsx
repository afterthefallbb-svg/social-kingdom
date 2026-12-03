import React from "react";
import { useAuth } from "@/lib/AuthContext";
import HubHeader from "@/components/hub/HubHeader";
import HubIconRow from "@/components/hub/HubIconRow";

/* One top band for every screen the shortcut row opens: the avatar with the
   name under it, the wordmark, the two action pills in the very top corner,
   and the swipeable row itself. */
export default function HubTopBand({ me: meProp, label, ...rest }) {
  const { user } = useAuth();
  const me = meProp ?? user;

  return (
    <div
      className="sk-feed-band sticky top-0 z-20 bg-white border-b border-gray-100 pt-[env(safe-area-inset-top)]"
      {...rest}
    >
      <div className="mx-auto w-full max-w-2xl" style={{ containerType: "inline-size" }}>
        {label && <h1 className="sr-only">{label}</h1>}
        <HubHeader me={me} hideCliq />
        <div className="pb-1" style={{ containerType: "inline-size" }}>
          <HubIconRow me={me} />
        </div>
      </div>
    </div>
  );
}