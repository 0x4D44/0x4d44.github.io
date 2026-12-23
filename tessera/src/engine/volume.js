// Baked irradiance volume: loading, a stand-in for when there is no baked file, and the shader function that reads it.
// The data comes from tools/bake-volume.mjs.
import * as THREE from '../../vendor/three.min.js';

function makeTexture(data, [x, y, z]) {
  const texture = new THREE.Data3DTexture(data, x, y, z);
  texture.format = THREE.RGBAFormat;
  texture.type = THREE.UnsignedByteType;
  texture.colorSpace = THREE.NoColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = texture.wrapT = texture.wrapR = THREE.ClampToEdgeWrapping;
  texture.generateMipmaps = false;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  return texture;
}

function makeVolume(dataA, dataB, dataC, { dims, min, max, scale, half }) {
  const lo = new THREE.Vector3(...min);
  return {
    texA: makeTexture(dataA, dims),
    texB: makeTexture(dataB, dims),
    texC: makeTexture(dataC, half),
    min: lo,
    size: new THREE.Vector3(...max).sub(lo),
    scale,
  };
}

async function fetchOk(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response;
}

// The sheet as something a canvas can draw, with no colour conversion.
async function loadSheet(url) {
  try {
    const blob = await (await fetchOk(url)).blob();
    return await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  } catch {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  }
}

function readPixels(image, width, height) {
  const canvas =
    typeof OffscreenCanvas === 'undefined' ? Object.assign(document.createElement('canvas'), { width, height }) : new OffscreenCanvas(width, height);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  return context.getImageData(0, 0, width, height).data;
}

// Unpacks the grid of z-slices that starts at pixel row `top` into one RGBA volume.
function unpackBlock(pixels, { dims: [nx, ny, nz], cols, width }, top) {
  const volume = new Uint8Array(nx * ny * nz * 4);
  for (let k = 0; k < nz; k++) {
    const left = (k % cols) * nx;
    const tileTop = top + Math.floor(k / cols) * ny;
    for (let j = 0; j < ny; j++) {
      const from = ((tileTop + j) * width + left) * 4;
      volume.set(pixels.subarray(from, from + nx * 4), (k * ny + j) * nx * 4);
    }
  }

  return volume;
}

/**
 * Loads <base>.png and <base>.json, for example loadLightVolume( 'data/light' ); a trailing ".png" is ignored.
 * Resolves to { texA, texB, texC, min, size, scale }; rejects when a file is missing or damaged.
 */
export async function loadLightVolume(base) {
  base = base.replace(/\.(png|json)$/i, '');
  const [meta, image] = await Promise.all([fetchOk(base + '.json').then((response) => response.json()), loadSheet(base + '.png')]);
  if (image.width !== meta.width || image.height !== meta.height) throw new Error(`${base}.png does not match ${base}.json`);
  const pixels = readPixels(image, meta.width, meta.height);
  // Firefox with resistFingerprinting hands out random bytes, or plain white, in place of the picture: then rather the light without a file.
  if (pixels[3] < 250 || pixels[7] < 250 || pixels[11] < 250 || pixels[0] + pixels[1] + pixels[2] > 760)
    throw new Error('the browser does not hand out pixels');
  image.close?.();
  const block = meta.rows * meta.dims[1],
    small = { dims: meta.half, cols: meta.halfCols, width: meta.width };
  return makeVolume(unpackBlock(pixels, meta, 0), unpackBlock(pixels, meta, block), unpackBlock(pixels, small, block * 2), meta);
}

/**
 * The same shape without any file: open sky above, thinning out below the terraces, and the lacus underneath.
 */
export function fallbackLightVolume() {
  const dims = [2, 44, 2];
  const min = [-560, -140, -560];
  const max = [560, 212, 560];
  const a = new Uint8Array(dims[0] * dims[1] * dims[2] * 4).fill(255);
  const b = a.slice();
  for (let i = 0; i < a.length; i += 4) {
    const row = Math.floor(i / 4 / dims[0]) % dims[1];
    const y = min[1] + ((row + 0.5) * (max[1] - min[1])) / dims[1];
    const t = Math.min(Math.max((y + 60) / 60, 0), 1);
    const sky = 0.4 + 0.6 * t * t * (3 - 2 * t);
    a.set([128, Math.round(127.5 + 63.75 * sky), 128], i);
    b.set([Math.round(127.5 * sky), 235, 0], i);
  }

  return makeVolume(a, b, new Uint8Array(4).fill(255), { dims, min, max, scale: 1, half: [1, 1, 1] });
}

/**
 * GLSL ES 3.00. Set uVolA = texA, uVolB = texB, uVolC = texC, uVolMin = min, uVolSize = size, uVolScale = scale.
 *   sky    cosine weighted share of a full sky dome that a surface with normal n sees, straight or by way of the
 *          stone; 1 = open floor, a little more beside bright walls
 *   lacus  the same for the glowing lake; 1 = a downward face with nothing below it, half that for a wall
 *   hard   mean hard light around the point over the whole sphere, linear colour, full strength glow = 1
 */
export const VOLUME_GLSL = /* glsl */ `
uniform highp sampler3D uVolA, uVolB, uVolC;
uniform vec3 uVolMin, uVolSize;
uniform float uVolScale;

void sampleVolume( vec3 worldPos, vec3 n, out float sky, out float lacus, out vec3 hard ) {

	// Step off the surface, so that the filter does not reach into the wall behind it.
	vec3 voxel = min( uVolSize / vec3( textureSize( uVolA, 0 ) ), vec3( 12.0 ) );
	vec3 p = worldPos + n * voxel * 0.8;
	vec3 uvw = ( p - uVolMin ) / uVolSize;
	vec3 a = textureLod( uVolA, uvw, 0.0 ).rgb;
	vec3 b = textureLod( uVolB, uvw, 0.0 ).rgb;

	// L0 plus L1 is exact for an open horizon and for a horizon cut by a wall.
	vec3 c = a * 2.0 - 1.0;
	sky = b.r + dot( c, n );
	lacus = b.g * ( 0.5 - 0.5 * n.y );
	hard = textureLod( uVolC, uvw, 0.0 ).rgb * b.b * b.b / uVolScale;

	// Towards the sides and the top, and beyond them, fade to a point with nothing around it.
	vec3 lo = p - uVolMin;
	vec3 hi = uVolMin + uVolSize - p;
	float edge = min( min( min( lo.x, hi.x ), min( lo.z, hi.z ) ), hi.y );
	float inside = smoothstep( 0.0, 1.0, edge / 24.0 );
	float h = max( ( p.y + 150.0 ) / 2400.0, 1e-4 );
	float openLacus = 1.0 - h * atan( 1.0 / h );
	sky = clamp( mix( 0.5 + 0.5 * n.y, sky, inside ), 0.0, 1.5 );
	lacus = mix( openLacus * ( 0.5 - 0.5 * n.y ), lacus, inside );
	hard *= inside;

}
`;
