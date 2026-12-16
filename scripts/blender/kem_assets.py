"""Model the KEM home-sequence assets in Blender and export them for three.js.

Blender is Z-up; the glTF exporter turns that into three's Y-up, so the
footprint is modelled in X/Y and height in Z. Blender -Y becomes three +Z
(the public square in front of the tower).

Outputs (argv[1] = output dir):
  tower.glb    the KEM tower after KEM's curved-balcony tower design: floor slabs with
               balconies (two versions), planters, balcony lights, columns, glass,
               mullions, crown with roof garden, podium screen and plaza
  screen.webp, screen-glow.webp   perforated podium screen
  night.hdr    equirectangular night environment for reflections
"""

import math
import os
import sys

import bpy  # noqa: I001  (bpy must load before bmesh)
import bmesh
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import foliage  # noqa: E402

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else sys.argv[1]
os.makedirs(OUT, exist_ok=True)

TOWER_W = 16.0
HALF = TOWER_W / 2
CHAMFER = 1.4
FLOOR_H = 3.4


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def octagon(h, c):
    """Square of half-size h with corners cut by c, counter-clockwise."""
    return [
        (-h + c, -h), (h - c, -h), (h, -h + c), (h, h - c),
        (h - c, h), (-h + c, h), (-h, h - c), (-h, -h + c),
    ]


def rounded_rect(hx, hy, r, seg=4):
    pts = []
    for cx, cy, a0 in ((hx - r, -hy + r, -90), (hx - r, hy - r, 0), (-hx + r, hy - r, 90), (-hx + r, -hy + r, 180)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def add_prism(bm, poly, z0, z1, cap_bottom=True, cap_top=True):
    lo = [bm.verts.new((x, y, z0)) for x, y in poly]
    hi = [bm.verts.new((x, y, z1)) for x, y in poly]
    n = len(poly)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
    if cap_top:
        bm.faces.new(hi)
    if cap_bottom:
        bm.faces.new(list(reversed(lo)))


def add_ring(bm, outer, inner, z0, z1):
    """Closed band between two polygons with the same vertex count."""
    n = len(outer)
    ol = [bm.verts.new((x, y, z0)) for x, y in outer]
    oh = [bm.verts.new((x, y, z1)) for x, y in outer]
    il = [bm.verts.new((x, y, z0)) for x, y in inner]
    ih = [bm.verts.new((x, y, z1)) for x, y in inner]
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((ol[i], ol[j], oh[j], oh[i]))
        bm.faces.new((ih[i], ih[j], il[j], il[i]))
        bm.faces.new((oh[i], oh[j], ih[j], ih[i]))
        bm.faces.new((il[i], il[j], ol[j], ol[i]))


def add_box(bm, cx, cy, cz, sx, sy, sz, rot=0.0):
    m = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Diagonal((sx, sy, sz, 1))
    bmesh.ops.create_cube(bm, size=1.0, matrix=m)


def add_cyl(bm, cx, cy, z0, z1, r, seg=12, r_top=None):
    r_top = r if r_top is None else r_top
    m = Matrix.Translation((cx, cy, (z0 + z1) / 2))
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r_top, depth=z1 - z0, matrix=m)


def add_sphere(bm, cx, cy, cz, r, sub=1):
    m = Matrix.Translation((cx, cy, cz))
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r, matrix=m)


def material(name, color, metal=0.0, rough=0.5, emit=None, alpha=1.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    p = mat.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rough
    if emit:
        p.inputs['Emission Color'].default_value = (*emit, 1)
        p.inputs['Emission Strength'].default_value = 4.0
    if alpha < 1:
        p.inputs['Alpha'].default_value = alpha
    return mat


def obj_from(name, bm, mat, smooth=False, weld=True):
    if weld:
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for poly in me.polygons:
        poly.use_smooth = smooth
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def export(path, names):
    bpy.ops.object.select_all(action='DESELECT')
    for n in names:
        bpy.data.objects[n].select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format='GLB',
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_normals=True,
        export_materials='EXPORT',
        export_extras=False,
        export_vertex_color='ACTIVE',
    )


# ---------------------------------------------------------------- tower parts
#
# The KEM tower follows KEM's "Tower with curved balconies" design: a rounded nose,
# flowing white balcony bands on every floor with planters, full-height glass,
# a podium wrapped in a perforated screen with a planter ledge, and a roof garden.
# The nose faces Blender -Y (three +Z, toward the public square).

FRONT_R = 5.2   # corner radius of the rounded nose
BACK_R = 1.2    # corner radius at the back
PLAN = HALF + 0.15  # glass line


def plan(off=0.0, step=0.9):
    """Glass line of the tower offset by off, sampled about every step metres, CCW."""
    hx = hy = PLAN + off
    rf, rb = FRONT_R + off, BACK_R + off
    corners = [(hx - rf, -hy + rf, -90, rf), (hx - rb, hy - rb, 0, rb), (-hx + rb, hy - rb, 90, rb), (-hx + rf, -hy + rf, 180, rf)]
    pts = []
    for k, (cx, cy, a0, r) in enumerate(corners):
        seg = max(2, int(math.pi / 2 * r / step))
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
        # straight run to the next corner
        nx, ny, na, nr = corners[(k + 1) % 4]
        a_end = math.radians(a0 + 90)
        p0 = Vector((cx + r * math.cos(a_end), cy + r * math.sin(a_end)))
        a_next = math.radians(na)
        p1 = Vector((nx + nr * math.cos(a_next), ny + nr * math.sin(a_next)))
        n = max(1, int((p1 - p0).length / step))
        for i in range(1, n):
            q = p0.lerp(p1, i / n)
            pts.append((q.x, q.y))
    return pts


def normals(pts):
    out = []
    n = len(pts)
    for i in range(n):
        a = Vector(pts[i - 1])
        b = Vector(pts[(i + 1) % n])
        t = (b - a).normalized()
        out.append(Vector((t.y, -t.x)))
    return out


def arc_lengths(pts):
    s = [0.0]
    for i in range(1, len(pts)):
        s.append(s[-1] + (Vector(pts[i]) - Vector(pts[i - 1])).length)
    return s, s[-1] + (Vector(pts[0]) - Vector(pts[-1])).length


def balcony_weight(p):
    """1 on the nose and the front half of the sides, fading to 0 toward the back."""
    y = p[1]
    t = min(1.0, max(0.0, (y - 0.5) / 4.0))
    return 1.0 - t * t * (3 - 2 * t)


def wavy(phase):
    """Balcony edge per plan point: (point, normal, depth, weight)."""
    pts = plan()
    ns = normals(pts)
    s, total = arc_lengths(pts)
    out = []
    for p, n, si in zip(pts, ns, s):
        w = balcony_weight(p)
        d = 0.35 + w * (1.25 + 0.6 * math.sin(2 * math.pi * si / total * 4 + phase))
        out.append((Vector(p), n, d, w))
    return out


def strip(bm, rows, z0f, z1f, thick, closed=False):
    """A band that follows rows of (point, normal, outer offset, weight); heights scale with weight."""
    rings = []
    for p, n, d, w in rows:
        o = p + n * d
        i = p + n * (d - thick)
        z0, z1 = z0f(w), z1f(w)
        rings.append([bm.verts.new((o.x, o.y, z0)), bm.verts.new((o.x, o.y, z1)), bm.verts.new((i.x, i.y, z1)), bm.verts.new((i.x, i.y, z0))])
    m = len(rings)
    for k in range(m if closed else m - 1):
        a, b = rings[k], rings[(k + 1) % m]
        for j in range(4):
            jj = (j + 1) % 4
            bm.faces.new((a[j], b[j], b[jj], a[jj]))


def runs(rows, keep):
    """Split rows into runs of consecutive points that pass keep(), wrapping around."""
    n = len(rows)
    start = next((i for i in range(n) if not keep(rows[i])), None)
    if start is None:
        return [rows]
    out, cur = [], []
    for k in range(1, n + 1):
        r = rows[(start + k) % n]
        if keep(r):
            cur.append(r)
        elif cur:
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return out


def bushes(cards, rows, seed, z, every=3.2, skip=0.35, min_w=0.6):
    """Planters on the balustrade line: leaf-card shrubs (see foliage.py) that spill over the edge."""
    import random
    rnd = random.Random(seed)
    s_last = -99.0
    acc = 0.0
    prev = None
    for p, n, d, w in rows:
        if prev is not None:
            acc += (p - prev).length
        prev = p
        if w < min_w or acc - s_last < every:
            continue
        s_last = acc
        if rnd.random() < skip:
            continue
        c = p + n * (d - 0.3)
        out = Vector((n.x, n.y, 0)).normalized()
        r = 0.55 + rnd.random() * 0.35
        cell = foliage.BLOOM if rnd.random() < 0.45 else foliage.BROAD
        foliage.bush(cards, rnd, Vector((c.x, c.y, z)), r, cell, n=6, spill=out if rnd.random() < 0.8 else None)
        if rnd.random() < 0.6:
            side = Vector((out.y, -out.x, 0)) * 0.75
            foliage.bush(cards, rnd, Vector((c.x, c.y, z)) + side, r * 0.75, foliage.BROAD, n=4)


def plan_uv_ring(bm, pts, z0, z1, tile=3.0, outward=True):
    """A vertical band along a closed plan with UVs in metres / tile."""
    uv = bm.loops.layers.uv.verify()
    s, total = arc_lengths(pts)
    lo = [bm.verts.new((x, y, z0)) for x, y in pts]
    hi = [bm.verts.new((x, y, z1)) for x, y in pts]
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n
        sj = s[j] if j else total
        f = bm.faces.new((lo[i], lo[j], hi[j], hi[i]) if outward else (hi[i], hi[j], lo[j], lo[i]))
        for loop in f.loops:
            v = loop.vert
            si = s[i] if v in (lo[i], hi[i]) else sj
            loop[uv].uv = (si / tile, v.co.z / tile)


def build_tower():
    reset()
    white = material('Fascia', (0.86, 0.84, 0.8), 0.0, 0.45)
    concrete = material('Concrete', (0.55, 0.57, 0.6), 0.0, 0.85)
    glass = material('Glass', (0.02, 0.08, 0.1), 0.0, 0.05, alpha=0.6)
    alu = material('Aluminium', (0.42, 0.45, 0.5), 1.0, 0.32)
    glow = material('Glow', (1.0, 0.8, 0.55), emit=(1.0, 0.8, 0.55))
    stone = material('Stone', (0.18, 0.19, 0.21), 0.0, 0.7)
    leaf = material('Leaf', (0.3, 0.45, 0.2), 0.0, 0.8)
    screen = material('Screen', (0.8, 0.8, 0.78), 0.4, 0.4)

    # Floor slabs in two versions (alternate floors), each with its wavy balcony band,
    # planters and the light line under the balcony. Centred on the slab.
    for tag, phase, seed in (('A', 0.0, 3), ('B', 0.9, 8)):
        rows = wavy(phase)
        bm = bmesh.new()
        add_prism(bm, [tuple(p + n * max(d - 0.05, 0.3)) for p, n, d, w in rows], -0.19, 0.19)
        # balustrade and fascia: tall on the nose, tapering away toward the back
        for run in runs(rows, lambda r: r[3] > 0.04):
            strip(bm, run, lambda w: -0.19 - 0.25 * w, lambda w: 0.19 + 0.95 * w, 0.22)
        obj_from(f'Slab{tag}', bm, white, weld=False)

        cards = foliage.Cards()
        bushes(cards, rows, seed, 0.19 + 0.95, every=2.6, skip=0.3)
        cards.finish(f'Green{tag}', leaf)

        bm = bmesh.new()
        for run in runs(rows, lambda r: r[3] > 0.3):
            soft = [(p, n, d - 0.3, w) for p, n, d, w in run]
            strip(bm, soft, lambda w: -0.47, lambda w: -0.44, 0.14)
        obj_from(f'Soffit{tag}', bm, glow, weld=False)

    bm = bmesh.new()
    add_cyl(bm, 0, 0, -0.5, 0.5, 0.3, seg=16)
    obj_from('Column', bm, concrete, smooth=True)

    # Glass: one floor of full-height glazing, unit height 0..1, outer faces only.
    bm = bmesh.new()
    pts = plan()
    lo = [bm.verts.new((x, y, 0.0)) for x, y in pts]
    hi = [bm.verts.new((x, y, 1.0)) for x, y in pts]
    for i in range(len(pts)):
        j = (i + 1) % len(pts)
        bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
    obj_from('Glass', bm, glass, smooth=True)

    # Frame: slim mullions about every 1.8 m, unit height.
    bm = bmesh.new()
    rows = list(zip(plan(0.0, 1.8), normals(plan(0.0, 1.8))))
    for p, n in rows:
        c = Vector(p) + n * 0.08
        add_box(bm, c.x, c.y, 0.5, 0.06, 0.16, 1.0, math.atan2(-n.x, n.y))
    obj_from('Frame', bm, alu)

    # Crown: tall white band around the nose, a glass pavilion and a roof garden. Base at 0.
    rows = wavy(0.45)
    bm = bmesh.new()
    for run in runs(rows, lambda r: r[3] > 0.04):
        strip(bm, run, lambda w: 0.0, lambda w: 0.6 + 1.9 * w, 0.3)
    add_prism(bm, rounded_rect(4.2, 2.8, 0.8, 4), 0.0, 3.2)
    add_prism(bm, rounded_rect(4.8, 3.4, 1.0, 4), 3.2, 3.5)
    obj_from('Crown', bm, white, weld=False)
    import random
    rnd = random.Random(5)
    cards = foliage.Cards()
    bushes(cards, rows, 21, 0.1, every=2.2, skip=0.1, min_w=0.3)
    for x, y in ((-4.5, -3.0), (3.5, -4.5)):  # two small roof-garden trees
        foliage.crown(cards, rnd, Vector((x, y, 3.6)), (1.5, 1.5, 1.2), 26, 1.2, foliage.FINE)
    cards.finish('CrownGreen', leaf)
    bm = bmesh.new()
    for run in runs(rows, lambda r: r[3] > 0.3):
        top = [(p, n, d - 0.05, w) for p, n, d, w in run]
        strip(bm, top, lambda w: 0.6 + 1.9 * w, lambda w: 0.66 + 1.9 * w, 0.2)
    add_prism(bm, rounded_rect(4.15, 2.75, 0.8, 4), 0.4, 2.9)  # lit pavilion glass
    add_sphere(bm, 0, 0, 3.75, 0.22, sub=2)
    obj_from('CrownGlow', bm, glow, weld=False)

    # Base: shop glazing behind slim columns, wrapped by a perforated screen and a planter ledge.
    bm = bmesh.new()
    ring = [(Vector(p), n, 2.05, 1.0) for p, n in zip(plan(0.0, 1.0), normals(plan(0.0, 1.0)))]
    strip(bm, ring, lambda w: 3.6, lambda w: 3.9, 0.3, closed=True)
    strip(bm, ring, lambda w: 6.6, lambda w: 7.0, 0.35, closed=True)
    for (p, n) in list(zip(plan(1.85, 4.0), normals(plan(1.85, 4.0)))):
        add_cyl(bm, p[0], p[1], 0.2, 3.6, 0.18, seg=10)
    obj_from('Base', bm, white, weld=False)
    bm = bmesh.new()
    plan_uv_ring(bm, plan(1.95, 0.6), 3.9, 6.6)
    obj_from('BaseScreen', bm, screen, weld=False)
    bm = bmesh.new()
    pts = plan(0.6, 1.0)
    lo = [bm.verts.new((x, y, 0.2)) for x, y in pts]
    hi = [bm.verts.new((x, y, 3.6)) for x, y in pts]
    for i in range(len(pts)):
        j = (i + 1) % len(pts)
        bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
    obj_from('BaseGlass', bm, glass, weld=False)
    cards = foliage.Cards()
    ledge = [(Vector(p), n, 1.9, 1.0) for p, n in zip(plan(0.0, 0.8), normals(plan(0.0, 0.8)))]
    bushes(cards, ledge, 33, 7.0, every=1.6, skip=0.15, min_w=0.0)
    cards.finish('BaseGreen', leaf)

    # Podium: stepped plinth, plaza paving, planters, an entrance canopy toward the square.
    bm = bmesh.new()
    add_prism(bm, rounded_rect(15, 15, 2.5, 6), 0.0, 0.25)
    add_prism(bm, rounded_rect(13.6, 13.6, 2.0, 6), 0.25, 0.5)
    for s in range(3):
        add_box(bm, 0, -15.2 - s * 0.6, 0.125 * (3 - s) - 0.06, 8.0, 0.6, 0.25 * (3 - s))
    for x in (-10.5, -6.5, 6.5, 10.5):
        add_box(bm, x, -12.6, 0.95, 2.6, 1.4, 0.9)
    for y in (-4.0, 1.0, 6.0, 11.0):
        for x in (-12.6, 12.6):
            add_box(bm, x, y, 0.95, 1.4, 2.6, 0.9)
    obj_from('Podium', bm, stone, weld=False)

    bm = bmesh.new()
    add_ring(bm, rounded_rect(15.05, 15.05, 2.5, 6), rounded_rect(14.95, 14.95, 2.45, 6), 0.2, 0.25)
    add_ring(bm, rounded_rect(13.65, 13.65, 2.0, 6), rounded_rect(13.55, 13.55, 1.96, 6), 0.45, 0.5)
    obj_from('PodiumGlow', bm, glow, weld=False)

    spots = [(-10.5, -12.6), (-6.5, -12.6), (6.5, -12.6), (10.5, -12.6)]
    spots += [(x, y) for y in (-4.0, 1.0, 6.0, 11.0) for x in (-12.6, 12.6)]
    bm = bmesh.new()
    cards = foliage.Cards()
    for i, (x, y) in enumerate(spots):  # olive trees in the podium planters
        r = 1.0 + 0.3 * ((i * 37) % 5) / 4
        foliage.branch(bm, Vector((x, y, 1.4)), Vector((x + 0.15, y, 2.4)), 0.13, 0.09, seg=6)
        foliage.crown(cards, rnd, Vector((x + 0.15, y, 2.5 + r * 0.7)), (r * 1.2, r * 1.2, r * 0.85), 22, 1.1, foliage.FINE)
        foliage.bush(cards, rnd, Vector((x, y, 1.4)), 0.5, foliage.BLOOM, n=4)
    obj_from('TreeTrunks', bm, material('Bark', (0.15, 0.11, 0.08), 0.0, 0.9), weld=False)
    cards.finish('Trees', leaf)

    export(os.path.join(OUT, 'tower.glb'),
           ['SlabA', 'SlabB', 'GreenA', 'GreenB', 'SoffitA', 'SoffitB', 'Column', 'Glass', 'Frame',
            'Crown', 'CrownGreen', 'CrownGlow', 'Base', 'BaseScreen', 'BaseGlass', 'BaseGreen',
            'Podium', 'PodiumGlow', 'Trees', 'TreeTrunks'])


# ---------------------------------------------------------------- podium screen texture

def build_screen_texture():
    """Perforated screen of the podium: diamond openings in a white panel (and a glow
    version where only the openings are bright, for the lit interior at night)."""
    for name, holes_bright in (('screen', False), ('screen-glow', True)):
        reset()
        scene = bpy.context.scene
        scene.render.engine = 'CYCLES'
        scene.cycles.samples = 4
        scene.render.resolution_x = scene.render.resolution_y = 256
        scene.render.image_settings.file_format = 'PNG'
        scene.render.image_settings.color_mode = 'RGB'
        scene.view_settings.view_transform = 'Standard'
        me = bpy.data.meshes.new('p')
        bm = bmesh.new()
        bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
        uvl = bm.loops.layers.uv.new('UVMap')
        for f in bm.faces:
            for loop in f.loops:
                loop[uvl].uv = (loop.vert.co.x + 0.5, loop.vert.co.y + 0.5)
        bm.to_mesh(me)
        bm.free()
        m = bpy.data.materials.new('t')
        m.use_nodes = True
        nt = m.node_tree
        nt.nodes.clear()
        out = nt.nodes.new('ShaderNodeOutputMaterial')
        em = nt.nodes.new('ShaderNodeEmission')
        nt.links.new(em.outputs[0], out.inputs[0])
        sep = nt.nodes.new('ShaderNodeSeparateXYZ')
        nt.links.new(nt.nodes.new('ShaderNodeTexCoord').outputs['UV'], sep.inputs[0])

        def math_node(op, a, b=None):
            n = nt.nodes.new('ShaderNodeMath')
            n.operation = op
            for i, v in enumerate((a, b)):
                if v is None:
                    continue
                if isinstance(v, (int, float)):
                    n.inputs[i].default_value = v
                else:
                    nt.links.new(v, n.inputs[i])
            return n.outputs[0]

        cells = 6.0
        diag = []
        for sign in (1, -1):
            s = math_node('ADD', sep.outputs['X'], math_node('MULTIPLY', sep.outputs['Y'], float(sign)))
            f = math_node('FRACT', math_node('MULTIPLY', s, cells))
            diag.append(math_node('ABSOLUTE', math_node('SUBTRACT', f, 0.5)))
        a = math_node('LESS_THAN', diag[0], 0.36)
        b = math_node('LESS_THAN', diag[1], 0.36)
        hole = math_node('MULTIPLY', a, b)
        val = hole if holes_bright else math_node('SUBTRACT', 1.0, math_node('MULTIPLY', hole, 0.92))
        nt.links.new(val, em.inputs['Strength'])
        em.inputs['Color'].default_value = (1, 1, 1, 1)
        me.materials.append(m)
        ob = bpy.data.objects.new('p', me)
        scene.collection.objects.link(ob)
        cam = bpy.data.cameras.new('c')
        cam.type = 'ORTHO'
        cam.ortho_scale = 1.0
        co = bpy.data.objects.new('c', cam)
        co.location = (0, 0, 2)
        scene.collection.objects.link(co)
        scene.camera = co
        scene.world = bpy.data.worlds.new('w')
        png = os.path.join(OUT, name + '.png')
        scene.render.filepath = png
        bpy.ops.render.render(write_still=True)
        img = bpy.data.images.load(png)
        scene.render.image_settings.file_format = 'WEBP'
        scene.render.image_settings.quality = 85
        img.save_render(os.path.join(OUT, name + '.webp'))
        os.remove(png)


# ---------------------------------------------------------------- night environment

def emissive(name, color, strength):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = (*color, 1)
    em.inputs['Strength'].default_value = strength
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(em.outputs[0], out.inputs[0])
    return mat


def build_environment():
    reset()
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 24
    scene.cycles.use_denoising = False
    scene.cycles.max_bounces = 0
    scene.render.resolution_x = 1024
    scene.render.resolution_y = 512
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'HDR'
    scene.view_settings.view_transform = 'Standard'

    # Sky: deep blue zenith, teal-violet band and a warm city glow on the horizon.
    world = bpy.data.worlds.new('Night')
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    coord = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    bg = nt.nodes.new('ShaderNodeBackground')
    out = nt.nodes.new('ShaderNodeOutputWorld')
    nt.links.new(coord.outputs['Generated'], sep.inputs[0])
    # world 'Generated' is the view direction (-1..1); map it so 0.5 is the horizon
    mad = nt.nodes.new('ShaderNodeMath')
    mad.operation = 'MULTIPLY_ADD'
    mad.inputs[1].default_value = 0.5
    mad.inputs[2].default_value = 0.5
    nt.links.new(sep.outputs['Z'], mad.inputs[0])
    nt.links.new(mad.outputs[0], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
    nt.links.new(bg.outputs[0], out.inputs[0])
    cr = ramp.color_ramp
    cr.interpolation = 'B_SPLINE'
    stops = [
        (0.0, (0.004, 0.005, 0.008)),
        (0.44, (0.004, 0.005, 0.008)),
        (0.49, (0.04, 0.03, 0.028)),
        (0.5, (0.3, 0.17, 0.1)),
        (0.515, (0.07, 0.11, 0.15)),
        (0.62, (0.018, 0.035, 0.07)),
        (1.0, (0.003, 0.006, 0.016)),
    ]
    cr.elements[0].position, cr.elements[0].color = stops[0][0], (*stops[0][1], 1)
    cr.elements[1].position, cr.elements[1].color = stops[-1][0], (*stops[-1][1], 1)
    for pos, col in stops[1:-1]:
        e = cr.elements.new(pos)
        e.color = (*col, 1)
    bg.inputs['Strength'].default_value = 1.0

    cam = bpy.data.cameras.new('Pano')
    cam.type = 'PANO'
    cam.panorama_type = 'EQUIRECTANGULAR'
    cam_ob = bpy.data.objects.new('Pano', cam)
    scene.collection.objects.link(cam_ob)
    cam_ob.rotation_euler = (math.pi / 2, 0, 0)
    scene.camera = cam_ob

    # Softbox-like light panels: city light bands and a few tall bright strips that
    # give the glass and metal long, clean highlights.
    def panel(name, mat, az, el, dist, w, h):
        me = bpy.data.meshes.new(name)
        bm = bmesh.new()
        bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
        bm.to_mesh(me)
        bm.free()
        me.materials.append(mat)
        ob = bpy.data.objects.new(name, me)
        scene.collection.objects.link(ob)
        a, e = math.radians(az), math.radians(el)
        pos = Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e))) * dist
        ob.location = pos
        ob.rotation_euler = (math.pi / 2 - e, 0, a + math.pi / 2)
        ob.rotation_mode = 'XYZ'
        ob.scale = (w, h, 1)
        # face the camera
        d = -pos.normalized()
        ob.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
        return ob

    warm = emissive('Warm', (1.0, 0.62, 0.32), 3.0)
    cool = emissive('Cool', (0.45, 0.78, 1.0), 5.0)
    teal = emissive('Teal', (0.1, 0.75, 0.85), 4.0)
    moon = emissive('Moon', (0.85, 0.9, 1.0), 30.0)
    city = emissive('City', (1.0, 0.55, 0.28), 1.2)

    # low warm bands all around the horizon (the lit city)
    for i in range(24):
        az = i * 15 + (7 if i % 2 else 0)
        panel(f'city{i}', city, az, 1.5 + (i % 3) * 0.6, 50, 9 + (i * 7) % 6, 1.4 + (i % 4) * 0.4)
    # tall strips, like the lit edges of neighbouring towers
    for i, (az, mat) in enumerate([(20, cool), (75, warm), (140, teal), (200, cool), (250, warm), (310, teal), (340, cool)]):
        panel(f'strip{i}', mat, az, 10, 40, 1.2, 16)
    # a big soft overhead panel and the moon
    panel('top', cool, 30, 65, 40, 18, 8).data.materials[0] = emissive('Top', (0.4, 0.55, 0.8), 0.35)
    m = bpy.data.meshes.new('moon')
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=12, radius=1.4)
    bm.to_mesh(me := m)
    bm.free()
    me.materials.append(moon)
    mo = bpy.data.objects.new('moon', me)
    scene.collection.objects.link(mo)
    a, e = math.radians(-35), math.radians(28)
    mo.location = Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e))) * 60

    scene.render.filepath = os.path.join(OUT, 'night.hdr')
    bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    build_tower()
    build_screen_texture()
    build_environment()
    print('done', sorted(os.listdir(OUT)))
