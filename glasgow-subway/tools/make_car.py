"""Builds models/car.glb, the street's parked hatchback, in Blender (run with the bpy module:
   python -I tools/make_car.py models/car.glb).

The street's cars were built in code from extruded outlines and boxes, and every blind review called them
"low-poly boxes" (r104 - r110). This one is modelled: a side profile extruded, bevelled and smoothed with a
subdivision surface, wheel arches cut by boolean, a glasshouse narrowing over the waist with the glass inset in
its sides, front and back, spoked alloys in profiled tyres, and lamps, plates, mirrors and handles.
Length 4.1 m along +x (the front), width 1.78 m along z, standing on y = 0 (glTF is Y-up).
Materials by name, which the street recolours or keeps: mat_carpaint (per car), mat_carglass, car_tyre,
car_rim, car_trim, car_lampF, car_lampR, car_lampA, car_plateF, car_plateR."""
import sys, math
import bpy, bmesh

out = sys.argv[-1] if sys.argv[-1].endswith('.glb') else 'car.glb'
L, W = 4.1, 1.78
bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene


def mat(name, rgb, rough=0.5, metal=0.0, emit=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = 1.0
    return m


M = {k: mat(*v) for k, v in {
    'paint': ('mat_carpaint', (0.3, 0.05, 0.05), 0.3, 0.5), 'glass': ('mat_carglass', (0.02, 0.025, 0.03), 0.06, 0.6),
    'tyre': ('car_tyre', (0.02, 0.02, 0.02), 0.9), 'rim': ('car_rim', (0.55, 0.56, 0.58), 0.3, 0.9),
    'trim': ('car_trim', (0.015, 0.015, 0.017), 0.6), 'lampF': ('car_lampF', (0.85, 0.85, 0.8), 0.15, 0.0, (0.15, 0.15, 0.13)),
    'lampR': ('car_lampR', (0.45, 0.02, 0.02), 0.25, 0.0, (0.25, 0.01, 0.01)), 'lampA': ('car_lampA', (0.7, 0.3, 0.02), 0.3, 0.0, (0.15, 0.06, 0.0)),
    'plateF': ('car_plateF', (0.85, 0.85, 0.83), 0.5), 'plateR': ('car_plateR', (0.85, 0.65, 0.05), 0.5)}.items()}


def link(ob):
    scn.collection.objects.link(ob); return ob


def prism(name, pts, width, m, taper=None):
    """an outline (x, y) extruded across z, as a closed mesh; taper(y) narrows the half-width with height"""
    bm = bmesh.new(); n = len(pts); ring = []
    for s in (-1, 1):
        ring.append([bm.verts.new((x, y, s * width / 2 * (taper(y) if taper else 1))) for x, y in pts])
    bm.faces.new(ring[0][::-1]); bm.faces.new(ring[1])
    for i in range(n):
        j = (i + 1) % n; bm.faces.new((ring[0][i], ring[0][j], ring[1][j], ring[1][i]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = link(bpy.data.objects.new(name, me)); me.materials.append(m); return ob


def apply_mods(ob):
    bpy.context.view_layer.objects.active = ob
    for md in list(ob.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)


def smooth(ob, bevel=0.06, segs=3, sub=1, ang=40):
    b = ob.modifiers.new('bev', 'BEVEL'); b.width = bevel; b.segments = segs; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(ang)
    if sub: s = ob.modifiers.new('sub', 'SUBSURF'); s.levels = sub; s.render_levels = sub
    apply_mods(ob)
    for p in ob.data.polygons: p.use_smooth = True


# body: the lower shell, bonnet to tail, sills to waist
prof = [(-0.5, 0.28), (0.5, 0.28), (0.505, 0.5), (0.495, 0.62), (0.47, 0.74), (0.4, 0.82), (0.22, 0.9), (-0.3, 0.93), (-0.46, 0.92), (-0.5, 0.8), (-0.505, 0.55)]
body = prism('body', [(x * L, y) for x, y in prof], W, M['paint'], taper=lambda y: 1 - 0.05 * max(0, (y - 0.7) / 0.25))
smooth(body, 0.09, 4, 1)
# plan-view rounding of the ends
for v in body.data.vertices:
    u = min(1, abs(v.co.x) / (L / 2 + 0.05)); v.co.z *= 1 - 0.09 * u ** 4
for sx in (-1, 1):   # wheel arches
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.4, depth=W + 0.4, location=(sx * L * 0.33, 0.31, 0))
    cut = bpy.context.active_object; bo = body.modifiers.new('arch', 'BOOLEAN'); bo.object = cut; bo.operation = 'DIFFERENCE'
    apply_mods(body); bpy.data.objects.remove(cut)
# arch liners
for sx in (-1, 1):
    for sz in (-1, 1):
        bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.395, depth=0.22, location=(sx * L * 0.33, 0.31, sz * (W / 2 - 0.12)))
        lin = bpy.context.active_object; lin.data.materials.append(M['trim'])
        bm = bmesh.new(); bm.from_mesh(lin.data)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if abs(f.normal.z) > 0.9 or f.calc_center_median().y < -0.02], context='FACES'); bmesh.ops.reverse_faces(bm, faces=bm.faces[:])   # the upper half only: a full ring hung below the sill
        bm.to_mesh(lin.data); bm.free()

# glasshouse: body-coloured pillars and roof, the glass inset in its sides, screen and tailgate
gh = [(0.2, 0.9), (0.03, 1.36), (-0.2, 1.4), (-0.36, 1.34), (-0.44, 0.92)]
cab = prism('cab', [(x * L, y) for x, y in gh], W * 0.9, M['paint'], taper=lambda y: 1 - 0.17 * max(0, (y - 0.9) / 0.5))
bm = bmesh.new(); bm.from_mesh(cab.data); bm.normal_update()
cab.data.materials.append(M['glass'])
win = [f for f in bm.faces if f.normal.y < 0.9 and f.calc_area() > 0.15]   # sides, screen, back light: not the roof or base
res = bmesh.ops.inset_individual(bm, faces=win, thickness=0.07, depth=-0.015)
for f in win: f.material_index = 1
bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.y < -0.9], context='FACES')
bm.to_mesh(cab.data); bm.free()
b = cab.modifiers.new('bev', 'BEVEL'); b.width = 0.03; b.segments = 2; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(35); apply_mods(cab)
for p in cab.data.polygons: p.use_smooth = True
# B-pillar
for sz in (-1, 1):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(-0.04 * L, 1.13, sz * W * 0.42)); bp = bpy.context.active_object
    bp.scale = (0.07, 0.42, 0.03); bp.rotation_euler = (sz * 0.17, 0, 0.05); bp.data.materials.append(M['trim']); apply_mods(bp)
    bpy.ops.object.transform_apply(scale=True, rotation=True)


def box(name, size, loc, m, bev=0.01):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.active_object; o.name = name
    o.scale = size; bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m)
    if bev: smooth(o, bev, 2, 0, 30)
    return o


X = L / 2
for sz in (-1, 1):
    box('lampF', (0.06, 0.12, 0.36), (X - 0.02, 0.68, sz * 0.58), M['lampF'], 0.02)
    box('lampR', (0.05, 0.16, 0.3), (-X + 0.0, 0.76, sz * 0.62), M['lampR'], 0.02)
    box('lampA', (0.04, 0.05, 0.12), (-X + 0.0, 0.63, sz * 0.64), M['lampA'], 0.01)
    box('mirror', (0.12, 0.1, 0.16), (0.17 * L, 0.98, sz * (W / 2 + 0.06)), M['paint'], 0.03)
    for fx in (0.05, -0.27): box('handle', (0.13, 0.025, 0.025), (fx * L, 0.82, sz * (W / 2 - 0.005)), M['trim'], 0.008)
    box('rub', (L * 0.62, 0.05, 0.02), (0, 0.5, sz * (W / 2 - 0.01)), M['trim'], 0.008)
box('grille', (0.04, 0.14, 0.7), (X + 0.01, 0.52, 0), M['trim'], 0.01)
box('plateF', (0.02, 0.11, 0.52), (X + 0.035, 0.4, 0), M['plateF'], 0)
box('plateR', (0.02, 0.11, 0.52), (-X - 0.025, 0.55, 0), M['plateR'], 0)
for sx in (-1, 1): box('bumper', (0.16, 0.14, W * 0.9), (sx * (X - 0.03), 0.36, 0), M['trim'], 0.04)
# the detail a parked car is read by (blind reviews r132 - r134: "simple low-detail shells", "flat wheels"): door shut lines down
# each side, the bonnet's shut line, wipers at the foot of the screen, an exhaust tail pipe, side repeaters
for sz in (-1, 1):
    zs = sz * (W / 2 - 0.004)
    for fx in (0.205, -0.045, -0.31):
        box('shut', (0.008, 0.56, 0.012), (fx * L, 0.62, zs), M['trim'], 0)
    box('shutsill', (L * 0.52, 0.008, 0.012), (-0.05 * L, 0.335, zs), M['trim'], 0)
    box('repeater', (0.07, 0.025, 0.012), (0.3 * L, 0.7, sz * (W / 2 + 0.002)), M['lampA'], 0.005)
for sz in (-1, 1):
    box('bonnetshut', (0.012, 0.008, W * 0.78), (0.33 * L, 0.875, 0), M['trim'], 0) if sz > 0 else None
for k, zz in enumerate((-0.32, 0.18)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0.205 * L, 0.935, zz)); wp = bpy.context.active_object
    wp.scale = (0.025, 0.018, 0.5); wp.rotation_euler = (0, 0.32, 0); bpy.ops.object.transform_apply(scale=True, rotation=True); wp.data.materials.append(M['trim'])
# the tail (blind review r134: the car seen from behind was flat lamp boxes on a blank tailgate): reversing lamps beside the
# tail lamps, a high-level brake lamp and wiper on the back light, the tailgate's shut lines, its handle and a badge
for sz in (-1, 1):
    box('lampRev', (0.05, 0.07, 0.1), (-X + 0.005, 0.76, sz * 0.4), M['lampF'], 0.01)
    box('tgshut', (0.012, 0.5, 0.008), (-X + 0.004, 0.68, sz * 0.72), M['trim'], 0)
box('tgshutlow', (0.012, 0.008, W * 0.8), (-X + 0.004, 0.45, 0), M['trim'], 0)
box('tghandle', (0.03, 0.03, 0.2), (-X - 0.005, 0.66, 0), M['trim'], 0.008)
box('badge', (0.015, 0.05, 0.09), (-X - 0.005, 0.76, 0), M['rim'], 0.01)
box('brakeHi', (0.04, 0.035, 0.32), (-0.44 * L, 1.33, 0), M['lampR'], 0.008)
bpy.ops.mesh.primitive_cube_add(size=1, location=(-0.415 * L, 1.0, 0.05)); wr = bpy.context.active_object
wr.scale = (0.02, 0.016, 0.42); wr.rotation_euler = (0.5, 0, 0); bpy.ops.object.transform_apply(scale=True, rotation=True); wr.data.materials.append(M['trim'])
bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.032, depth=0.14, location=(-X - 0.02, 0.27, -0.55), rotation=(0, math.pi / 2, 0))
ex = bpy.context.active_object; ex.data.materials.append(M['rim'])

# wheels: a profiled tyre and a five-spoke alloy
for sx in (-1, 1):
    for sz in (-1, 1):
        cx, cz = sx * L * 0.33, sz * (W / 2 - 0.12)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.235, minor_radius=0.08, major_segments=40, minor_segments=12, location=(cx, 0.31, cz))
        ty = bpy.context.active_object; ty.scale = (1, 1, 1.25); bpy.ops.object.transform_apply(scale=True); ty.data.materials.append(M['tyre'])
        for p in ty.data.polygons: p.use_smooth = True
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.2, depth=0.06, location=(cx, 0.31, cz + sz * 0.06))
        rim = bpy.context.active_object; rim.data.materials.append(M['rim'])
        for k in range(5):
            a = k * 2 * math.pi / 5 + 0.3
            bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.055, depth=0.3, location=(cx + 0.12 * math.cos(a), 0.31 + 0.12 * math.sin(a), cz))
            h = bpy.context.active_object; bo = rim.modifiers.new('h', 'BOOLEAN'); bo.object = h; bo.operation = 'DIFFERENCE'; apply_mods(rim); bpy.data.objects.remove(h)
        for p in rim.data.polygons: p.use_smooth = True
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.14, depth=0.04, location=(cx, 0.31, cz - sz * 0.0))
        bpy.context.active_object.data.materials.append(M['trim'])   # the dark drum seen through the spokes
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.045, depth=0.03, location=(cx, 0.31, cz + sz * 0.095))
        bpy.context.active_object.data.materials.append(M['rim'])   # the centre cap, proud of the spokes
        for k in range(5):   # wheel nuts round the cap
            a = k * 2 * math.pi / 5 + 0.3 + math.pi / 5
            bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.012, depth=0.02, location=(cx + 0.065 * math.cos(a), 0.31 + 0.065 * math.sin(a), cz + sz * 0.09))
            bpy.context.active_object.data.materials.append(M['trim'])
        bpy.ops.mesh.primitive_torus_add(major_radius=0.2, minor_radius=0.012, major_segments=40, minor_segments=6, location=(cx, 0.31, cz + sz * 0.09))
        bpy.context.active_object.data.materials.append(M['rim'])   # the rim's lip

# Blender is Z-up: the model was built Y-up in Blender's axes, so rotate it into Blender's frame and let the exporter's +Y up undo it
for ob in scn.objects:
    if ob.type != 'MESH': continue
    for p in ob.data.polygons: pass
bpy.ops.object.select_all(action='SELECT'); bpy.context.view_layer.objects.active = body
bpy.ops.object.join(); car = bpy.context.active_object; car.name = 'car'
car.rotation_euler = (math.pi / 2, 0, 0); bpy.ops.object.transform_apply(rotation=True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True, export_apply=True)
print('wrote', out, len(car.data.polygons), 'faces')
