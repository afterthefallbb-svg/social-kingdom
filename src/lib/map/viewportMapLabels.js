import { loadGeographicTile } from '@/lib/map/vectorSource';

// Collect original vector names in one viewport, never separate image fragments.
export default async function viewportMapLabels(zoom, origin, size) {
  const worldTiles = 2 ** zoom, requests = [];
  for (let y = Math.max(0, Math.floor(origin.y / 256)); y <= Math.min(worldTiles - 1, Math.floor((origin.y + size.y) / 256)); y++) {
    for (let x = Math.floor(origin.x / 256); x <= Math.floor((origin.x + size.x) / 256); x++) {
      const wrappedX = ((x % worldTiles) + worldTiles) % worldTiles;
      requests.push(loadGeographicTile({ z: zoom, x: wrappedX, y }).then(source => ({ source, wrap: (x - wrappedX) * 256 })));
    }
  }
  const sources = await Promise.all(requests), seen = new Set(), features = [];
  const level = value => value > 24 ? value / 10 : value;
  for (const { source, wrap } of sources) {
    const key = `${source.z}/${source.x}/${source.y}/${wrap}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const span = 256 * 2 ** (zoom - source.z);
    for (const layer of source.layers) {
      if (!/City|Admin|Neighborhood|\/label$|Water point|Sport place/.test(layer.name)) continue;
      for (const feature of layer.features) {
        const p = feature.properties;
        const name = p._name_en || p._name_global || p._name_local || p._name;
        if (typeof name !== 'string' || !name.trim()) continue;
        if ((p._minzoom && level(p._minzoom) > zoom) || (p._maxzoom && level(p._maxzoom) <= zoom)) continue;
        const scale = span / layer.extent;
        features.push({ ...feature, name, layer: layer.name, points: feature.paths.map(path => path.map(([x, y]) => [
          source.x * span + x * scale + wrap - origin.x,
          source.y * span + y * scale - origin.y,
        ])) });
      }
    }
  }
  return features;
}