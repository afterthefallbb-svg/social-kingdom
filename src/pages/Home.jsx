import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import MapCompass from "@/components/map/MapCompass";
import { base44 } from "@/api/base44Client";
import MapView from "@/components/MapView";
import MapTopBar from "@/components/map/MapTopBar";
import MapToolbar from "@/components/map/MapToolbar";
import LocationBanner from "@/components/map/LocationBanner";
import EventPanel from "@/components/map/EventPanel";
import ExampleEventSheet from "@/components/map/ExampleEventSheet";
import SignUpSheet from "@/components/auth/SignUpSheet";
import useGuest from "@/hooks/useGuest";
import { EXAMPLE_CITY, exampleEvents, exampleEventsAround } from "@/lib/exampleEvents";
import { getUserLocation, seedLocalEventsForUser, loadCityEvents } from "@/lib/localSeed";
import { geocodeCity } from "@/lib/geocodeCity";
import { readMapView, readStoredView, saveMapView } from "@/lib/mapView";
import { scoreEvent } from "@/lib/eventSearch";
import usePageSeo from "@/lib/seo";
import "@/components/map/map-kingdom.css";
import "@/components/map/map-surface.css";

// Opened before anyone shares a location: a city that always has gatherings,
// so the very first screen is never an empty map.
const DEFAULT_CENTER = [47.6062, -122.3321];
const LOCATION_ASKED = "sk:location_prompt";
// However far the map is pulled back, never ask for more than a few states'
// worth of gatherings at once.
const MAX_SPAN = 6;

const clampArea = (bounds, center) => {
  const base =
    bounds || { north: center[0] + 4, south: center[0] - 4, east: center[1] + 4, west: center[1] - 4 };
  const lat = (base.north + base.south) / 2;
  const lng = (base.east + base.west) / 2;
  const latSpan = Math.min(Math.max(base.north - base.south, 0.2), MAX_SPAN) * 1.1;
  const lngSpan = Math.min(Math.max(base.east - base.west, 0.2), MAX_SPAN) * 1.1;
  return {
    north: lat + latSpan / 2,
    south: lat - latSpan / 2,
    east: lng + lngSpan / 2,
    west: lng - lngSpan / 2,
  };
};

const kmBetween = (a, b) => {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

export default function Home() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [count, setCount] = useState(0);
  const [activeCat, setActiveCat] = useState(null);
  const [query, setQuery] = useState("");
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [zoom, setZoom] = useState(13);
  const [seedTick, setSeedTick] = useState(0);
  const [locating, setLocating] = useState(false);
  const [located, setLocated] = useState(false);
  const [denied, setDenied] = useState(false);
  const [banner, setBanner] = useState(() => localStorage.getItem(LOCATION_ASKED) !== "done");
  const [notice, setNotice] = useState("");
  const [searching, setSearching] = useState(false);
  const [example, setExample] = useState(null);
  const [signUp, setSignUp] = useState(null);
  const [viewReady, setViewReady] = useState(false);
  const [hasSavedView, setHasSavedView] = useState(false);
  const [area, setArea] = useState(null);
  const [searchHits, setSearchHits] = useState([]);
  const mode = "events";
  const searchTerm = query.trim();
  const liveSearch = searchTerm.length > 0;
  const { checking, guest, me } = useGuest();

  usePageSeo({
    title: "Social Kingdom — Event Map & Party Finder Near You",
    description:
      "Open the event map to find current events near you today. Social Kingdom is a party finder and event finder for local events, groups and people nearby.",
    keywords:
      "event map, events near me, current events near me, party finder, event finder, things to do near me, local events today, social app, event planner",
    path: "/map",
  });

  useEffect(() => {
    function onSeeded() { setSeedTick((t) => t + 1); }
    window.addEventListener("sk:area_seeded", onSeeded);
    return () => window.removeEventListener("sk:area_seeded", onSeeded);
  }, []);

  /* The guided tour drives the map itself: it flies to the gathering it is
     talking about, then opens it, so the person watches instead of reading. */
  useEffect(() => {
    const focus = (e) => {
      const d = e.detail || {};
      if (typeof d.latitude !== "number" || typeof d.longitude !== "number") return;
      setCenter([d.latitude, d.longitude]);
      setZoom(15);
      setLocated(true);
    };
    const open = (e) => {
      const d = e.detail || {};
      if (d.id) navigate(`/event/${d.id}`);
    };
    window.addEventListener("sk:tour_focus_event", focus);
    window.addEventListener("sk:tour_open_event", open);
    return () => {
      window.removeEventListener("sk:tour_focus_event", focus);
      window.removeEventListener("sk:tour_open_event", open);
    };
  }, [navigate]);

  /* The map reopens exactly where this person left it — same town, same zoom —
     so leaving for the hub, messages or a profile never loses their place. */
  const restored = useRef(false);

  useEffect(() => {
    if (checking || restored.current) return;
    // This device's last spot first, then the copy kept on the account.
    const saved = readMapView(me?.id) || readStoredView(me);
    if (saved) {
      setCenter(saved.center);
      setZoom(saved.zoom);
      setLocated(saved.located);
      setHasSavedView(true);
    }
    restored.current = true;
    setViewReady(true);
  }, [checking, me?.id]);

  useEffect(() => {
    if (!viewReady) return;
    saveMapView({ center, zoom, located });
  }, [viewReady, center, zoom, located]);

  /* The app's own storage can be cleared between launches, so the last spot is
     also written to the account whenever the person leaves the map. */
  const viewRef = useRef({ center, zoom, located });
  viewRef.current = { center, zoom, located };
  useEffect(() => {
    if (!me?.id) return undefined;
    const flush = () => {
      const v = viewRef.current;
      base44.auth
        .updateMe({ map_lat: v.center[0], map_lng: v.center[1], map_zoom: v.zoom })
        .catch(() => {});
    };
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [me?.id]);

  /* Wherever the map settles after a pan, a pinch or a recenter is the view that
     gets remembered — leaving the screen never snaps back to an older spot. */
  const onMapMove = useCallback((nextCenter, nextZoom, nextBounds) => {
    setCenter((prev) =>
      Math.abs(prev[0] - nextCenter[0]) < 1e-7 && Math.abs(prev[1] - nextCenter[1]) < 1e-7
        ? prev
        : nextCenter
    );
    setZoom((prev) => (prev === nextZoom ? prev : nextZoom));
    if (nextBounds) setArea(nextBounds);
    // A finger on the map tucks the event tray away so more of the map is visible.
    window.dispatchEvent(new CustomEvent("sk:map_moved"));
  }, []);

  /* Gatherings are loaded for the area actually on screen — a state or two at
     most — and only once the map settles, so panning never fires a burst of
     requests and the map never tries to draw thousands of pins at once. */
  useEffect(() => {
    if (checking || guest || !viewReady) return undefined;
    const box = clampArea(area, center);
    const timer = setTimeout(() => {
      const areaQuery = {
        visibility: { $ne: "personal" },
        latitude: { $gte: box.south, $lte: box.north },
        longitude: { $gte: box.west, $lte: box.east },
      };
      base44.entities.Event.count(areaQuery).then(setCount).catch(() => setCount(0));
      base44.entities.Event
        .filter(areaQuery, { sort: "-created_date", limit: 150 })
        .then((page) => setEvents(page.items))
        // A failed refresh keeps the pins already on screen instead of blanking
        // the map and drawing them all again.
        .catch(() => {});
    }, 320);
    return () => clearTimeout(timer);
  }, [seedTick, checking, guest, viewReady, area, center]);

  /* A search reaches past the pins on screen: the spellings that hit are fetched
     from the whole app once typing pauses, then every keystroke narrows what is
     already here locally, so a slip of the spelling still finds its event. */
  useEffect(() => {
    if (!liveSearch || guest || searchTerm.length < 2) {
      setSearchHits([]);
      return undefined;
    }
    const timer = setTimeout(() => {
      const safe = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      base44.entities.Event
        .filter(
          {
            visibility: { $ne: "personal" },
            $or: [
              { title: { $regex: safe, $options: "i" } },
              { address: { $regex: safe, $options: "i" } },
            ],
          },
          { limit: 80 }
        )
        .then((page) => setSearchHits(page.items))
        .catch(() => setSearchHits([]));
    }, 250);
    return () => clearTimeout(timer);
  }, [liveSearch, guest, searchTerm]);

  /* Nobody's area is requested until they ask for it: five local gatherings,
     centered on their own spot once they share it. */
  const examples = useMemo(() => {
    if (!located) return exampleEvents();
    return exampleEventsAround(center[0], center[1])
      .map((e) => ({
        ...e,
        distanceMi: kmBetween(center, [e.latitude, e.longitude]) * 0.621371,
      }))
      .sort((a, b) => a.distanceMi - b.distanceMi)
      .slice(0, 5);
  }, [located, center]);

  /* Typing narrows the map to the gatherings that answer it — nearest best
     match first — so partial and misspelled words still find their events. */
  const filtered = useMemo(() => {
    const near = guest ? examples : events;
    const pool = liveSearch && !guest ? [...near, ...searchHits.filter((h) => !near.some((e) => e.id === h.id))] : near;
    let list = pool.map((e) => ({
      ...e,
      distanceMi: e.distanceMi ?? kmBetween(center, [e.latitude, e.longitude]) * 0.621371,
    }));
    if (activeCat) list = list.filter((e) => e.category === activeCat);
    if (liveSearch) {
      return list
        .map((e) => ({ event: e, score: scoreEvent(e, searchTerm) }))
        .filter((hit) => hit.score > 0)
        .sort((a, b) => b.score - a.score || a.event.distanceMi - b.event.distanceMi)
        .map((hit) => hit.event);
    }
    return list.sort((a, b) => a.distanceMi - b.distanceMi);
  }, [events, examples, activeCat, searchTerm, liveSearch, center, guest, searchHits]);

  const goEvent = (ev) => {
    if (guest) {
      setExample(ev);
      return;
    }
    navigate(`/event/${ev.id}`);
  };

  const hideBanner = () => {
    localStorage.setItem(LOCATION_ASKED, "done");
    setBanner(false);
  };

  /* A member's own area is filled with five gatherings the moment they share
     their location — never before. */
  const fillArea = (loc) => {
    localStorage.setItem("sk:location_granted", "1");
    if (guest) return;
    seedLocalEventsForUser(loc).then((res) => {
      if (res?.seeded) window.dispatchEvent(new CustomEvent("sk:area_seeded"));
    });
    // Real events already scheduled in their city join the map as well.
    loadCityEvents(loc).then((ok) => {
      if (ok) window.dispatchEvent(new CustomEvent("sk:area_seeded"));
    });
  };

  function enableLocation() {
    setLocating(true);
    getUserLocation().then((loc) => {
      setLocating(false);
      if (!loc) {
        setDenied(true);
        return;
      }
      hideBanner();
      fillArea(loc);
      setDenied(false);
      setCenter([loc.latitude, loc.longitude]);
      setZoom(14);
      setLocated(true);
    });
  }

  /* A city or zip code typed into the search bar moves the map there and fills
     it with that area's gatherings — the fallback when location is off. */
  async function onSearchKey(event) {
    if (event.key === "Escape") {
      setQuery("");
      setNotice("");
      return;
    }
    if (event.key !== "Enter") return;
    const q = query.trim();
    if (q.length < 2) return;
    event.preventDefault();
    setSearching(true);
    const place = await geocodeCity(q);
    setSearching(false);
    if (!place) {
      setNotice(`No place found for “${q}”`);
      return;
    }
    setNotice(`Showing events near ${place.label}`);
    setCenter([place.lat, place.lng]);
    setZoom(13);
    setLocated(true);
    setQuery("");
    hideBanner();
  }

  /* Compass: jump to the user's own spot, zoomed in close enough to see
     themselves in the city and the events around them. */
  function recenterMe() {
    setLocating(true);
    getUserLocation().then((loc) => {
      setLocating(false);
      if (loc) {
        hideBanner();
        fillArea(loc);
        setCenter([loc.latitude, loc.longitude]);
        setLocated(true);
        setDenied(false);
        setZoom(14);
      }
    });
  }

  return (
    <div className="sk-map">
      <h1 className="sr-only">Social Kingdom — local event map, party finder and social app</h1>
      {viewReady && (
        <MapView
          events={mode === "events" ? filtered : []}
          activeId={null}
          onSelect={goEvent}
          mode={mode}
          center={center}
          zoom={guest && !located && !hasSavedView ? EXAMPLE_CITY.zoom : zoom}
          onMove={onMapMove}
        />
      )}

      <MapTopBar />

      <MapToolbar
        query={query}
        onQueryChange={setQuery}
        onSearchKey={onSearchKey}
        searching={searching}
        notice={notice}
        activeCategory={activeCat}
        onCategorySelect={setActiveCat}
        onClear={() => {
          setQuery("");
          setNotice("");
        }}
        results={liveSearch ? filtered.slice(0, 8) : []}
        onPick={(ev) => {
          setQuery("");
          goEvent(ev);
        }}
      />

      {banner && (
        <LocationBanner
          denied={denied}
          locating={locating}
          onEnable={enableLocation}
          onDismiss={hideBanner}
        />
      )}

      <button
        onClick={recenterMe}
        aria-label="Center on my location"
        className="sk-map-locate"
      >
        <MapCompass locating={locating} />
      </button>

      <EventPanel
        events={filtered}
        count={guest || activeCat || liveSearch ? filtered.length : count}
        onSelect={goEvent}
        searching={liveSearch}
      />

      {example && (
        <ExampleEventSheet
          event={example}
          onClose={() => setExample(null)}
          onSignUp={() => setSignUp("Sign up to join this gathering")}
        />
      )}

      <SignUpSheet open={!!signUp} intent={signUp} onClose={() => setSignUp(null)} />
    </div>
  );
}