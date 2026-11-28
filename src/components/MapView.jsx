import React from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { makeEventIcon, pinSizeForZoom } from "@/lib/mapMarker";
import { spreadPositions } from "@/components/map/pinSpread";
import KingdomMapTiles from "@/components/map/KingdomMapTiles";
import MapAutoResize from "@/components/map/MapAutoResize";
import { basemapTiles } from "@/lib/map/basemapTiles";
import { TOUR_SHOWCASE } from "@/components/tour/tourSteps";

export const WALLA_WALLA = [46.0646, -118.3425];

function Recenter({ center, zoom }) {
  const map = useMap();
  React.useEffect(() => {
    const nextZoom = zoom ?? map.getZoom();
    const current = map.getCenter();
    // A view the map itself just reported needs no second animation.
    const sameSpot =
      Math.abs(current.lat - center[0]) < 1e-7 &&
      Math.abs(current.lng - center[1]) < 1e-7 &&
      map.getZoom() === nextZoom;
    if (sameSpot) return;
    map.setView(center, nextZoom, { animate: true });
  }, [center, zoom, map]);
  return null;
}

/* Reports wherever the map comes to rest — a finger pan, a pinch zoom or a
   recenter — so the exact position someone leaves the screen at is the one they
   come back to. */
function ViewTracker({ onMove }) {
  const map = useMap();
  React.useEffect(() => {
    if (!onMove) return undefined;
    const report = () => {
      const c = map.getCenter();
      const b = map.getBounds();
      onMove([c.lat, c.lng], map.getZoom(), {
        north: b.getNorth(),
        south: b.getSouth(),
        east: b.getEast(),
        west: b.getWest(),
      });
    };
    map.on("moveend", report);
    return () => map.off("moveend", report);
  }, [map, onMove]);
  return null;
}

/* Every gathering gets its own pin, even when several share a venue.
   Positions and graphics are rebuilt only when the zoom level changes, and the
   same graphic object is reused for every pin of a category, so nothing blinks
   or jumps while the map is panned or its events refresh. */
function EventMarkers({ events, activeId, onSelect }) {
  const map = useMap();
  const [zoom, setZoom] = React.useState(() => map.getZoom());

  React.useEffect(() => {
    const onZoom = () => setZoom(map.getZoom());
    map.on("zoomend", onZoom);
    return () => map.off("zoomend", onZoom);
  }, [map]);

  const positions = React.useMemo(
    () => spreadPositions(map, events, pinSizeForZoom(zoom) + 4),
    [map, events, zoom]
  );

  // The barbecue the guided tour opens is the only pin that carries a marker.
  const icons = React.useMemo(
    () =>
      events.map((ev) =>
        makeEventIcon(
          ev.category,
          ev.id === activeId,
          zoom,
          ev.id === TOUR_SHOWCASE.id ? `pin-${ev.id}` : null
        )
      ),
    [events, activeId, zoom]
  );

  return events.map((ev, index) => (
    <Marker
      key={ev.id}
      position={positions[index] || [ev.latitude, ev.longitude]}
      icon={icons[index]}
      eventHandlers={{ click: () => onSelect && onSelect(ev) }}
    />
  ));
}

export default function MapView({ events = [], activeId, onSelect, mode = "events", center = WALLA_WALLA, zoom = 13, onMove }) {
  const isEvents = mode === "events";
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      zoomControl={false}
      attributionControl={false}
      scrollWheelZoom
      style={{ position: "absolute", inset: 0, background: "var(--map-day-ground)", zIndex: 0 }}
    >
      {isEvents ? (
        <KingdomMapTiles />
      ) : (
        <TileLayer {...basemapTiles()} />
      )}
      <MapAutoResize />
      <Recenter center={center} zoom={zoom} />
      <ViewTracker onMove={onMove} />
      {isEvents && <EventMarkers events={events} activeId={activeId} onSelect={onSelect} />}
    </MapContainer>
  );
}