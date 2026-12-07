"""Baked lighting for the station halls (how games light static interiors: the light is worked out once, offline, with real
bounces and soft shadows, and stored in a texture the runtime multiplies in).

bake_lightmap(objs, fixtures, png_path) gives every object a second UV map 'lm' (TEXCOORD_1 in the glTF) packed into one
shared atlas, puts a Cycles area light in each ceiling fitting, bakes the diffuse light arriving at every surface (direct +
indirect, no surface colour: the runtime supplies that) and writes it as an sRGB-encoded PNG. The return value is the
factor that turns a decoded texel back into the baked level, normalised so a typical lit platform floor reads ~1.

Run from assets_station.py (build_hall), Blender frame (Z up).
"""
import bpy, os, math
import numpy as np

STRIP_W = 40.0     # W, one twin-tube ceiling strip (0.16 x 2.1 m)
LAMP_W = 4.0       # W, a small warm downlight (6 W and a deep amber made orange halos round each one on the vault - graphics review r0)
STRIP_RGB = (0.93, 0.96, 1.0)
LAMP_RGB = (1.0, 0.9, 0.78)


def _uv_explicit(objs, uvname):
    """make every texture/normal-map node read the first UV map by name, so switching the active map to 'lm' for the bake
    does not re-map the surface textures (they still colour the bounce light)"""
    seen = set()
    for o in objs:
        for slot in o.material_slots:
            m = slot.material
            if not m or m.name in seen or not m.use_nodes: continue
            seen.add(m.name)
            nt = m.node_tree
            for n in list(nt.nodes):
                if n.type == 'TEX_IMAGE' and not n.inputs['Vector'].is_linked:
                    u = nt.nodes.new('ShaderNodeUVMap'); u.uv_map = uvname; u.name = '_bk_uv'
                    nt.links.new(u.outputs['UV'], n.inputs['Vector'])
                elif n.type == 'NORMAL_MAP' and not n.uv_map:
                    n.uv_map = uvname


DECAL = ('bandmat_', 'advert_atlas', 'art_', 'board_', 'dirsign_', 'stencil_', 'route_map')


def _decals_see_through(objs):
    """The name bands, posters, murals and stencils lie flat on the walls and the runtime moves several of them (hall.js
    fixHallSigns: the bands drop onto the dado, posters are stood in the poster zone). Where they were at bake time they shadowed
    the wall right behind them, which then showed as dark strips. For the bake their surfaces let shadow and bounce rays through.
    Returns [(material, original socket)] to put back."""
    undo, seen = [], set()
    for o in objs:
        for slot in o.material_slots:
            m = slot.material
            if not m or m.name in seen or not m.use_nodes or not m.name.startswith(DECAL): continue
            seen.add(m.name); nt = m.node_tree
            out = next((n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'), None)
            if not out or not out.inputs['Surface'].is_linked: continue
            src = out.inputs['Surface'].links[0].from_socket
            lp = nt.nodes.new('ShaderNodeLightPath'); lp.name = '_bk_lp'
            mx = nt.nodes.new('ShaderNodeMath'); mx.name = '_bk_max'; mx.operation = 'MAXIMUM'
            tr = nt.nodes.new('ShaderNodeBsdfTransparent'); tr.name = '_bk_tr'
            ms = nt.nodes.new('ShaderNodeMixShader'); ms.name = '_bk_mix'
            nt.links.new(lp.outputs['Is Shadow Ray'], mx.inputs[0]); nt.links.new(lp.outputs['Is Diffuse Ray'], mx.inputs[1])
            nt.links.new(mx.outputs[0], ms.inputs['Fac']); nt.links.new(src, ms.inputs[1]); nt.links.new(tr.outputs[0], ms.inputs[2])
            nt.links.new(ms.outputs[0], out.inputs['Surface'])
            undo.append((m, src))
    return undo


def _smooth(rgb, cov, sigma=1.4):
    """noise-reducing blur inside the baked islands only (normalised convolution: empty texels neither count nor receive)"""
    r = int(math.ceil(sigma * 3)); x = np.arange(-r, r + 1, dtype=np.float32); k = np.exp(-x * x / (2 * sigma * sigma)); k /= k.sum()
    w = cov.astype(np.float32)
    def conv(a):
        for ax in (0, 1):
            pad = [(0, 0)] * a.ndim; pad[ax] = (r, r); ap = np.pad(a, pad, mode='edge'); acc = np.zeros_like(a)
            for i, kv in enumerate(k):
                sl = [slice(None)] * a.ndim; sl[ax] = slice(i, i + a.shape[ax]); acc += kv * ap[tuple(sl)]
            a = acc
        return a
    num = conv(rgb * w[..., None]); den = conv(w)[..., None]
    return np.where(cov[..., None], num / np.maximum(den, 1e-6), rgb)


def _fill_empty(rgb, cov):
    """pull-push: every texel outside the islands takes the colour of the islands near it. The background was black, and a mip level
    (seen from a few metres) averages an island with what surrounds it, so thin islands (poles, rails) went dark from a distance."""
    levels = [(rgb * cov[..., None], cov.astype(np.float32))]
    while min(levels[-1][1].shape) > 1:
        c, w = levels[-1]; h, wd = (c.shape[0] // 2) * 2, (c.shape[1] // 2) * 2
        c2 = c[:h:2, :wd:2] + c[1:h:2, :wd:2] + c[:h:2, 1:wd:2] + c[1:h:2, 1:wd:2]
        w2 = w[:h:2, :wd:2] + w[1:h:2, :wd:2] + w[:h:2, 1:wd:2] + w[1:h:2, 1:wd:2]
        levels.append((c2, w2))
    col = levels[-1][0] / np.maximum(levels[-1][1], 1e-6)[..., None]
    for c, w in reversed(levels[:-1]):
        up = np.repeat(np.repeat(col, 2, 0), 2, 1)
        up = np.pad(up, ((0, c.shape[0] - up.shape[0]), (0, c.shape[1] - up.shape[1]), (0, 0)), mode='edge')
        own = c / np.maximum(w, 1e-6)[..., None]
        col = np.where((w > 0)[..., None], own, up)
    return np.where(cov[..., None], rgb, col)


def _cleanup_nodes(objs, undo=()):
    for m, src in undo:
        out = next((n for n in m.node_tree.nodes if n.type == 'OUTPUT_MATERIAL'), None)
        if out: m.node_tree.links.new(src, out.inputs['Surface'])
    for o in objs:
        for slot in o.material_slots:
            m = slot.material
            if not m or not m.use_nodes: continue
            for n in list(m.node_tree.nodes):
                if n.name.startswith('_bk_'): m.node_tree.nodes.remove(n)


def _face_inward(objs, views):
    """The hall's shell is double-sided and many faces point AWAY from where anyone stands; Cycles bakes the side the normal
    faces, so those came out black. A face's side is 'seen' when a straight line from just off that side reaches one of the
    viewpoints (eye height along the platforms, cab height along the tracks). Faces seen more from the back are flipped for
    the bake. Returns the flipped (object, polygon index) list so they can be put back."""
    import bmesh
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    bm = bmesh.new()
    for o in objs:
        me = o.data.copy(); me.transform(o.matrix_world); bm.from_mesh(me); bpy.data.meshes.remove(me)
    tree = BVHTree.FromBMesh(bm); bm.free()
    V = [Vector(v) for v in views]
    def seen(c, n):
        p0 = c + n * 0.004; k = 0
        for v in V:
            d = v - p0; L = d.length
            if L < 1e-3 or d.dot(n) <= 0: continue
            if tree.ray_cast(p0, d / L, L - 0.01)[0] is None:
                k += 1
                if k >= 6: break
        return k
    flips = []
    for o in objs:
        mw = o.matrix_world; mr = mw.to_3x3().inverted().transposed()
        for p in o.data.polygons:
            c = mw @ p.center; n = (mr @ p.normal).normalized()
            f = seen(c, n)
            if f >= 6: continue
            if seen(c, -n) > f: flips.append((o, p.index))
    for o, i in flips: o.data.polygons[i].flip()
    for o in objs: o.data.update()
    return flips


def bake_lightmap(objs, fixtures, png_path, views, size=2048, samples=96, margin=8, weld=False, pack_margin=None, fill=False):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'; sc.cycles.samples = samples
    try: sc.cycles.use_denoising = False
    except Exception: pass
    sc.cycles.max_bounces = 6; sc.cycles.diffuse_bounces = 4; sc.cycles.glossy_bounces = 2; sc.cycles.transparent_max_bounces = 8
    if sc.world is None: sc.world = bpy.data.worlds.new('bake_world')
    sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes.get('Background')
    if bg: bg.inputs['Strength'].default_value = 0.0
    # ---- lights in the fittings (area lights face -Z by default: down)
    made = []
    for (x, y, z, kind) in fixtures:
        if kind == 'strip':
            ld = bpy.data.lights.new('bk_strip', 'AREA'); ld.shape = 'RECTANGLE'; ld.size = 0.16; ld.size_y = 2.1; ld.energy = STRIP_W; ld.color = STRIP_RGB
        elif isinstance(kind, tuple):          # ('area', size x, size y, W, rgb): any other rectangular fitting (the train's ceiling strips)
            _, sx, sy, w, rgb = kind
            ld = bpy.data.lights.new('bk_area', 'AREA'); ld.shape = 'RECTANGLE'; ld.size = sx; ld.size_y = sy; ld.energy = w; ld.color = rgb
        else:
            ld = bpy.data.lights.new('bk_lamp', 'AREA'); ld.shape = 'DISK'; ld.size = 0.14; ld.energy = LAMP_W; ld.color = LAMP_RGB
        o = bpy.data.objects.new(ld.name, ld); sc.collection.objects.link(o); o.location = (x, y, z - 0.01); made.append(o)
    # ---- weld: a model built strip by strip (the train) is thousands of loose pieces, each its own UV island with its own margin, and the margins
    # ate the atlas. Joining coincident vertices first (flat shading, so nothing renders differently) gives the unwrap whole surfaces to work with.
    if weld:
        import bmesh
        for o in objs:
            bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bm.to_mesh(o.data); bm.free(); o.data.update()
    # ---- second UV map, one atlas for all the hall's objects
    uv0 = {}
    for o in objs:
        me = o.data
        uv0[o.name] = me.uv_layers[0].name
        lm = me.uv_layers.get('lm') or me.uv_layers.new(name='lm')
        me.uv_layers.active = lm
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(50), island_margin=0.0, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.uv.pack_islands(margin=(pack_margin if pack_margin is not None else margin) / size * 1.5, rotate=True, scale=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    # ---- bake target
    img = bpy.data.images.new('bk_lightmap', size, size, alpha=True, float_buffer=True)
    _uv_explicit(objs, uv0[objs[0].name])
    seen = set()
    for o in objs:
        for slot in o.material_slots:
            m = slot.material
            if not m or m.name in seen: continue
            seen.add(m.name); m.use_nodes = True
            n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.name = '_bk_target'; n.image = img
            u = m.node_tree.nodes.new('ShaderNodeUVMap'); u.name = '_bk_tuv'; u.uv_map = 'lm'
            m.node_tree.links.new(u.outputs['UV'], n.inputs['Vector'])
            m.node_tree.nodes.active = n
    for o in objs:
        o.data.uv_layers.active = o.data.uv_layers['lm']
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    decals = _decals_see_through(objs)
    flips = _face_inward(objs, views)
    print(f'bake: {len(flips)} faces turned to face into the hall for the bake')
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=margin, use_clear=True, target='IMAGE_TEXTURES')
    for o, i in flips: o.data.polygons[i].flip()
    for o in objs: o.data.update()
    # ---- back to the export state: surface UVs first and active, bake nodes and lights gone
    for o in objs:
        me = o.data; me.uv_layers.active = me.uv_layers[uv0[o.name]]
        try: me.uv_layers[uv0[o.name]].active_render = True
        except Exception: pass
    _cleanup_nodes(objs, decals)
    for o in made:
        ld = o.data; bpy.data.objects.remove(o); bpy.data.lights.remove(ld)
    # ---- encode: normalise so the median lit texel is ~0.45 before the sRGB curve (headroom for the bright patches under the lamps)
    px = np.array(img.pixels[:], dtype=np.float32).reshape(size, size, 4)
    rgb = px[..., :3]; cov = px[..., 3] > 0.5
    rgb = _smooth(rgb, cov)
    if fill: rgb = _fill_empty(rgb, cov)
    lum = rgb[cov].mean(axis=1) if cov.any() else np.array([1.0])
    med = float(np.median(lum[lum > 1e-4])) if (lum > 1e-4).any() else 1.0
    k = 0.45 / med
    v = np.clip(rgb * k, 0, 1)
    enc = np.where(v <= 0.0031308, v * 12.92, 1.055 * np.power(v, 1 / 2.4) - 0.055)
    out = (np.clip(enc, 0, 1) * 255 + 0.5).astype(np.uint8)[::-1]      # Blender rows run bottom-up
    from PIL import Image
    im = Image.fromarray(out, 'RGB')
    if png_path.lower().endswith('.jpg'): im.save(png_path, quality=90, subsampling=0, optimize=True)
    else: im.save(png_path, optimize=True)
    bpy.data.images.remove(img)
    return 1.0 / k, med
