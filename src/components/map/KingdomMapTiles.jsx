import React, { useEffect } from 'react';
import { TileLayer, useMap } from 'react-leaflet';
import createKingdomTileLayer from '@/lib/map/createKingdomTileLayer';
import { readMapPalette } from '@/lib/map/mapPalette';
import { basemapTiles } from '@/lib/map/basemapTiles';
import createStreetLabelLayer from '@/lib/map/createStreetLabelLayer';

export default function KingdomMapTiles() {
  const map = useMap();
  const tiles = basemapTiles();

  useEffect(() => {
    let mounted = true;
    const palette = readMapPalette(map.getContainer());
    const roads = createKingdomTileLayer(palette, true, () => mounted).addTo(map);
    const labels = createStreetLabelLayer(palette, () => mounted).addTo(map);
    // Label tiles use the same source and native zoom as the visible basemap.
    return () => { mounted = false; map.removeLayer(labels); map.removeLayer(roads); };
  }, [map]);

  return <TileLayer
    url={tiles.url}
    className="sk-street-tiles" zIndex={1}
    maxNativeZoom={tiles.maxNativeZoom} maxZoom={tiles.maxZoom}
  />;
}