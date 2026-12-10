// Clip label geometry to the displayed tile, including when source tiles are
// enlarged at close zooms. Offscreen midpoints must not hide visible streets.
function clipSegment(a, b, width, height) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  let start = 0, end = 1;
  for (const [p, q] of [[-dx, a[0]], [dx, width - a[0]], [-dy, a[1]], [dy, height - a[1]]]) {
    if (p === 0) { if (q < 0) return null; continue; }
    const t = q / p;
    if (p < 0) start = Math.max(start, t);
    else end = Math.min(end, t);
    if (start > end) return null;
  }
  return [[a[0] + start * dx, a[1] + start * dy], [a[0] + end * dx, a[1] + end * dy]];
}

export default function visibleLabelPath(paths, size, height = size) {
  let longest = [], longestLength = 0;
  for (const points of paths) {
    let run = [], length = 0;
    const finish = () => {
      if (length > longestLength) { longest = run; longestLength = length; }
      run = []; length = 0;
    };
    for (let i = 1; i < points.length; i++) {
      const segment = clipSegment(points[i - 1], points[i], size, height);
      if (!segment) { finish(); continue; }
      const [a, b] = segment, previous = run[run.length - 1];
      if (previous && Math.hypot(previous[0] - a[0], previous[1] - a[1]) > 0.01) finish();
      if (!run.length) run.push(a);
      run.push(b);
      length += Math.hypot(b[0] - a[0], b[1] - a[1]);
    }
    finish();
  }
  return longest;
}