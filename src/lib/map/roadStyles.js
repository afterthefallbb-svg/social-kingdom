// ArcGIS World_Basemap_v2 uses _symbol, not Mapbox's road class field.
// Verified against the provider's resources/styles/root.json:
// 0 motorway; 1 highway; 2 highway ramp; 3 major arterial; 4 arterial ramp;
// 5 minor arterial; 6 minor arterial ramp; 7 local; 8 service; 10 track.
const ARCGIS_CLASSES = {
  0: 'motorway', 1: 'trunk', 2: 'trunk', 3: 'primary', 4: 'primary',
  5: 'secondary', 6: 'tertiary', 7: 'street', 8: 'service', 10: 'minor',
};
// Daylight city: highways are re-lit in neon green, the orange and red arterial
// streets become Dodge blue, and the yellow side streets become light gray.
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
  // Drawn smallest to largest so the bigger road wins every crossing.
  const roads = [];
  if (zoom >= 14) {
    roads.push({ group: 'local', color: palette.roadLocal, width: interpolate(zoom, [[14, 0.5], [19, 1.2]]), opacity: 1 });
  }
  if (zoom >= 12) {
    roads.push({ group: 'minor', color: palette.roadMinor, width: interpolate(zoom, [[12, 0.6], [16, 1.3], [19, 2]]), opacity: 1 });
  }
  roads.push({ group: 'arterial', color: palette.roadArterial, width: interpolate(zoom, [[10, 0.9], [15, 2], [19, 3]]), opacity: 1 });
  roads.push({ group: 'major', color: palette.roadMajor, width: interpolate(zoom, [[10, 1.3], [15, 3.2], [19, 4.6]]), opacity: 1 });
  // The neon highways sit in their own green glow: a wide, soft copy underneath.
  const highway = roads[roads.length - 1];
  return [
    { ...highway, width: highway.width * 4, opacity: 0.16 },
    ...roads,
  ];
}