import visibleLabelPath from '@/lib/map/visibleLabelPath';

function lineAnchor(points, width) {
  let length = 0;
  const segments = points.slice(1).map((point, i) => {
    const previous = points[i], distance = Math.hypot(point[0] - previous[0], point[1] - previous[1]);
    length += distance;
    return { previous, point, distance };
  });
  if (length < width + 20) return null;
  let remaining = length / 2;
  for (const { previous, point, distance } of segments) {
    if (distance && remaining <= distance) {
      let angle = Math.atan2(point[1] - previous[1], point[0] - previous[0]);
      if (angle > Math.PI / 2) angle -= Math.PI;
      if (angle < -Math.PI / 2) angle += Math.PI;
      return { x: previous[0] + (point[0] - previous[0]) * remaining / distance,
        y: previous[1] + (point[1] - previous[1]) * remaining / distance, angle };
    }
    remaining -= distance;
  }
  return null;
}
export function layoutMapLabels(features, zoom, size, font) {
  const ctx = document.createElement('canvas').getContext('2d');
  const occupied = [], labels = [];
  const rank = f => /^Road/.test(f.layer) ? 1 : /City|Admin/.test(f.layer) ? 0 : 2;
  const candidates = [...features].sort((a, b) => rank(a) - rank(b));
  for (const feature of candidates) {
    const { name } = feature;
    const road = /^Road/.test(feature.layer), city = /City|Admin/.test(feature.layer);
    if ((!city && !road && zoom < 11) || (road && zoom < 10)) continue;
    const fontSize = city ? 15 : road ? 13 : 12, weight = city || road ? 700 : 600;
    ctx.font = `${weight} ${fontSize}px ${font}`;
    const width = ctx.measureText(name).width;
    const points = feature.type === 2 ? visibleLabelPath(feature.points, size.x, size.y) : feature.points.flat();
    if (!points.length) continue;
    const anchor = feature.type === 1 ? { x: points[0][0], y: points[0][1], angle: 0 } : lineAnchor(points, width);
    if (!anchor) continue;
    const { x, y, angle } = anchor;
    if (labels.some(label => label.name === name && Math.hypot(label.x - x, label.y - y) < 350)) continue;
    const halfWidth = Math.abs(Math.cos(angle)) * width / 2 + Math.abs(Math.sin(angle)) * fontSize;
    const halfHeight = Math.abs(Math.sin(angle)) * width / 2 + Math.abs(Math.cos(angle)) * fontSize;
    const box = [x - halfWidth - 4, y - halfHeight - 3, x + halfWidth + 4, y + halfHeight + 3];
    // Collision checks span the whole viewport, so tile edges never cut a word.
    if (box[0] < 0 || box[1] < 0 || box[2] > size.x || box[3] > size.y) continue;
    if (occupied.some(b => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) continue;
    occupied.push(box);
    labels.push({ name, x, y, angle, fontSize, weight });
  }
  return labels;
}