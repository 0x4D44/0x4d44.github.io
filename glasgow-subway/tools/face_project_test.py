"""Tests for tools/face_project.py.  Run:  python3 -I tools/face_project_test.py   (numpy + PIL; no Blender)"""
import math, os, sys, unittest
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import face_project as FP

R0, C0 = 0.09, np.array([0.0, 0.0, 1.6])   # a 'head': a sphere at head height, its face to -Y (MakeHuman's front)

def ball(nu=48, nv=32):
    """triangles of a lat-long sphere: positions, normals, UVs (u round, v up), head weights"""
    th = np.linspace(0, 2 * math.pi, nu + 1); ph = np.linspace(0, math.pi, nv + 1)
    def P(i, j): return C0 + R0 * np.array([math.sin(ph[j]) * math.cos(th[i]), math.sin(ph[j]) * math.sin(th[i]), math.cos(ph[j])])
    tp, tu = [], []
    for i in range(nu):
        for j in range(nv):
            q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]; uv = [(th[a] / (2 * math.pi), 1 - ph[b] / math.pi) for a, b in q]; ps = [P(a, b) for a, b in q]
            for k in ((0, 2, 1), (0, 3, 2)): tp.append([ps[x] for x in k]); tu.append([uv[x] for x in k])
    tp = np.array(tp); tn = (tp - C0) / R0; return tp, tn, np.array(tu), np.ones(tp.shape[:2])

EYES = [C0 + np.array([s * 0.032, -0.083, 0.02]) for s in (-1, 1)]
SCALE = 2500.0   # px per metre in the synthetic photo

def front_photo(W=400, H=400, shift=(0, 0)):
    """a front photo of the ball: a camera looking along +Y, so the picture's x is the world's x (the person's left, on the right), y is down.
    Its colour: red rises left to right - so a texel's red says where across the photo it was taken from."""
    yy, xx = np.mgrid[0:H, 0:W]; img = np.stack([0.2 + 0.6 * xx / W, np.full((H, W), 0.45), np.full((H, W), 0.4)], -1).astype(np.float32)
    def px(p): return (W / 2 + (p[0] - C0[0]) * SCALE + shift[0], H / 2 - (p[2] - C0[2]) * SCALE + shift[1])
    return img, px

def frame(): return FP.Frame(EYES[0], EYES[1], (0, -1, 0), (0, 0, 1))

class FaceProject(unittest.TestCase):
    def test_landmarks_on_the_ball(self):
        tp, tn, tu, th = ball(); fr = frame(); L = FP.mesh_landmarks(tp.reshape(-1, 3), th.reshape(-1), fr)
        s, u, w = fr.local(L['nose']); self.assertLess(abs(s), 0.18); self.assertGreater(w, 0)
        self.assertLess(fr.local(L['chin'])[1], fr.local(L['mouth'])[1]); self.assertLess(fr.local(L['mouth'])[1], fr.local(L['nose'])[1])
        self.assertGreater(fr.local(L['ear'])[0], 1.0)   # (r is the person's left: +x here)

    def test_camera_fit_and_warp(self):
        tp, tn, tu, th = ball(); fr = frame(); L = FP.mesh_landmarks(tp.reshape(-1, 3), th.reshape(-1), fr)
        img, px = front_photo(); ea, eb = sorted(EYES, key=lambda e: e[0])
        world = dict(eye_a=ea, eye_b=eb, nose=L['nose'], mouth=L['mouth'], chin=L['chin'])
        pts = {k: px(v) for k, v in world.items()}
        V = FP.View(img, (0, 1, 0), (0, 0, 1), world, pts)
        self.assertLess(V.miss, 0.5, 'a true orthographic photo fits a similarity exactly'); self.assertAlmostEqual(V.scale, SCALE, delta=SCALE * 0.01)
        # a photo whose face is not the mesh's: the mouth 6 px lower. The warp puts it there, and the eyes stay
        pts2 = dict(pts); pts2['mouth'] = (pts['mouth'][0], pts['mouth'][1] + 6)
        V2 = FP.View(img, (0, 1, 0), (0, 0, 1), world, pts2)
        for k in world: self.assertLess(np.abs(V2.project(world[k]) - np.array(pts2[k])).max(), 0.3, k)

    def test_the_face_goes_on_and_the_back_stays(self):
        tp, tn, tu, th = ball(); fr = frame(); L = FP.mesh_landmarks(tp.reshape(-1, 3), th.reshape(-1), fr)
        img, px = front_photo(); ea, eb = sorted(EYES, key=lambda e: e[0])
        pts = {k: px(v) for k, v in dict(eye_a=ea, eye_b=eb, nose=L['nose'], mouth=L['mouth'], chin=L['chin']).items()}
        W = H = 256; tex = np.full((H, W, 3), 0.6, np.float32); tex[..., 1] = 0.45
        out, alpha = FP.blend_face(tex, tp, tn, tu, th, EYES, [dict(img=img, kind='front', pts=pts)], log=lambda *a: None)
        # the front (u = 0.75: -Y; v = 0.5: the equator) took the photo; the back (u = 0.25) did not
        self.assertGreater(alpha[H // 2, int(0.75 * W)], 0.9); self.assertEqual(float(alpha[H // 2, int(0.25 * W)]), 0.0)
        self.assertTrue(np.allclose(out[H // 2, int(0.25 * W)], tex[H // 2, int(0.25 * W)]))
        # where each texel's colour came from: its red follows the texel's world x
        ys, xs = np.nonzero(alpha > 0.95); lon = (xs + 0.5) / W * 2 * math.pi; lat = math.pi * ((ys + 0.5) / H)
        wx = np.sin(lat) * np.cos(lon); r = out[ys, xs, 0]
        self.assertGreater(len(xs), 100); rank = lambda a: np.argsort(np.argsort(a)); self.assertGreater(np.corrcoef(rank(wx), rank(r))[0, 1], 0.98)   # (in order: the colour match is not linear)

    def test_the_side_photo_reaches_past_the_front(self):
        tp, tn, tu, th = ball(); fr = frame(); L = FP.mesh_landmarks(tp.reshape(-1, 3), th.reshape(-1), fr, 1)
        img, px = front_photo(); ea, eb = sorted(EYES, key=lambda e: e[0])
        fpts = {k: px(v) for k, v in dict(eye_a=ea, eye_b=eb, nose=L['nose'], mouth=L['mouth'], chin=L['chin']).items()}
        # the person's left side (+x): a camera looking along -x, so the picture's x runs to the back of the head (+y)
        W = H = 400; side = np.full((H, W, 3), 0.5, np.float32); spx = lambda p: (W / 2 + p[1] * SCALE, H / 2 - (p[2] - C0[2]) * SCALE)
        spts = {k: spx(v) for k, v in dict(eye=L['eye'], nose=L['nose'], mouth=L['corner'], chin=L['chin'], ear=L['ear']).items()}
        T = 128; tex = np.full((T, T, 3), 0.6, np.float32); x = int(0.97 * T)   # (u 0.97: just round from +x toward the face, -y)
        _, a1 = FP.blend_face(tex, tp, tn, tu, th, EYES, [dict(img=img, kind='front', pts=fpts)], log=lambda *a: None)
        _, a2 = FP.blend_face(tex, tp, tn, tu, th, EYES, [dict(img=img, kind='front', pts=fpts), dict(img=side, kind='side', side=1, pts=spts)], log=lambda *a: None)
        self.assertLess(a1[T // 2, x], 0.05); self.assertGreater(a2[T // 2, x], 0.5)
        o = int(0.53 * T); self.assertEqual(float(a2[T // 2, o]), float(a1[T // 2, o]))   # (the right side, round from -x: as the front photo left it)

    def test_the_lids_keep_their_own(self):
        tp, tn, tu, th = ball(); fr = frame(); L = FP.mesh_landmarks(tp.reshape(-1, 3), th.reshape(-1), fr)
        img, px = front_photo(); ea, eb = sorted(EYES, key=lambda e: e[0])
        pts = {k: px(v) for k, v in dict(eye_a=ea, eye_b=eb, nose=L['nose'], mouth=L['mouth'], chin=L['chin']).items()}
        T = 256; _, alpha = FP.blend_face(np.full((T, T, 3), 0.6), tp, tn, tu, th, EYES, [dict(img=img, kind='front', pts=pts)], log=lambda *a: None)
        def at(p):   # the texel under a point of the ball
            q = (p - C0) / np.linalg.norm(p - C0); lon = math.atan2(q[1], q[0]) % (2 * math.pi); lat = math.acos(q[2])
            return alpha[int(lat / math.pi * T), int(lon / (2 * math.pi) * T)]
        self.assertLess(at(fr.at(0.5, 0, 0)), 0.05); self.assertGreater(at(fr.at(0, -0.6, 0.3)), 0.9)   # (an eye: its own; the nose: the photo's)

    def test_colour_match(self):
        rng = np.random.default_rng(1); src = np.clip(rng.normal([0.3, 0.5, 0.7], 0.05, (500, 3)), 0, 1); ref = np.clip(rng.normal([0.75, 0.55, 0.45], 0.03, (500, 3)), 0, 1)
        m = FP.match_colour(src, ref, spread=1.0)
        self.assertLess(np.abs(FP.to_lab(m).mean(0) - FP.to_lab(ref).mean(0)).max(), 0.01)

    def test_grown_past_the_island(self):
        tex = np.zeros((20, 20, 3)); cover = np.zeros((20, 20), bool); cover[8:12, 8:12] = True; out = tex.copy(); out[cover] = 1.0
        g = FP.grow_change(tex, out, cover, 3)
        self.assertEqual(g[10, 14, 0], 1.0); self.assertEqual(g[10, 15, 0], 0.0); self.assertEqual(g[0, 0, 0], 0.0)

    def test_too_few_landmarks_on_the_mesh(self):
        tp = np.array([[[0, -0.09, 1.6], [0.01, -0.09, 1.6], [0, -0.09, 1.61]]]); tn = np.tile([0, -1, 0], (1, 3, 1)).astype(float); tu = np.array([[[0.4, 0.4], [0.6, 0.4], [0.4, 0.6]]])
        V = dict(img=np.ones((50, 50, 3), np.float32), kind='front', pts={'eye_a': (10, 10), 'eye_b': (40, 10)})
        self.assertRaises(ValueError, FP.blend_face, np.zeros((64, 64, 3)), tp, tn, tu, np.ones((1, 3)), EYES, [V], log=lambda *a: None)   # (no nose on one triangle: said so, not guessed)

if __name__ == '__main__':
    unittest.main()
