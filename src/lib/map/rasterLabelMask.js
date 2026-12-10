// Recover the original tile's lettering, rather than guessing which vector names
// match it. Connected road lines are excluded; individual glyphs keep their exact
// positions, including names that cross tile edges or follow curved streets.
export default function rasterLabelMask(image, color) {
  const size = 256, canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, size, size);
  const source = ctx.getImageData(0, 0, size, size).data;
  const ink = new Uint8Array(size * size), visited = new Uint8Array(ink.length);
  for (let p = 0; p < ink.length; p++) {
    const i = p * 4, r = source[i], g = source[i + 1], b = source[i + 2];
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    const light = r * 0.2126 + g * 0.7152 + b * 0.0722;
    if (chroma < 50 && light < 206) {
      ink[p] = Math.round(255 * Math.min(1, (218 - light) / 100) * Math.min(1, (55 - chroma) / 15));
    }
  }
  const output = ctx.createImageData(size, size), queue = new Int32Array(ink.length);
  for (let start = 0; start < ink.length; start++) {
    if (!ink[start] || visited[start]) continue;
    let head = 0, length = 1, left = size, top = size, right = 0, bottom = 0;
    queue[0] = start; visited[start] = 1;
    while (head < length) {
      const p = queue[head++], x = p % size, y = Math.floor(p / size);
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy, next = ny * size + nx;
        if (nx < 0 || ny < 0 || nx >= size || ny >= size || visited[next] || !ink[next]) continue;
        visited[next] = 1; queue[length++] = next;
      }
    }
    if (right - left > 48 || bottom - top > 48 || length > 600) continue;
    for (let n = 0; n < length; n++) output.data[queue[n] * 4 + 3] = ink[queue[n]];
  }
  ctx.putImageData(output, 0, 0);
  ctx.globalCompositeOperation = 'source-in'; ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}