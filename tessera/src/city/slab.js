// Where the visitor's stone is while the hover tour is on: app/live.js sets it, the city's models read it.
// at: the matrices of that stone and of the guide's, as they were last drawn.
export const SLAB = { ride: null, at: [] };
const WIDE = 2.3, // m from the middle of its way that stay free
  smooth = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
/** People step aside for the stone. e: the elements of somebody's matrix, in the city's frame; side: what the last call gave, 0 at first. */
export function giveWay(e, side) {
  const q = SLAB.ride?.at;
  if (!q) return 0;
  const x = e[12] - q.p[0],
    z = e[14] - q.p[2],
    y = e[13] - q.p[1];
  if (x * x + z * z > 144 || y > 2.5 || y < -3) return 0;
  const s = Math.sin(q.yaw),
    c = Math.cos(q.yaw),
    along = x * s + z * c,
    across = x * c - z * s;
  if (along < -5) return 0;
  side ||= across < 0 ? -1 : 1;
  if (across * side >= WIDE) return side;
  const k = (WIDE - across * side) * side * smooth(11.5, 4.5, along) * smooth(-5, -1.5, along);
  e[12] += c * k;
  e[14] -= s * k;
  return side;
}
