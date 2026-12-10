// ArcGIS World_Basemap_v2 uses _symbol, not Mapbox's road class field.
// Verified against the provider's resources/styles/root.json:
// 0 motorway; 1 highway; 2 highway ramp; 3 major arterial; 4 arterial ramp;
// 5 minor arterial; 6 minor arterial ramp; 7 local; 8 service; 10 track.
const ARCGIS_CLASSES = {
  0: 'motorway', 1: 'trunk', 2: 'trunk', 3: 'primary', 4: 'primary',
  5: 'secondary', 6: 'tertiary', 7: 'street', 8: 'service', 10: 'minor',
};
// Neon accents on a white and gray city, colored by size: the biggest roads are
// neon green, then white, then neon blue, and the smallest side streets a
// deeper electric blue.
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
    { group: 'major', color: palette.roadMajor, width: interpolate(zoom, [[10, 1.2], [15, 2.8], [19, 4]]), opacity: 1 },
    // White roads would vanish on white land, so they carry a soft gray glow.
    { group: 'arterial', color: palette.roadArterial, halo: '#9aa7b8', width: interpolate(zoom, [[10, 0.8], [15, 1.9], [19, 2.9]]), opacity: 1 },
  ];
  // Smaller roads join in as they come into view, each one a step down the scale.
  if (zoom >= 12) {
    roads.push({ group: 'minor', color: palette.roadMinor, width: interpolate(zoom, [[12, 0.5], [16, 1.2], [19, 1.9]]), opacity: 0.9 });
  }
  if (zoom >= 14) {
    roads.push({ group: 'local', color: palette.roadLocal, width: interpolate(zoom, [[14, 0.35], [19, 1]]), opacity: 0.8 });
  }
  // Every neon road sits in its own glow: a wide, soft copy underneath.
  return [
    ...roads.map((road) => ({ ...road, width: road.width * 3, opacity: road.opacity * 0.22, color: road.halo ?? road.color })),
    ...roads,
  ];
}