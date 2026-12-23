// The hour of the day as light. Everything that depends on the time comes from here, for the live city
// and for the offline renders alike. Colours are linear.
const lerp = (a, b, t) => a + (b - a) * t;
const D = Math.PI / 180;

// keyed by the sun's elevation in degrees
const KEYS = [
  //  el    sun colour            zenith               horizon              sun glow             lacus  exp   night  glow  haze  fill (sky light in the shade, live view only)
  [-14, [0.25, 0.29, 0.38], [0.0062, 0.0088, 0.024], [0.032, 0.029, 0.052], [0.01, 0.018, 0.023], 0.6, 1.62, 1.0, 0.95, 0.9, 1.5],
  [-6, [0.1, 0.1, 0.15], [0.016, 0.023, 0.07], [0.15, 0.088, 0.12], [0.3, 0.11, 0.07], 0.82, 1.05, 0.5, 1.05, 0.9, 1.6],
  [-1, [0.55, 0.36, 0.28], [0.036, 0.068, 0.17], [0.41, 0.285, 0.31], [0.56, 0.25, 0.15], 1.0, 0.8, 0.22, 1.35, 1.0, 2.0],
  [4, [4.4, 2.75, 1.65], [0.052, 0.122, 0.29], [0.82, 0.62, 0.57], [1.0, 0.5, 0.24], 1.0, 0.46, 0.03, 1.85, 1.0, 2.2],
  [12, [6.3, 4.75, 3.7], [0.065, 0.18, 0.43], [1.08, 0.96, 0.93], [0.95, 0.6, 0.36], 0.98, 0.282, 0.0, 2.75, 0.9, 2.1],
  [28, [7.0, 6.2, 5.3], [0.09, 0.24, 0.62], [1.02, 1.09, 1.2], [0.47, 0.42, 0.34], 0.92, 0.215, 0.0, 3.6, 0.75, 1.6],
  [60, [7.2, 6.7, 6.1], [0.11, 0.29, 0.76], [0.98, 1.15, 1.4], [0.31, 0.3, 0.26], 0.86, 0.175, 0.0, 4.2, 0.62, 1.5],
];

/** Sun position for an hour 0..24: rises a little south of east, noon in the south, sets a little south of west. It sinks less deep than it climbs, so that dusk lasts two hours. */
export function sunAt(hour) {
  const t = (hour - 6) / 12,
    s = Math.sin(t * Math.PI),
    el = s * (s > 0 ? 57 : 27),
    az = 92 + 176 * t + 10 * Math.sin(t * 2 * Math.PI);
  return { el, az };
}
const dir = (az, el) => [Math.sin(az * D) * Math.cos(el * D), Math.sin(el * D), -Math.cos(az * D) * Math.cos(el * D)];
export const MOON = dir(13.5, 2.6); // low in the north, where the opening view looks
const smooth = (t) => {
  t = Math.min(1, Math.max(0, t));
  return t * t * (3 - 2 * t);
};

export function dayState(hour) {
  const { el, az } = sunAt(hour);
  let i = 0;
  while (i < KEYS.length - 2 && el > KEYS[i + 1][0]) i++;
  const a = KEYS[i],
    b = KEYS[i + 1],
    t = Math.min(1, Math.max(0, (el - a[0]) / (b[0] - a[0])));
  const m = (k) => (Array.isArray(a[k]) ? a[k].map((v, c) => lerp(v, b[k][c], t)) : lerp(a[k], b[k], t));
  const night = m(7);
  // below the horizon the key light is the moon, so shadows never vanish; both are out at the moment when they change places
  const useMoon = el < -5,
    d = useMoon ? dir(210, 48) : dir(az, Math.max(el, 1.2)),
    key = 0.02 + 0.98 * smooth(Math.abs(el + 5) / 3),
    dusk = useMoon ? 0 : smooth((el + 5) / 4),
    lean = dir(210, 48).map((v, c) => lerp(v, d[c], dusk)); // where the sky, the clouds and the moon get their light from: no jump here
  return {
    hour,
    el,
    az,
    sunDir: d,
    skyDir: lean,
    sunCol: m(1).map((v) => v * key),
    zenith: m(2),
    horizon: m(3),
    sunGlow: m(4).map((v) => v * dusk),
    lacus: m(5),
    exposure: m(6),
    night,
    glow: m(8),
    haze: m(9),
    fill: m(10),
    ground: [0.03, 0.105, 0.098].map((v, c) => v * lerp(1.5, 0.8, night) + m(3)[c] * 0.25),
  };
}
