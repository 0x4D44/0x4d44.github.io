"""Project photographs of a face (front, optionally one side) on to a MakeHuman skin texture, so a person in people.glb can wear a face made elsewhere
(an image generator, a photo). Pure numpy + PIL: no Blender here, so it is tested on its own (tools/face_project_test.py) and called from
tools/assets_people_mpfb.py, which hands over the mesh as arrays.

What it does, per texel of the skin texture that a head triangle covers:
  1. the texel's place and normal on the body (barycentric, from the triangle's UVs)
  2. into each photo: a camera fitted to landmarks (eyes, nose tip, mouth, chin; the side photo: eye, nose tip, mouth corner, chin, ear) - orthographic
     (a similarity in the picture plane: scale, turn, shift), then a thin-plate spline through the landmarks' left-over misses, because the mesh's face
     is not the photographed face: its eyes, mouth and chin are pulled to where the photo has them, and the rest follows smoothly
  3. seen at all: a depth buffer per photo (the nose hides a cheek from the side)
  4. how much the photo is trusted there: (normal . toward the camera)^2 - a surface seen edge-on is smeared - times a soft mask of the face (in
     eye-distance units, as js/sim/face.js measures a face), so the photo fades into the old skin at the hairline, the ears and the neck
  5. colours matched to the old skin first (Reinhard et al. 2001, "Color Transfer between Images": mean and spread in the l-alpha-beta space), so the face
     is not a different colour from the hands
The change is grown a few texels past the edge of each UV island, so the texture's filtering does not pull the old face back in along the seams.

Photo advice (the how-to is tools/faces.md): even, flat light (no hard shadows: the game lights the face itself); a neutral expression, mouth
closed, eyes open; hair off the forehead and the ears; a long lens (little perspective) - a front view square on, a side view at 90 degrees.
"""
import json, math, os
import numpy as np

FACE_MASK = dict(top=1.25, chin=2.25, side=1.15, feather=0.35, back=1.45,   # eye distances: above the eyes, below them, either side, the fade; how far back the side photo reaches
                 lid=(0.3, 0.15))   # the half-width and half-height round each eye where the body keeps its own lids: the photo's eye opening is not quite where
                                    # the mesh's is, and painted on to the lids it reads as a second, bigger eye
LANDMARKS = {'front': ('eye_a', 'eye_b', 'nose', 'mouth', 'chin'), 'side': ('eye', 'nose', 'mouth', 'chin', 'ear')}


def _n(v): v = np.asarray(v, np.float64); return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def _smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


class Frame:
    """the face's frame: mid (between the eyes), d (eye to eye), f (forward), up, r (the person's left: up x forward... see side())"""
    def __init__(self, eye1, eye2, fwd, up):
        self.mid = (np.asarray(eye1, float) + np.asarray(eye2, float)) / 2; self.d = float(np.linalg.norm(np.asarray(eye1, float) - np.asarray(eye2, float)))
        self.f = _n(fwd); self.up = _n(np.asarray(up, float) - np.dot(up, self.f) * self.f); self.r = np.cross(self.up, self.f)
    def local(self, p):
        """s (along r), u (up), w (forward), in eye distances"""
        q = (np.asarray(p, float) - self.mid) / self.d
        return q @ self.r, q @ self.up, q @ self.f
    def at(self, s, u, w): return self.mid + self.d * (s * self.r + u * self.up + w * self.f)


def mesh_landmarks(pos, head, fr, side_sign=1.0):
    """the landmarks on the body. pos (N,3) vertices, head (N,) head weights, fr: Frame. The nose tip: the furthest-forward point near the middle between the eyes
    and the mouth; the mouth: the furthest-forward point on the middle line about 1.17 eye distances below the eyes (js/sim/smile.js SMILE.mouthY); the chin:
    the lowest point of the front of the face. side_sign: which side the side photo shows (+1: fr.r)."""
    s, u, w = fr.local(pos); h = head > 0.5
    def best(sel, key, what):
        idx = np.nonzero(sel & h)[0]
        if not len(idx): raise ValueError('face_project: no vertices for the ' + what)
        return pos[idx[np.argmax(key[idx])]]
    nose = best((np.abs(s) < 0.18) & (u < -0.35) & (u > -1.0), w, 'nose')
    mouth = best((np.abs(s) < 0.12) & (np.abs(u + 1.17) < 0.18), w, 'mouth')
    chin = best((np.abs(s) < 0.2) & (w > -0.6) & (u < -1.2), -u + 0.3 * w, 'chin')
    _, mu, mw = fr.local(mouth); cs = 0.5 * side_sign
    corner = best((np.abs(s - cs) < 0.12) & (np.abs(u - mu) < 0.14) & (w > mw - 0.6), w, 'mouth corner')
    ear = fr.at(1.22 * side_sign, -0.35, -1.0)
    eye = fr.at(0.5 * side_sign, 0, 0)
    return dict(nose=nose, mouth=mouth, chin=chin, corner=corner, ear=ear, eye=eye)


class View:
    """a photo and its camera. dir: the camera's view direction (from it toward the face). pts: {name: (x, y) pixels}; world: {name: (x, y, z)}"""
    def __init__(self, img, dirn, up, world, pts):
        self.img = np.asarray(img, np.float32); self.H, self.W = self.img.shape[:2]
        self.D = _n(dirn); self.U = _n(np.asarray(up, float) - np.dot(up, self.D) * self.D); self.R = np.cross(self.D, self.U)
        names = [k for k in pts if k in world]
        if len(names) < 2: raise ValueError('face_project: at least two landmarks are needed')
        A = np.array([self._plane(world[k]) for k in names]); B = np.array([pts[k] for k in names], float)
        # x = a X - b Y + tx, y = b X + a Y + ty (a similarity: the picture's y runs down, so Y is the world's up negated)
        M = []; rhs = []
        for (X, Y), (x, y) in zip(A, B): M += [[X, -Y, 1, 0], [Y, X, 0, 1]]; rhs += [x, y]
        self.sim = np.linalg.lstsq(np.array(M), np.array(rhs), rcond=None)[0]
        self.scale = float(math.hypot(self.sim[0], self.sim[1]))
        # the thin-plate spline through what is left over
        self.cp = self._simxy(A); self.res = B - self.cp; self.tps = self._tps_fit(self.cp, self.res) if len(names) >= 3 else None
        self.miss = float(np.abs(self.res).max())
    def _plane(self, p): p = np.asarray(p, float); return np.stack([p @ self.R, -(p @ self.U)], -1)
    def _simxy(self, XY):
        a, b, tx, ty = self.sim; X, Y = XY[..., 0], XY[..., 1]
        return np.stack([a * X - b * Y + tx, b * X + a * Y + ty], -1)
    @staticmethod
    def _k(r2): return np.where(r2 > 0, r2 * np.log(np.maximum(r2, 1e-12)) / 2, 0.0)   # r^2 log r
    def _tps_fit(self, c, v):
        n = len(c); K = self._k(((c[:, None, :] - c[None, :, :]) ** 2).sum(-1)); P = np.hstack([np.ones((n, 1)), c])
        L = np.zeros((n + 3, n + 3)); L[:n, :n] = K + np.eye(n) * 1e-6 * self.scale ** 2; L[:n, n:] = P; L[n:, :n] = P.T
        rhs = np.zeros((n + 3, 2)); rhs[:n] = v
        return np.linalg.solve(L, rhs)
    def project(self, p):
        """world points (...,3) -> picture (...,2) pixels"""
        xy = self._simxy(self._plane(p))
        if self.tps is not None:
            c = self.cp; n = len(c); sh = xy.shape; q = xy.reshape(-1, 2)
            K = self._k(((q[:, None, :] - c[None, :, :]) ** 2).sum(-1))
            q = q + K @ self.tps[:n] + self.tps[n] + q @ self.tps[n + 1:]
            xy = q.reshape(sh)
        return xy
    def depth(self, p): return -(np.asarray(p, float) @ self.D)   # larger is nearer the camera
    def sample(self, xy):
        """bilinear; outside the picture -> (colour 0, inside 0)"""
        x, y = xy[..., 0] - 0.5, xy[..., 1] - 0.5
        ok = (x >= 0) & (y >= 0) & (x <= self.W - 1) & (y <= self.H - 1)
        x = np.clip(x, 0, self.W - 1.001); y = np.clip(y, 0, self.H - 1.001); x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); fx = (x - x0)[..., None]; fy = (y - y0)[..., None]
        I = self.img; c = (I[y0, x0] * (1 - fx) + I[y0, x0 + 1] * fx) * (1 - fy) + (I[y0 + 1, x0] * (1 - fx) + I[y0 + 1, x0 + 1] * fx) * fy
        return c[..., :3], ok.astype(np.float32)


def _raster(tri2d, W, H, fn):
    """call fn(t, px, py, bary) for the pixel centres inside each triangle (tri2d (M,3,2) in pixels)"""
    for t in range(len(tri2d)):
        a, b, c = tri2d[t]; x0, x1 = int(max(0, math.floor(min(a[0], b[0], c[0])))), int(min(W - 1, math.ceil(max(a[0], b[0], c[0]))))
        y0, y1 = int(max(0, math.floor(min(a[1], b[1], c[1])))), int(min(H - 1, math.ceil(max(a[1], b[1], c[1]))))
        if x1 < x0 or y1 < y0: continue
        den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-12: continue
        yy, xx = np.mgrid[y0:y1 + 1, x0:x1 + 1]; px = xx + 0.5; py = yy + 0.5
        l1 = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den; l2 = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den; l3 = 1 - l1 - l2
        e = -1e-4; sel = (l1 >= e) & (l2 >= e) & (l3 >= e)
        if sel.any(): fn(t, xx[sel], yy[sel], np.stack([l1[sel], l2[sel], l3[sel]], -1))


def _zbuffer(view, tri_pos, scale=0.5):
    W, H = max(8, int(view.W * scale)), max(8, int(view.H * scale)); Z = np.full((H, W), -np.inf, np.float32)
    t2 = view.project(tri_pos) * scale; dz = view.depth(tri_pos)
    def put(t, xx, yy, bc):
        z = bc @ dz[t]; np.maximum.at(Z, (yy, xx), z.astype(np.float32))
    _raster(t2, W, H, put)
    return Z, scale


# Reinhard's l-alpha-beta (from linear RGB through LMS, logs, decorrelated)
_RGB2LMS = np.array([[0.3811, 0.5783, 0.0402], [0.1967, 0.7244, 0.0782], [0.0241, 0.1288, 0.8444]])
_LMS2LAB = np.diag([1 / math.sqrt(3), 1 / math.sqrt(6), 1 / math.sqrt(2)]) @ np.array([[1, 1, 1], [1, 1, -2], [1, -1, 0]])
def _lin(c): c = np.asarray(c, np.float64); return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def _srgb(c): c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
def to_lab(rgb): return np.log10(np.maximum(_lin(rgb) @ _RGB2LMS.T, 1e-5)) @ _LMS2LAB.T
def from_lab(lab): return _srgb((10 ** (lab @ np.linalg.inv(_LMS2LAB).T)) @ np.linalg.inv(_RGB2LMS).T)
def match_colour(src, ref, spread=0.6):
    """src's colours moved to ref's mean and (by spread, 0..1) its spread - src, ref (N,3) sRGB 0..1. A full spread match would also copy the old skin's blotches' contrast."""
    a, b = to_lab(src), to_lab(ref); ma, sa, mb, sb = a.mean(0), a.std(0) + 1e-6, b.mean(0), b.std(0) + 1e-6
    k = 1 + spread * (sb / sa - 1)
    return from_lab((a - ma) * k + mb)


def blend_face(tex, tri_pos, tri_nrm, tri_uv, tri_head, eyes, views, fwd=(0, -1, 0), up=(0, 0, 1), mask=None, spread=0.6, grow=4, log=print):
    """The skin texture with the face from the photos on it.
    tex (H,W,3) sRGB 0..1 (row 0 = the top: v = 1); tri_pos, tri_nrm (M,3,3); tri_uv (M,3,2) Blender UVs (v up); tri_head (M,3) head weights;
    eyes: two eye centres (any order); views: list of dicts {img (h,w,3) 0..1, kind: 'front' | 'side', side: +1/-1 (the person's left or right in the side
    photo, as the Frame's r), pts: {landmark: (x, y)}} with the landmarks of LANDMARKS[kind] ('eye_a' is the eye on the photo's left).
    Returns (new texture, weight map (H,W) of how much of the photo went in)."""
    S = dict(FACE_MASK, **(mask or {})); Ht, Wt = tex.shape[:2]
    tri_pos = np.asarray(tri_pos, float); tri_nrm = np.asarray(tri_nrm, float); tri_uv = np.asarray(tri_uv, float); tri_head = np.asarray(tri_head, float)
    keep = tri_head.min(1) > 0.3; tp, tn, tu = tri_pos[keep], tri_nrm[keep], tri_uv[keep]
    fr = Frame(eyes[0], eyes[1], fwd, up); pos = tp.reshape(-1, 3); head = tri_head[keep].reshape(-1)
    built = []
    for v in views:
        kind = v['kind']; sg = float(v.get('side', 1)); L = mesh_landmarks(pos, head, fr, sg)
        if kind == 'front':
            D = -fr.f; R = np.cross(D, fr.up); ea, eb = sorted([np.asarray(e, float) for e in eyes], key=lambda e: e @ R)
            world = dict(eye_a=ea, eye_b=eb, nose=L['nose'], mouth=L['mouth'], chin=L['chin'])
        else:
            D = -sg * fr.r; world = dict(eye=L['eye'], nose=L['nose'], mouth=L['corner'], chin=L['chin'], ear=L['ear'])
        V = View(v['img'], D, fr.up, world, v['pts']); V.kind = kind; V.sg = sg
        V.Z, V.zs = _zbuffer(V, tp)
        log('face_project: %s photo, %.1f px per cm, landmarks off by at most %.1f px before the warp' % (kind, V.scale / 100, V.miss))
        built.append(V)
    out = tex.astype(np.float64).copy(); acc = np.zeros((Ht, Wt, 3)); wsum = np.zeros((Ht, Wt)); region = np.zeros((Ht, Wt)); cover = np.zeros((Ht, Wt), bool)
    tuv = np.stack([tu[..., 0] * Wt, (1 - tu[..., 1]) * Ht], -1)
    tol = 0.006 * fr.d / 0.064   # (about 6 mm at a usual eye distance)
    def put(t, xx, yy, bc):
        p = bc @ tp[t]; n = _n(bc @ tn[t]); s, u, w = fr.local(p)
        reg = (1 - _smooth(S['top'], S['top'] + S['feather'], u)) * _smooth(-S['chin'] - S['feather'], -S['chin'], u)
        lr = np.hypot((np.abs(s) - 0.5) / S['lid'][0], u / S['lid'][1]); reg = reg * np.where(w > -0.6, _smooth(1.0, 1.6, lr), 1.0)
        cover[yy, xx] = True
        for V in built:
            if V.kind == 'front': m = reg * (1 - _smooth(S['side'], S['side'] + S['feather'], np.abs(s)))
            else: m = reg * _smooth(0.25, 0.6, s * V.sg) * _smooth(-S['back'] - S['feather'], -S['back'], w)
            if not m.any(): continue
            xy = V.project(p); col, ok = V.sample(xy)
            zx = np.clip((xy[:, 0] * V.zs).astype(int), 0, V.Z.shape[1] - 1); zy = np.clip((xy[:, 1] * V.zs).astype(int), 0, V.Z.shape[0] - 1)
            vis = V.depth(p) >= V.Z[zy, zx] - tol
            wt = m * ok * vis * np.clip(n @ -V.D, 0, 1) ** 2
            np.add.at(acc, (yy, xx), col * wt[:, None]); np.add.at(wsum, (yy, xx), wt); np.maximum.at(region, (yy, xx), m)
    _raster(tuv, Wt, Ht, put)
    have = wsum > 1e-4; photo = np.zeros_like(acc); photo[have] = acc[have] / wsum[have][:, None]
    alpha = np.where(have, _smooth(0.0, 0.3, wsum) * region, 0.0)
    core = alpha > 0.5
    if core.sum() > 50: photo[have] = match_colour(photo[have], tex[have].astype(np.float64), spread)
    out = out * (1 - alpha[..., None]) + photo * alpha[..., None]
    return grow_change(tex, out, cover, grow), alpha


def grow_change(tex, out, cover, n):
    """out's change from tex, carried n texels past the covered texels into the uncovered ones (the gutters between UV islands)"""
    delta = np.asarray(out, np.float64) - tex; done = cover.copy(); Ht, Wt = cover.shape
    for _ in range(n):
        acc = np.zeros_like(delta); cnt = np.zeros((Ht, Wt))
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            sh = np.roll(np.roll(done, dy, 0), dx, 1); acc += np.roll(np.roll(delta, dy, 0), dx, 1) * sh[..., None]; cnt += sh
        new = (~done) & (cnt > 0); delta[new] = acc[new] / cnt[new][:, None]; done |= new
    return np.clip(tex + delta, 0, 1)


def load_views(folder, eye_check=None):
    """a face folder: face.json {"front": {"image": "front.png", "pts": {...}}, "side": {"image": "side.png", "side": "left", "pts": {...}}, "px": 2048, "spread": 0.6}
    ("side": "left" means the photo shows the person's left side). Returns (views, options)."""
    from PIL import Image
    cfg = json.load(open(os.path.join(folder, 'face.json')))
    views = []
    for kind in ('front', 'side'):
        c = cfg.get(kind)
        if not c: continue
        img = np.asarray(Image.open(os.path.join(folder, c['image'])).convert('RGB'), np.float32) / 255.0
        missing = [k for k in LANDMARKS[kind] if k not in c['pts']]
        if missing: raise ValueError('face_project: %s photo is missing landmarks %s' % (kind, ', '.join(missing)))
        views.append(dict(img=img, kind=kind, side=1 if c.get('side', 'left') == 'left' else -1, pts={k: tuple(v) for k, v in c['pts'].items()}))
    if not views or views[0]['kind'] != 'front': raise ValueError('face_project: a front photo is needed')
    return views, {k: v for k, v in cfg.items() if k not in ('front', 'side')}
