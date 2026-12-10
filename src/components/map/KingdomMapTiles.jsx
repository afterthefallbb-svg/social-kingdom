import React, { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import createKingdomTileLayer from '@/lib/map/createKingdomTileLayer';
import { readMapPalette } from '@/lib/map/mapPalette';
import createStreetLabelLayer from '@/lib/map/createStreetLabelLayer';

export default function KingdomMapTiles() {
  const map = useMap();

  useEffect(() => {
    let mounted = true;
    const palette = readMapPalette(map.getContainer());
    const geography = createKingdomTileLayer(palette, false, () => mounted).addTo(map);
    const labels = createStreetLabelLayer(palette, () => mounted).addTo(map);
    return () => { mounted = false; map.removeLayer(labels); map.removeLayer(geography); };
  }, [map]);

  return null;
}