// ArcGIS World_Basemap_v2 uses _symbol, not Mapbox's road class field.
// Verified against the provider's resources/styles/root.json:
// 0 motorway; 1 highway; 2 highway ramp; 3 major arterial; 4 arterial ramp;
// 5 minor arterial; 6 minor arterial ramp; 7 local; 8 service; 10 track.
const ARCGIS_CLASSES = {
  0: 'motorway', 1: 'trunk', 2: 'trunk', 3: 'primary', 4: 'primary',
  5: 'secondary', 6: 'tertiary', 7: 'street', 8: 'service', 10: 'minor',
};
// Google-style daylight city: the tiles draw every street, park and highway, and
// only the highways are re-lit in neon green on top of them.
const ROAD_GROUPS = {
  motorway: 'major', trunk: 'major',
  primary: 'arterial',
  secondary: 'minor', tertiary: 'minor',
  street: 'local', service: 'local', minor: 'local',
};
export function roadGroup(properties) {
  if (Number(properties.Viz) === 3) return null;
  const roadClass = properties.class ?? ARCGIS_CLASSES[properties._symbol];
  return ROAD_GROUPS[roadClass] ?? null;
}
function interpolate(zoom, stops) {
  if (zoom <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    const [z, value] = stops[i], [previousZoom, previousValue] = stops[i - 1];
    if (zoom <= z) return previousValue + (value - previousValue) * (zoom - previousZoom) / (z - previousZoom);
  }
  return stops[stops.length - 1][1];
}
export function roadAccentPasses(zoom, palette) {
  const roads = [
    { group: 'major', color: palette.roadMajor, width: interpolate(zoom, [[10, 1.3], [15, 3.2], [19, 4.6]]), opacity: 1 },
  ];
  // The neon highways sit in their own green glow: a wide, soft copy underneath.
  return [
    ...roads.map((road) => ({ ...road, width: road.width * 4, opacity: 0.16 })),
    ...roads,
  ];
}