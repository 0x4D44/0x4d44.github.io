// Kestrel flies towards -Z. The garage camera can go underneath her.
const jet = [.64, -.055, 1.445];
const mirror = ([x, y, z]) => [-x, y, z];
export const exhausts = [mirror(jet), jet];

export function buildKestrel(tri) {
  const ceramic = 0xfff4ec, pearl = 0xe5e7fa, silver = 0xadb8dc, steel = 0x54648d;
  const red = 0xff321d, vermilion = 0xff552b, scarlet = 0xb70526;
  const black = 0x080922, navy = 0x171d40, alloy = 0x303864, blue = 0x186eff;
  const amber = 0xff9029, cyan = 0x36efff, core = 0xe9ffff;
  let paired = false;

  function face(a, b, c, color, light = 0) {
    tri(a, b, c, color, light);
    if (paired) tri(mirror(c), mirror(b), mirror(a), color, light);
  }

  function quad(a, b, c, d, color, light) {
    face(a, b, c, color, light);
    face(c, d, a, color, light);
  }

  // Join matching profiles. Each edge carries its own paint across the seam.
  function join(a, b, paint, light = 0) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      quad(a[i], a[j], b[j], b[i], paint[i] ?? paint, light);
    }
  }

  function cap(points, color, light = 0) {
    for (let i = 2; i < points.length; i++) face(points[0], points[i - 1], points[i], color, light);
  }

  function stripe(x, y, z, w, h, color, light = 0) {
    quad([x - w, y - h, z], [x + w, y - h, z], [x + w, y + h, z], [x - w, y + h, z], color, light);
  }

  // Gold-tinted smoked canopy with a raised frame at either end.
  const glass = [
    [-1.25, .024, .155, .117], [-.97, .17, .35, .18],
    [-.69, .216, .422, .22], [-.49, .21, .414, .22], [-.33, .16, .32, .212],
  ].map(([z, w, crown, base]) => [-1, -.85, -.58, -.24, .24, .58, .85, 1].map(p =>
    [p * w, base + (crown - base) * Math.sqrt(1 - p * p), z]));
  for (let i = 1; i < glass.length; i++) {
    join(glass[i - 1], glass[i], [navy, 0x233a69, 0x385299, 0x825280, 0x5472ad, 0x273566, navy, black]);
  }
  cap(glass[0], navy);
  cap(glass.at(-1), black);
  for (const arc of [glass[1], glass[3]]) {
    const band = arc.map(([x, y, z]) => [x * 1.04, y + .008, z]);
    join(band, band.map(([x, y, z]) => [x, y, z + .022]), steel);
  }

  paired = true;
  // Half cross-sections leave a dorsal racing stripe along the centreline.
  const hull = [
    [-1.78, .038, .003, -.031], [-1.52, .173, .074, -.107],
    [-.89, .365, .213, -.182], [-.49, .395, .264, -.216],
    [.14, .41, .301, -.24], [.77, .413, .265, -.26],
    [1.21, .361, .176, -.255], [1.35, .335, .131, -.23],
  ].map(([z, w, hi, lo]) => [
    [0, hi, z], [.25 * w, hi, z], [.37 * w, hi * .98, z], [.49 * w, hi * .91, z],
    [w, hi * .42, z], [.96 * w, lo * .44, z], [.33 * w, lo, z], [0, lo, z],
  ]);
  for (let i = 1; i < hull.length; i++) {
    const paint = [red, ceramic, i > 4 ? red : ceramic, pearl, steel, alloy, navy];
    if (i === 1) paint.fill(scarlet);
    for (let j = 0; j < paint.length; j++) {
      const a = hull[i - 1], b = hull[i];
      quad(a[j], b[j], b[j + 1], a[j + 1], paint[j]);
    }
  }
  cap(hull[0], scarlet);
  cap(hull.at(-1), black);
  for (let i = 0; i < 5; i++) stripe(.055, .089 - .028 * i, 1.356, .055, .006, alloy);
  // Centre keel and paired marker lights in the sloped rear bulkhead.
  quad([0, -.15, 1.36], [.075, -.15, 1.36], [.053, -.23, 1.36], [0, -.23, 1.36], alloy);
  quad([.128, .074, 1.36], [.156, .059, 1.36], [.107, -.23, 1.36], [.076, -.23, 1.36], steel);
  for (let i = 0; i < 3; i++) stripe(.179 + i * .035, .01, 1.36, .008, .029, alloy);
  stripe(.203, -.069, 1.357, .056, .017, amber, .92);
  for (const x of [.017, .052]) stripe(x, -.095, 1.358, .01, .028, cyan, 1);

  // Tapered aerofoil, with the livery cut into the upper skin.
  function wing(x) {
    const u = (x - .42) / 1.88;
    const y = .032 - .063 * u, z = -.95 + 1.94 * u, tail = 1.08 + .24 * u;
    const t = .155 - .124 * u;
    return [[x, y, z], [x, y + t, z + (tail - z) * .34], [x, y + t * .72, tail - .025],
      [x, y, tail], [x, y - t * .62, tail - .035], [x, y - t * .85, z + (tail - z) * .31]];
  }
  const spans = [.42, 1.06, 1.081, 1.29, 1.52, 1.57, 1.81, 1.83, 2.19, 2.205, 2.3];
  const bands = [pearl, steel, ceramic, red, ceramic, pearl, steel, ceramic, silver, red];
  bands.forEach((color, i) => join(wing(spans[i]), wing(spans[i + 1]),
    [color === red ? vermilion : color, color, silver, navy, alloy, steel]));
  cap(wing(2.3), scarlet);
  for (const x of [1.23, 1.96]) {
    const [a, b] = [wing(x - .09)[3], wing(x + .09)[3]];
    const line = ([x, y, z], dy) => [x, y + dy, z + .006];
    quad(line(a, -.009), line(b, -.009), line(b, .01), line(a, .01), cyan, 1);
  }

  // Dark underslung fairings taper from the engines into the trailing edge.
  const fairing = [[.786, -.045, 1.063], [1.61, -.026, 1.224],
    [1.44, -.085, 1.188], [.867, -.222, 1.157]];
  const root = fairing.map(([x, y, z]) => [x - .176, y * .38, z - .67]);
  join(root, fairing, [alloy, steel, navy, alloy]);
  cap(fairing, navy);
  for (let i = 0; i < 5; i++) {
    const x = 1.042 + .041 * i, z = 1.198 + .005 * i;
    quad([x, -.047, z], [x + .019, -.047, z],
      [x - .002, -.09, z], [x - .021, -.09, z], steel);
  }
  stripe(1.315, -.061, 1.212, .052, .012, amber, .92);

  // Canted stabilisers and the small wingtip endplates use the same profile.
  function fin(x, y, z, height, rake, cant, chord) {
    const slice = u => {
      const cx = x + cant * u, cy = y + height * u, edge = z + rake * u;
      const end = edge + chord * (1 - .79 * u), w = (.065 - .052 * u) * height;
      return [[cx, cy, edge], [cx + w, cy, edge + (end - edge) * .43],
        [cx + w * .68, cy, end], [cx - w * .68, cy, end], [cx - w, cy, edge + (end - edge) * .43]];
    };
    join(slice(0), slice(.88), [vermilion, red, scarlet, scarlet, red]);
    join(slice(.88), slice(1), [ceramic, red, vermilion, red, vermilion]);
    cap(slice(1), ceramic);
    function inset(u, fraction, dz = .005) {
      const [, , a, b] = slice(u);
      return [a[0] + (b[0] - a[0]) * fraction, a[1], a[2] + dz];
    }
    quad(inset(.22, 0, .002), inset(.22, 1, .002), inset(.76, 1, .002), inset(.76, 0, .002), navy);
    quad(inset(.29, .29), inset(.29, .71), inset(.58, .71), inset(.58, .29), cyan, 1);
  }
  fin(.635, .173, -.125, .587, .936, .311, 1.026);
  fin(2.246, -.033, 1.04, .253, .128, .037, .255);

  // Octagonal engine nacelles, a dark forward intake and recessed exhaust.
  const [cx, cy] = jet;
  function rim(z, w, h, y = cy) {
    return [[-.73, 1], [.73, 1], [1, .57], [1, -.57], [.73, -1], [-.73, -1], [-1, -.57], [-1, .57]]
      .map(([dx, dy]) => [cx + dx * w, y + dy * h, z]);
  }
  const inlet = rim(-.672, .179, .115, .019);
  cap(inlet, black);
  join(inlet, rim(-.69, .207, .14, .019), steel);
  const casing = [
    rim(-.69, .207, .14, .019), rim(-.53, .252, .18, .031),
    rim(.012, .309, .26, .026), rim(.69, .345, .282, .015),
    rim(.992, .352, .274), rim(1.21, .341, .257),
  ];
  for (let i = 1; i < casing.length; i++) {
    const upper = i === 1 ? red : i === 4 ? navy : pearl;
    join(casing[i - 1], casing[i], [upper, ceramic, steel, alloy, navy, alloy, steel, ceramic]);
  }
  // Slats stand proud of the sloping vent aft of each vertical stabiliser.
  for (let i = 0; i < 4; i++) {
    const z = .746 + .061 * i, y = .297 - .258 * (z - .69) + .006;
    const w = .206 + .009 * i;
    quad([cx - w, y, z], [cx + w, y, z], [cx + w, y, z + .034], [cx - w, y, z + .034], steel);
    quad([cx - w, y, z + .034], [cx + w, y, z + .034], [cx + w, y - .016, z + .034],
      [cx - w, y - .016, z + .034], black);
  }
  const housing = rim(1.282, .303, .218);
  join(casing.at(-1), housing, [steel, silver, alloy, steel, black, steel, navy, silver]);
  join(housing, rim(1.391, .29, .193), alloy);
  stripe(cx, .125, 1.397, .108, .017, black);
  stripe(cx, .125, 1.402, .086, .011, amber, 1);
  join(rim(1.391, .29, .193), rim(1.418, .263, .166), black);
  join(rim(1.418, .263, .166), rim(1.427, .23, .129), blue, .84);
  const aperture = rim(1.431, .21, .1);
  join(rim(1.427, .23, .129), aperture, cyan, .94);
  cap(aperture, 0x00caff, 1);
  for (let i = -2; i <= 2; i++) stripe(cx, cy + i * .035, 1.436, .174 - .013 * Math.abs(i), .009, core, 1);
}
