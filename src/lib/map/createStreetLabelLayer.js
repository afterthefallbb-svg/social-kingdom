import L from 'leaflet';
import { basemapTiles } from '@/lib/map/basemapTiles';
import rasterLabelMask from '@/lib/map/rasterLabelMask';

export default function createStreetLabelLayer(palette, isActive) {
  const { url, maxNativeZoom, maxZoom } = basemapTiles();
  const unloaded = new WeakSet();
  const layer = L.gridLayer({ tileSize: 256, maxNativeZoom, maxZoom, zIndex: 4,
    className: 'sk-street-label-tiles', keepBuffer: 2, updateWhenIdle: true });
  layer.createTile = (coords, done) => {
    const tile = document.createElement('canvas');
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    tile.width = 256 * ratio; tile.height = 256 * ratio;
    tile.setAttribute('aria-hidden', 'true');
    const image = new window.Image();
    image.crossOrigin = 'anonymous';
    new Promise((resolve, reject) => {
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Street lettering could not load'));
      image.src = L.Util.template(url, coords);
    }).then(() => {
      if (!isActive() || unloaded.has(tile)) return;
      const mask = rasterLabelMask(image, palette.text);
      const ctx = tile.getContext('2d'); ctx.scale(ratio, ratio);
      // Strengthen the existing glyphs in place, including curved and edge labels.
      // Nothing is re-positioned, renamed, or dropped by a vector collision test.
      ctx.shadowColor = palette.land; ctx.shadowBlur = 1.5 * ratio;
      for (const [x, y] of [[-0.3, 0], [0.3, 0], [0, -0.3], [0, 0.3]]) {
        ctx.drawImage(mask, x, y);
      }
      ctx.shadowBlur = 0; ctx.drawImage(mask, 0, 0);
      done(null, tile);
    }).catch((error) => {
      if (isActive() && !unloaded.has(tile)) done(error, tile);
    });
    return tile;
  };
  layer.on('tileunload', ({ tile }) => unloaded.add(tile));
  return layer;
}