import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import HubIconRow from "@/components/hub/HubIconRow";
import SignUpBar from "@/components/hub/SignUpBar";
import "@/components/hub/kingdom.css";
import "@/components/hub/kingdom-materials.css";
import "@/components/map/map-topbar.css";

/* The map's top strip: only the swipeable shortcut row, lifted to the very top
   so the map runs edge to edge behind it. */
export default function MapTopBar() {
  const [me, setMe] = useState(undefined);

  useEffect(() => {
    let active = true;
    base44.auth
      .me()
      .then((u) => active && setMe(u))
      .catch(() => active && setMe(null));
    return () => {
      active = false;
    };
  }, []);

  return (
    <header className="sk-map-top">
      <div className="sk-map-icons">
        <HubIconRow me={me || null} />
      </div>

      <SignUpBar />
    </header>
  );
}