// ArcGIS World_Basemap_v2 uses _symbol, not Mapbox's road class field.
// Verified against the provider's resources/styles/root.json:
// 0 motorway; 1 highway; 2 highway ramp; 3 major arterial; 4 arterial ramp;
// 5 minor arterial; 6 minor arterial ramp; 7 local; 8 service; 10 track.
const ARCGIS_CLASSES = {
  0: 'motorway', 1: 'trunk', 2: 'trunk', 3: 'primary', 4: 'primary',
  5: 'secondary', 6: 'tertiary', 7: 'street', 8: 'service', 10: 'minor',
};
// Every road class is accented: highways, arterials and the local grid each get
// their own neon, so the street network itself glows on the charcoal surface.
const ROAD_GROUPS = {
  motorway: 'major', trunk: 'major',
  primary: 'arterial', secondary: 'arterial',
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
  const passes = [];
  // The local grid only exists at close range; drawing it wider out would just
  // smear the whole city one color.
  if (zoom >= 13) {
    passes.push({ group: 'local', color: palette.roadLocal, width: interpolate(zoom, [[13, 0.5], [17, 1.2], [19, 1.8]]), opacity: 0.5 });
  }
  passes.push(
    { group: 'arterial', color: palette.roadArterial, width: interpolate(zoom, [[10, 0.8], [15, 1.8], [19, 2.6]]), opacity: 0.8 },
    { group: 'major', color: palette.roadMajor, width: interpolate(zoom, [[10, 1.4], [15, 3.2], [19, 4.6]]), opacity: 0.95 },
  );
  return passes;
}