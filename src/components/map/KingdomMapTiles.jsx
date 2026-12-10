import React, { useEffect } from 'react';
import { TileLayer, useMap } from 'react-leaflet';
import createKingdomTileLayer from '@/lib/map/createKingdomTileLayer';
import { readMapPalette } from '@/lib/map/mapPalette';
import { basemapTiles } from '@/lib/map/basemapTiles';

export default function KingdomMapTiles() {
  const map = useMap();
  const tiles = basemapTiles();

  useEffect(() => {
    let mounted = true;
    const palette = readMapPalette(map.getContainer());
    const roads = createKingdomTileLayer(palette, true, () => mounted).addTo(map);
    // No attribution strip: it used to sit over the bottom navigation.
    return () => { mounted = false; map.removeLayer(roads); };
  }, [map]);

  return <TileLayer
    url={tiles.url}
    className="sk-street-tiles" zIndex={1}
    detectRetina
    maxNativeZoom={tiles.maxNativeZoom} maxZoom={tiles.maxZoom}
  />;
}