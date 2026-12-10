import L from 'leaflet';
import viewportMapLabels from '@/lib/map/viewportMapLabels';
import { layoutMapLabels } from '@/lib/map/mapLabels';

export default function createStreetLabelLayer(palette, isActive) {
  let map, svg, revision = 0;
  const layer = new L.Layer(), ns = 'http://www.w3.org/2000/svg';
  const draw = async () => {
    if (!map) return;
    const current = ++revision, zoom = map.getZoom();
    const origin = map.getPixelBounds().min.floor().subtract([128, 128]);
    const size = map.getSize().add([256, 256]);
    const features = await viewportMapLabels(zoom, origin, size);
    if (!isActive() || !map || current !== revision) return;
    const root = document.createElementNS(ns, 'svg');
    root.setAttribute('width', size.x); root.setAttribute('height', size.y);
    root.setAttribute('aria-hidden', 'true'); root.setAttribute('text-anchor', 'middle');
    root.setAttribute('dominant-baseline', 'central');
    root.style.position = 'absolute'; root.style.pointerEvents = 'none';
    const font = getComputedStyle(map.getContainer()).getPropertyValue('--font-body').trim() || 'system-ui, sans-serif';
    root.style.fontFamily = font;
    for (const label of layoutMapLabels(features, zoom, size, font)) {
      const text = document.createElementNS(ns, 'text');
      for (const [key, value] of Object.entries({
        transform: `translate(${Math.round(label.x)} ${Math.round(label.y)}) rotate(${label.angle * 180 / Math.PI})`,
        fill: palette.text, stroke: palette.land, 'stroke-width': 3, 'stroke-linejoin': 'round',
        'paint-order': 'stroke fill', 'font-size': label.fontSize, 'font-weight': label.weight,
      })) text.setAttribute(key, String(value));
      text.textContent = label.name; root.appendChild(text);
    }
    L.DomUtil.setPosition(root, map.latLngToLayerPoint(map.unproject(origin, zoom)));
    svg?.remove(); svg = root; map.getPane('streetLabels').appendChild(root);
  };
  const hide = () => { revision++; if (svg) svg.style.visibility = 'hidden'; };
  layer.onAdd = currentMap => {
    map = currentMap;
    const pane = map.getPane('streetLabels') || map.createPane('streetLabels');
    pane.style.zIndex = '350'; pane.style.pointerEvents = 'none';
    map.on('moveend resize', draw); map.on('zoomstart', hide); draw();
  };
  layer.onRemove = () => {
    revision++; map.off('moveend resize', draw); map.off('zoomstart', hide);
    svg?.remove(); svg = null; map = null;
  };
  return layer;
}