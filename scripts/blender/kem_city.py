"""Model the city around the KEM tower in Blender and export it for three.js.

Blender is Z-up; the glTF exporter turns that into three's Y-up. Blender +X stays
+X and Blender -Y becomes three +Z.

Outputs (argv after "--" = output dir):
  city.glb   building types B0-B4 (small plots) and L0-L6 (large plots),
             cars, street tile, street light, traffic signal, tree
  asphalt.webp, asphalt-rough.webp, paving.webp   tiling textures

Building façades carry their window layout in the first UV set:
  u = window bay across the face (whole number of bays per face)
  v = façade zone (exported as 1 - zone):
      0 solid wall, 1 office glazing, 2 flats (punched windows), 3 shopfront,
      5 balcony doors, 6 light line, 7 metal fins and rails,
      8 rooftop and wall equipment (AC units, tanks, dishes), 9 solar panels
Floor heights in the shader: shops 0-4.5 m, flats 3.2 m, offices 3.6 m.
"""

import math
import os
import random
import sys

import bpy  # noqa: I001  (bpy must load before bmesh)
import bmesh
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import foliage  # noqa: E402

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else sys.argv[1]
os.makedirs(OUT, exist_ok=True)

BASE = 4.5
FH_R = 3.2
FH_O = 3.6
BAY = {1: 1.5, 2: 3.2, 3: 3.0, 5: 3.2}

SOLID, OFFICE, FLATS, SHOP, ROOF, DOORS, ACCENT, METAL, KIT, SOLAR = 0, 1, 2, 3, 4, 5, 6, 7, 8, 9


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


# ---------------------------------------------------------------- shapes

def rect(hx, hy):
    return [(-hx, -hy), (hx, -hy), (hx, hy), (-hx, hy)]


def octagon(h, c):
    return [(-h + c, -h), (h - c, -h), (h, -h + c), (h, h - c), (h - c, h), (-h + c, h), (-h, h - c), (-h, -h + c)]


def rounded(hx, hy, r, seg=5):
    pts = []
    for cx, cy, a0 in ((hx - r, -hy + r, -90), (hx - r, hy - r, 0), (-hx + r, hy - r, 90), (-hx + r, -hy + r, 180)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def grow(poly, d):
    """Offset a convex counter-clockwise polygon outward by d."""
    n = len(poly)
    out = []
    for i in range(n):
        p0, p1, p2 = Vector(poly[i - 1]), Vector(poly[i]), Vector(poly[(i + 1) % n])
        e0 = (p1 - p0).normalized()
        e1 = (p2 - p1).normalized()
        n0 = Vector((e0.y, -e0.x))
        n1 = Vector((e1.y, -e1.x))
        bis = (n0 + n1).normalized()
        k = d / max(0.3, bis.dot(n0))
        out.append(tuple(p1 + bis * k))
    return out


# ---------------------------------------------------------------- bmesh helpers

class Builder:
    def __init__(self):
        self.bm = bmesh.new()
        self.zone = self.bm.faces.layers.int.new('zone')

    def tag(self, faces, z):
        for f in faces:
            f[self.zone] = z + 1

    def untagged(self, z):
        for f in self.bm.faces:
            if f[self.zone] == 0:
                f[self.zone] = z + 1

    def prism(self, poly, z0, z1, zones=SOLID, cap_top=True, cap_bottom=False):
        bm = self.bm
        lo = [bm.verts.new((x, y, z0)) for x, y in poly]
        hi = [bm.verts.new((x, y, z1)) for x, y in poly]
        n = len(poly)
        for i in range(n):
            j = (i + 1) % n
            f = bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
            self.tag([f], zones[i] if isinstance(zones, (list, tuple)) else zones)
        if cap_top:
            self.tag([bm.faces.new(hi)], ROOF)
        if cap_bottom:
            self.tag([bm.faces.new(list(reversed(lo)))], SOLID)

    def ring(self, outer, inner, z0, z1, z=SOLID):
        bm = self.bm
        n = len(outer)
        ol = [bm.verts.new((x, y, z0)) for x, y in outer]
        oh = [bm.verts.new((x, y, z1)) for x, y in outer]
        il = [bm.verts.new((x, y, z0)) for x, y in inner]
        ih = [bm.verts.new((x, y, z1)) for x, y in inner]
        fs = []
        for i in range(n):
            j = (i + 1) % n
            fs.append(bm.faces.new((ol[i], ol[j], oh[j], oh[i])))
            fs.append(bm.faces.new((ih[i], ih[j], il[j], il[i])))
            fs.append(bm.faces.new((oh[i], oh[j], ih[j], ih[i])))
            fs.append(bm.faces.new((il[i], il[j], ol[j], ol[i])))
        self.tag(fs, z)

    def box(self, cx, cy, cz, sx, sy, sz, z=SOLID, rot=0.0):
        m = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Diagonal((sx, sy, sz, 1))
        bmesh.ops.create_cube(self.bm, size=1.0, matrix=m)
        self.untagged(z)

    def cyl(self, cx, cy, z0, z1, r, seg=10, r_top=None, z=SOLID):
        r_top = r if r_top is None else r_top
        m = Matrix.Translation((cx, cy, (z0 + z1) / 2))
        bmesh.ops.create_cone(self.bm, cap_ends=True, segments=seg, radius1=r, radius2=r_top, depth=z1 - z0, matrix=m)
        self.untagged(z)

    def ico(self, cx, cy, cz, r, sub=1, scale=(1, 1, 1), z=SOLID):
        m = Matrix.Translation((cx, cy, cz)) @ Matrix.Diagonal((*scale, 1))
        bmesh.ops.create_icosphere(self.bm, subdivisions=sub, radius=r, matrix=m)
        self.untagged(z)

    def quad(self, x0, y0, x1, y1, h, z=SOLID):
        bm = self.bm
        vs = [bm.verts.new((x0, y0, h)), bm.verts.new((x1, y0, h)), bm.verts.new((x1, y1, h)), bm.verts.new((x0, y1, h))]
        self.tag([bm.faces.new(vs)], z)


def facade_uv(b):
    """Window bays in u, zone in v (see the module notes)."""
    bm = b.bm
    bm.normal_update()
    uv = bm.loops.layers.uv.new('UVMap')
    for f in bm.faces:
        z = max(0, f[b.zone] - 1)
        n = f.normal
        if abs(n.z) < 0.5:
            t = Vector((-n.y, n.x, 0)).normalized()
            ps = [v.co.dot(t) for v in f.verts]
            lo, hi = min(ps), max(ps)
            w = max(hi - lo, 1e-6)
            bay = BAY.get(z)
            if bay:
                nb = round(w / bay)
                if nb < 1 or w < 0.75 * bay:
                    z, nb = SOLID, w / 3.0
            else:
                nb = w / 3.0
            for loop in f.loops:
                loop[uv].uv = ((loop.vert.co.dot(t) - lo) / w * nb, z)
        else:
            for loop in f.loops:
                loop[uv].uv = (loop.vert.co.x / 3.0, z if z in (ACCENT, METAL, KIT, SOLAR) else ROOF)


def plain_uv(bm, scale):
    bm.normal_update()
    uv = bm.loops.layers.uv.new('UVMap')
    for f in bm.faces:
        n = f.normal
        for loop in f.loops:
            c = loop.vert.co
            if abs(n.z) > 0.5:
                loop[uv].uv = (c.x / scale, c.y / scale)
            elif abs(n.x) > abs(n.y):
                loop[uv].uv = (c.y / scale, c.z / scale)
            else:
                loop[uv].uv = (c.x / scale, c.z / scale)


MATS = {}


def mat(name, color, metal=0.0, rough=0.6):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rough
    MATS[name] = m
    return m


def finish(name, bm, material, smooth=False):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = smooth
    me.materials.append(material)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def building(name, fn):
    b = Builder()
    fn(b)
    facade_uv(b)
    finish(name, b.bm, mat('Facade', (0.4, 0.4, 0.42)))


# ---------------------------------------------------------------- building parts

def shop_base(b, poly, canopy=True):
    b.prism(poly, 0.0, BASE, SHOP, cap_top=False)
    b.prism(grow(poly, 0.25), BASE - 0.45, BASE, SOLID)
    if canopy:
        xs = [p[0] for p in poly]
        ys = [p[1] for p in poly]
        b.box(0, min(ys) - 0.8, 3.6, (max(xs) - min(xs)) * 0.45, 1.6, 0.18)


def parapet(b, poly, z, h=0.9):
    b.ring(grow(poly, 0.05), grow(poly, -0.25), z, z + h)


def balconies(b, poly, z0, floors, fh, depth=1.2, rail=True, sides=None):
    """Slabs (and rails) at every floor; sides limits them to some faces."""
    for k in range(1, floors + 1):
        z = z0 + k * fh - 0.2
        if sides is None:
            g = grow(poly, depth)
            b.prism(g, z - 0.18, z, SOLID, cap_bottom=True)
            if rail:
                b.ring(g, grow(poly, depth - 0.06), z, z + 1.0, METAL)
        else:
            for (x0, y0, x1, y1) in sides:
                cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
                b.box(cx, cy, z - 0.09, abs(x1 - x0), abs(y1 - y0), 0.18)
                if rail:
                    if abs(x1 - x0) > abs(y1 - y0):
                        yo = y0 if abs(y0) > abs(y1) else y1
                        b.box(cx, yo, z + 0.5, abs(x1 - x0), 0.05, 1.0, METAL)
                    else:
                        xo = x0 if abs(x0) > abs(x1) else x1
                        b.box(xo, cy, z + 0.5, 0.05, abs(y1 - y0), 1.0, METAL)


def rooftop_plant(b, z, spread=3.0, seed=1):
    b.box(-spread * 0.4, spread * 0.3, z + 0.6, 2.2, 1.4, 1.2)
    b.box(spread * 0.5, spread * 0.3, z + 0.6, 1.8, 1.4, 1.2)
    for i in range(3):
        b.cyl(-spread * 0.4 - 0.6 + i * 0.6, spread * 0.3, z + 1.2, z + 1.35, 0.25, seg=8, z=METAL)
    b.box(0.6, -spread * 0.5, z + 1.2, 2.6, 2.2, 2.4)


def water_tanks(b, z, xs=(-1.0, 1.0), y=0.0):
    b.box(sum(xs) / len(xs), y, z + 0.25, abs(xs[-1] - xs[0]) + 2.0, 1.8, 0.5)
    for x in xs:
        b.cyl(x, y, z + 0.5, z + 2.2, 0.8, seg=12, z=KIT)


def ac_units(b, poly, z0, floors, fh, seed, share=0.35, faces=None):
    """Split AC units hung on the walls under some windows, as on most Beirut flats."""
    rnd = random.Random(seed)
    n = len(poly)
    for i in range(n):
        if faces is not None and i not in faces:
            continue
        a, c = Vector(poly[i]), Vector(poly[(i + 1) % n])
        edge = c - a
        w = edge.length
        if w < 4:
            continue
        t = edge.normalized()
        out = Vector((t.y, -t.x))
        bays = max(1, round(w / 3.2))
        for k in range(floors):
            for j in range(bays):
                if rnd.random() > share:
                    continue
                p = a + t * (w * (j + 0.5) / bays + 0.9) + out * 0.2
                z = z0 + k * fh + 0.55
                b.box(p.x, p.y, z, 0.8 if abs(t.x) > 0.5 else 0.32, 0.32 if abs(t.x) > 0.5 else 0.8, 0.55, KIT)


def solar_heaters(b, top, spots):
    """Solar water heaters: a tilted panel with its tank on a steel frame."""
    for x, y in spots:
        m = Matrix.Translation((x, y, top + 0.75)) @ Matrix.Rotation(math.radians(-35), 4, 'X') @ Matrix.Diagonal((1.0, 2.0, 0.08, 1))
        bmesh.ops.create_cube(b.bm, size=1.0, matrix=m)
        b.untagged(SOLAR)
        m = Matrix.Translation((x, y + 0.95, top + 1.45)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
        bmesh.ops.create_cone(b.bm, cap_ends=True, segments=10, radius1=0.28, radius2=0.28, depth=1.1, matrix=m)
        b.untagged(KIT)
        b.box(x, y + 0.4, top + 0.35, 1.0, 0.08, 0.7, METAL)


def dish(b, x, y, z):
    b.cyl(x, y, z, z + 0.9, 0.04, seg=5, z=METAL)
    m = Matrix.Translation((x, y - 0.1, z + 1.05)) @ Matrix.Rotation(math.radians(70), 4, 'X')
    bmesh.ops.create_cone(b.bm, cap_ends=True, segments=10, radius1=0.4, radius2=0.08, depth=0.18, matrix=m)
    b.untagged(KIT)


# ---------------------------------------------------------------- building types

def B0(b):  # 3-storey walk-up with front balconies
    p = rect(5, 5)
    shop_base(b, p)
    top = BASE + 3 * FH_R
    b.prism(p, BASE, top, [FLATS, FLATS, FLATS, DOORS])
    balconies(b, p, BASE, 3, FH_R, sides=[(-4.2, 5.0, 4.2, 6.2)])
    parapet(b, p, top)
    water_tanks(b, top, xs=(-1.5, 1.0), y=1.5)
    b.box(2.5, -2.5, top + 1.2, 2.4, 2.4, 2.4)
    solar_heaters(b, top, [(-2.5, -2.6)])
    dish(b, 3.5, 3.6, top)
    ac_units(b, p, BASE, 3, FH_R, 1, faces=(0, 1, 3))


def B1(b):  # 5 floors of flats with a set-back penthouse
    p = rect(5.5, 5.5)
    shop_base(b, p)
    top = BASE + 5 * FH_R
    b.prism(p, BASE, top, [FLATS, DOORS, FLATS, DOORS])
    balconies(b, p, BASE, 5, FH_R, sides=[(5.5, -4.5, 6.7, 4.5), (-4.5, 5.5, 4.5, 6.7)])
    parapet(b, p, top, 0.3)
    pent = rect(4.0, 4.0)
    b.prism(pent, top, top + FH_R, DOORS)
    b.ring(grow(pent, 0.6), grow(pent, 0.0), top + FH_R, top + FH_R + 0.3)
    b.ring(p, grow(p, -0.05), top + 0.3, top + 1.3, METAL)
    solar_heaters(b, top + FH_R + 0.3, [(-1.5, -1.0), (1.5, -1.0)])
    dish(b, -4.6, 4.6, top + 0.3)
    ac_units(b, p, BASE, 5, FH_R, 2, faces=(0, 2))


def B2(b):  # shops with two office floors
    p = rect(6, 5)
    shop_base(b, p)
    top = BASE + 2 * FH_O
    b.prism(p, BASE, top, OFFICE)
    b.ring(grow(p, 0.35), grow(p, -0.1), top, top + 0.7)
    rooftop_plant(b, top, 3.0)


def B3(b):  # slim tower of flats, balconies on every floor
    p = rect(5, 5)
    shop_base(b, p)
    top = BASE + 9 * FH_R
    b.prism(p, BASE, top, DOORS)
    balconies(b, p, BASE, 9, FH_R, depth=1.1)
    parapet(b, p, top, 1.2)
    b.box(1.5, 1.5, top + 1.5, 3.0, 3.0, 3.0)
    b.ring(grow(p, 0.06), grow(p, -0.02), top + 1.0, top + 1.2, ACCENT)
    solar_heaters(b, top, [(-2.2, -2.0)])
    water_tanks(b, top, xs=(-2.5,), y=2.6)


def B4(b):  # slim office tower with rounded corners
    p = rounded(5, 5, 1.8)
    shop_base(b, p, canopy=False)
    top = BASE + 12 * FH_O
    b.prism(p, BASE, top, OFFICE)
    b.ring(grow(p, 0.2), grow(p, -0.1), top, top + 1.6, METAL)
    b.ring(grow(p, 0.22), grow(p, 0.12), top + 1.6, top + 1.75, ACCENT)
    b.box(0, 0, top + 1.8, 4.0, 4.0, 3.6)


def L0(b):  # 4-storey office block
    p = rect(10, 10)
    shop_base(b, p)
    top = BASE + 4 * FH_O
    b.prism(p, BASE, top, OFFICE)
    for k in range(1, 5):  # sun shades at each floor
        b.ring(grow(p, 0.6), grow(p, 0.0), BASE + k * FH_O - 0.15, BASE + k * FH_O, SOLID)
    rooftop_plant(b, top, 6.0)
    b.box(-5, 5, top + 0.9, 4, 4, 1.8)


def L1(b):  # podium with an office tower above
    pod = rect(11, 11)
    shop_base(b, pod)
    ptop = BASE + 2 * FH_O
    b.prism(pod, BASE, ptop, OFFICE)
    b.ring(grow(pod, 0.3), grow(pod, -0.2), ptop, ptop + 0.6)
    t = rect(7, 7)
    top = ptop + 11 * FH_O
    b.prism(t, ptop, top, OFFICE)
    # vertical fins on two faces
    for i in range(-6, 7, 2):
        b.box(i, -7.25, (ptop + top) / 2, 0.12, 0.5, top - ptop, METAL)
        b.box(7.25, i, (ptop + top) / 2, 0.5, 0.12, top - ptop, METAL)
    b.ring(grow(t, 0.1), grow(t, -0.2), top, top + 3.0, METAL)
    b.ring(grow(t, 0.12), grow(t, 0.02), top + 3.0, top + 3.15, ACCENT)
    rooftop_plant(b, ptop + 0.6, 7.0)


def L2(b):  # 7 floors of flats with long balconies front and back
    p = rect(10, 9)
    shop_base(b, p)
    top = BASE + 7 * FH_R
    b.prism(p, BASE, top, [DOORS, FLATS, DOORS, FLATS])
    balconies(b, p, BASE, 7, FH_R, sides=[(-9.4, -10.4, 9.4, -9.0), (-9.4, 9.0, 9.4, 10.4)])
    parapet(b, p, top)
    water_tanks(b, top, xs=(-3, -1, 1, 3), y=-3)
    b.box(5, 4, top + 1.3, 3, 3, 2.6)
    solar_heaters(b, top, [(-6.5, 3.5), (-4.0, 3.5), (-1.5, 3.5)])
    dish(b, 7.5, -6.5, top)
    dish(b, 8.4, -5.0, top)
    ac_units(b, p, BASE, 7, FH_R, 3, faces=(1, 3))


def L3(b):  # tall office tower with a set-back top and crown
    p = octagon(9, 2.2)
    shop_base(b, p, canopy=False)
    b.box(0, -9.9, 4.0, 8, 2.2, 0.25)
    mid = BASE + 20 * FH_O
    b.prism(p, BASE, mid, OFFICE)
    b.ring(grow(p, 0.15), grow(p, -0.4), mid, mid + 0.5)
    q = octagon(7, 1.8)
    top = mid + 2 * FH_O
    b.prism(q, mid, top, OFFICE)
    b.ring(grow(p, 0.17), grow(p, 0.06), mid + 0.5, mid + 0.65, ACCENT)
    b.ring(grow(q, 0.05), grow(q, -0.3), top, top + 4.0, METAL)
    b.ring(grow(q, 0.07), grow(q, -0.03), top + 4.0, top + 4.15, ACCENT)
    b.cyl(0, 0, top, top + 12, 0.25, seg=8, r_top=0.06, z=METAL)


def L4(b):  # tower of flats with rounded corners and wrap-around balconies
    p = rounded(8, 8, 3.0, 4)
    shop_base(b, p, canopy=False)
    top = BASE + 19 * FH_R
    b.prism(p, BASE, top, DOORS)
    balconies(b, p, BASE, 19, FH_R, depth=1.3)
    parapet(b, p, top, 1.4)
    b.box(0, 0, top + 1.8, 6, 5, 3.6)
    b.ring(grow(p, 0.08), grow(p, -0.02), top + 1.2, top + 1.4, ACCENT)
    water_tanks(b, top, xs=(-4.5, -2.8), y=5.2)
    solar_heaters(b, top, [(4.5, -5.0)])


def L5(b):  # hotel with fins on the front
    p = rect(10, 8)
    shop_base(b, p)
    b.box(0, -10.5, 4.2, 12, 4.0, 0.3)
    top = BASE + 10 * FH_R
    b.prism(p, BASE, top, FLATS)
    for i in range(-9, 10, 2):
        b.box(i + 0.2, -8.3, (BASE + top) / 2, 0.15, 0.7, top - BASE, METAL)
    b.ring(grow(p, 0.3), grow(p, -0.2), top, top + 2.2)
    b.ring(grow(p, 0.32), grow(p, 0.2), top + 1.0, top + 1.25, ACCENT)
    rooftop_plant(b, top, 5.0)
    ac_units(b, p, BASE, 10, FH_R, 5, share=0.3, faces=(1, 2, 3))


def L6(b):  # low retail hall with a lit sign band
    p = rect(11, 11)
    b.prism(p, 0.0, BASE, SHOP, cap_top=False)
    b.prism(p, BASE, 11.0, SOLID)
    b.ring(grow(p, 0.06), grow(p, -0.02), 8.0, 8.5, ACCENT)
    b.ring(grow(p, 0.4), grow(p, -0.3), 11.0, 11.8)
    rooftop_plant(b, 11.0, 6.0)
    b.box(-5, -4, 11.6, 5, 4, 1.2)


BUILDINGS = [('B0', B0), ('B1', B1), ('B2', B2), ('B3', B3), ('B4', B4),
             ('L0', L0), ('L1', L1), ('L2', L2), ('L3', L3), ('L4', L4), ('L5', L5), ('L6', L6)]


# ---------------------------------------------------------------- vehicles

def car_profile(kind):
    """Side profile (x along the car, z up), counter-clockwise, and the glass part."""
    if kind == 'sedan':
        body = [(-2.3, 0.32), (2.3, 0.32), (2.35, 0.62), (2.2, 0.86), (0.95, 0.96), (0.3, 1.42), (-1.0, 1.45), (-1.8, 1.0), (-2.3, 0.94), (-2.38, 0.6)]
        glass = [(0.9, 0.98), (0.3, 1.39), (-1.0, 1.42), (-1.74, 1.02)]
        return body, glass, 1.82, 0.34, 1.42
    if kind == 'suv':
        body = [(-2.35, 0.4), (2.35, 0.4), (2.42, 0.75), (2.3, 1.05), (1.25, 1.15), (0.65, 1.72), (-2.05, 1.76), (-2.3, 1.55), (-2.42, 0.75)]
        glass = [(1.2, 1.17), (0.65, 1.69), (-2.0, 1.73), (-2.22, 1.2)]
        return body, glass, 1.92, 0.4, 1.5
    if kind == 'hatch':
        body = [(-1.95, 0.32), (1.95, 0.32), (2.0, 0.6), (1.85, 0.84), (0.85, 0.94), (0.25, 1.42), (-1.55, 1.44), (-1.95, 1.1), (-2.0, 0.6)]
        glass = [(0.8, 0.96), (0.25, 1.39), (-1.5, 1.41), (-1.86, 1.1)]
        return body, glass, 1.76, 0.32, 1.25
    # bus
    body = [(-5.8, 0.45), (5.8, 0.45), (5.85, 3.0), (5.6, 3.25), (-5.75, 3.25), (-5.85, 3.0)]
    glass = [(5.7, 1.2), (5.55, 2.85), (-5.7, 2.85), (-5.8, 1.2)]
    return body, glass, 2.5, 0.5, 4.0


def extrude_profile(b, prof, width, taper_above=None, taper=1.0, z=SOLID):
    bm = b.bm
    hw = width / 2
    left = [bm.verts.new((x, -hw, zz)) for x, zz in prof]
    right = [bm.verts.new((x, hw, zz)) for x, zz in prof]
    if taper_above is not None:
        for v in left + right:
            if v.co.z > taper_above:
                v.co.y *= taper
    n = len(prof)
    fs = [bm.faces.new(list(reversed(right))), bm.faces.new(left)]
    for i in range(n):
        j = (i + 1) % n
        fs.append(bm.faces.new((left[j], left[i], right[i], right[j])))
    b.tag(fs, z)


def vehicle(kind):
    body, glass, width, wheel_r, wheel_x = car_profile(kind)
    b = Builder()
    extrude_profile(b, body, width, taper_above=1.0, taper=0.86)
    bmesh.ops.recalc_face_normals(b.bm, faces=b.bm.faces)
    finish(f'Car_{kind}', b.bm, mat('Paint', (0.6, 0.6, 0.6), 0.6, 0.3), smooth=False)

    d = Builder()
    extrude_profile(d, glass, width + 0.03, taper_above=1.0, taper=0.86)
    if kind == 'bus':
        # a dark band under the windows and the door glass
        d.box(5.3, 0, 1.5, 0.12, 2.3, 2.4)
    for sx in (-1, 1):
        for sy in (-1, 1):
            m = Matrix.Translation((sx * wheel_x, sy * (width / 2 - 0.12), wheel_r)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
            bmesh.ops.create_cone(d.bm, cap_ends=True, segments=12, radius1=wheel_r, radius2=wheel_r, depth=0.26, matrix=m)
            if kind == 'bus' and sx == -1:
                m = Matrix.Translation((-wheel_x + 1.3, sy * (width / 2 - 0.12), wheel_r)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
                bmesh.ops.create_cone(d.bm, cap_ends=True, segments=12, radius1=wheel_r, radius2=wheel_r, depth=0.26, matrix=m)
    bmesh.ops.recalc_face_normals(d.bm, faces=d.bm.faces)
    finish(f'CarDark_{kind}', d.bm, mat('Glass', (0.02, 0.025, 0.03), 0.2, 0.15))


def lamps():
    """Head and tail lamps of a 1 m long car; placed at each car's ends by the app."""
    h = Builder()
    for y in (-0.62, 0.62):
        h.box(0.0, y, 0.0, 0.08, 0.42, 0.14)
    finish('HeadLamp', h.bm, mat('Lamp', (1, 1, 1)))
    t = Builder()
    for y in (-0.66, 0.66):
        t.box(0.0, y, 0.0, 0.08, 0.36, 0.12)
    t.box(0.0, 0.0, 0.0, 0.06, 0.9, 0.04)
    finish('TailLamp', t.bm, mat('Lamp', (1, 1, 1)))


# ---------------------------------------------------------------- street furniture

def street_light():
    b = Builder()
    b.cyl(0, 0, 0.0, 0.5, 0.22, seg=10)
    b.cyl(0, 0, 0.5, 8.0, 0.11, seg=10, r_top=0.07)
    # arm toward Blender -Y (three +Z), slightly rising
    m = Matrix.Translation((0, -1.25, 8.05)) @ Matrix.Rotation(-0.08, 4, 'X') @ Matrix.Diagonal((0.08, 2.6, 0.08, 1))
    bmesh.ops.create_cube(b.bm, size=1.0, matrix=m)
    b.box(0, -2.55, 8.12, 0.42, 1.0, 0.16)
    finish('StreetPole', b.bm, mat('Pole', (0.12, 0.13, 0.14), 0.7, 0.45))
    h = Builder()
    h.box(0, -2.55, 8.02, 0.34, 0.86, 0.04)
    finish('StreetLamp', h.bm, mat('Lamp', (1, 1, 1)))


def traffic_signal():
    b = Builder()
    b.cyl(0, 0, 0.0, 6.0, 0.12, seg=10)
    b.box(0, -2.4, 5.8, 0.12, 4.8, 0.14)
    b.box(0, -4.4, 5.1, 0.34, 0.34, 1.1)
    b.box(0, 0, 2.6, 0.3, 0.3, 0.8)  # push-button box for pedestrians
    finish('SignalPole', b.bm, mat('Pole', (0.12, 0.13, 0.14), 0.7, 0.45))
    lamp = Builder()
    for x in (-0.18, 0.18):
        lamp.box(x, -4.4, 5.1, 0.02, 0.22, 0.22)
    finish('SignalLamp', lamp.bm, mat('Lamp', (1, 1, 1)))


def trees():
    """Three street trees from leaf cards (see foliage.py): a broad shade tree,
    an olive and a date palm. Trunks and leaves are separate meshes."""
    rnd = random.Random(12)
    bark = mat('Bark', (0.15, 0.11, 0.08))
    leaf = mat('Leaf', (0.3, 0.45, 0.2))

    # broad shade tree, about 7 m
    t = Builder()
    t.box(0, 0, 0.02, 1.4, 1.4, 0.04)  # tree pit grate
    foliage.branch(t.bm, Vector((0, 0, 0)), Vector((0.1, 0.05, 2.7)), 0.2, 0.14)
    for k in range(5):
        a = k * math.tau / 5 + rnd.random() * 0.5
        tip = Vector((math.cos(a) * 1.7, math.sin(a) * 1.7, 4.3 + rnd.random() * 1.2))
        foliage.branch(t.bm, Vector((0.1, 0.05, 2.5)), tip, 0.11, 0.04, seg=5)
    finish('TreeBroadTrunk', t.bm, bark)
    c = foliage.Cards()
    foliage.crown(c, rnd, Vector((0, 0, 5.0)), (2.7, 2.7, 2.1), 85, 1.9, foliage.BROAD)
    c.finish('TreeBroadLeaves', leaf)

    # olive, about 4.5 m, gnarled and low
    t = Builder()
    t.box(0, 0, 0.02, 1.4, 1.4, 0.04)
    foliage.branch(t.bm, Vector((0, 0, 0)), Vector((0.25, -0.1, 1.5)), 0.22, 0.16, seg=6)
    for a in (0.3, 2.4, 4.4):
        tip = Vector((math.cos(a) * 1.4, math.sin(a) * 1.4, 3.1))
        foliage.branch(t.bm, Vector((0.25, -0.1, 1.4)), tip, 0.12, 0.05, seg=5)
    finish('TreeOliveTrunk', t.bm, bark)
    c = foliage.Cards()
    foliage.crown(c, rnd, Vector((0.2, 0, 3.4)), (2.2, 2.2, 1.4), 70, 1.45, foliage.FINE)
    c.finish('TreeOliveLeaves', leaf)

    # date palm, about 10 m: a ringed, slightly leaning trunk and arching fronds
    t = Builder()
    t.box(0, 0, 0.02, 1.4, 1.4, 0.04)
    H = 9.2
    rings = 34
    prev = None
    for i in range(rings + 1):
        z = H * i / rings
        lean = 0.5 * (z / H) ** 2
        r = 0.27 - 0.07 * (z / H) + (0.025 if i % 2 else 0.0) + 0.12 * math.exp(-z * 2.5)
        ring = [t.bm.verts.new((lean + r * math.cos(k * math.tau / 9), r * math.sin(k * math.tau / 9), z)) for k in range(9)]
        if prev:
            for k in range(9):
                t.bm.faces.new((prev[k], prev[(k + 1) % 9], ring[(k + 1) % 9], ring[k]))
        prev = ring
    t.bm.faces.new(prev)
    for k in range(10):  # old frond stubs under the crown
        a = k * math.tau / 10
        foliage.branch(t.bm, Vector((0.5, 0, H - 0.6)), Vector((0.5 + math.cos(a) * 0.6, math.sin(a) * 0.6, H - 0.95)), 0.06, 0.03, seg=4)
    finish('PalmTrunk', t.bm, bark)
    c = foliage.Cards()
    top = Vector((0.5, 0, H))
    for k in range(18):
        a = k * math.tau / 18 + rnd.random() * 0.2
        lift = 0.75 - 1.25 * (k % 3) / 2 + rnd.uniform(-0.15, 0.15)
        out = Vector((math.cos(a), math.sin(a), 0))
        side = Vector((-out.y, out.x, 0))
        pts, ws, ss, ns, ao = [], [], [], [], []
        p = top.copy()
        d = (out + Vector((0, 0, lift))).normalized()
        L = 3.6 + rnd.random() * 0.8
        for i in range(7):
            t_ = i / 6
            pts.append(p.copy())
            ws.append(2.3 * (0.35 + 0.65 * math.sin(math.pi * min(1.0, t_ * 1.1 + 0.08))))
            ss.append(side)
            nm = d.cross(side).normalized()
            if nm.z < 0:
                nm = -nm
            ns.append((nm + out * 0.4).normalized())
            ao.append(0.55 + 0.45 * t_)
            p = p + d * (L / 6)
            d = (d + Vector((0, 0, -0.22))).normalized()
        c.strip(pts, ws, ss, ns, foliage.PALM, ao)
    c.finish('PalmLeaves', leaf)


def street_tile():
    """One 40 m city block: raised pavement with rounded corners and the road markings
    of the half streets around it (neighbouring tiles complete each street)."""
    b = Builder()
    b.prism(rounded(15, 15, 3.0, 6), 0.0, 0.16, SOLID)
    bm = b.bm
    plain_uv(bm, 4.0)
    finish('Pavement', bm, mat('Paving', (0.35, 0.35, 0.36)))

    mk = Builder()
    h = 0.012
    for side in range(4):
        rot = Matrix.Rotation(side * math.pi / 2, 4, 'Z')
        parts = []
        # centre line (with the neighbour's copy this reads as a double line)
        parts.append((-15.0, 19.78, 15.0, 19.9))
        # lane line, dashed
        s = -10.5
        while s < 10.5:
            parts.append((s, 17.45, min(s + 3.0, 10.5), 17.57))
            s += 6.0
        # edge line along the kerb
        parts.append((-11.0, 15.35, 11.0, 15.47))
        # crossings and stop lines at both ends
        for sign in (-1, 1):
            for k in range(5):
                y0 = 15.5 + k * 0.9
                parts.append((sign * 11.6, y0, sign * 14.4, y0 + 0.5) if sign > 0 else (sign * 14.4, y0, sign * 11.6, y0 + 0.5))
            parts.append((sign * 10.6, 15.4, sign * 11.0, 19.75) if sign > 0 else (sign * 11.0, 15.4, sign * 10.6, 19.75))
        for x0, y0, x1, y1 in parts:
            vs = []
            for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1)):
                p = rot @ Vector((x, y, h))
                vs.append(mk.bm.verts.new(p))
            f = mk.bm.faces.new(vs)
            if f.normal.z < 0:
                f.normal_flip()
    finish('Markings', mk.bm, mat('Paint', (0.8, 0.8, 0.78)))


# ---------------------------------------------------------------- export

def export(path, names):
    bpy.ops.object.select_all(action='DESELECT')
    for n in names:
        bpy.data.objects[n].select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=path, export_format='GLB', use_selection=True, export_apply=True,
        export_yup=True, export_normals=True, export_materials='EXPORT', export_extras=False,
        export_vertex_color='ACTIVE',
    )


def build_city():
    reset()
    for name, fn in BUILDINGS:
        building(name, fn)
    for kind in ('sedan', 'suv', 'hatch', 'bus'):
        vehicle(kind)
    lamps()
    street_light()
    traffic_signal()
    trees()
    street_tile()
    names = [o.name for o in bpy.context.scene.objects]
    export(os.path.join(OUT, 'city.glb'), names)
    tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.context.scene.objects)
    print('city objects', len(names), 'triangles', tris)
    for o in bpy.context.scene.objects:
        print('  ', o.name, sum(len(p.vertices) - 2 for p in o.data.polygons))


# ---------------------------------------------------------------- textures

def render_texture(path, build_nodes, size=512, raw=False):
    reset()
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 4
    scene.cycles.use_denoising = False
    scene.render.resolution_x = scene.render.resolution_y = size
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.view_settings.view_transform = 'Raw' if raw else 'Standard'
    scene.render.filter_size = 0.5

    me = bpy.data.meshes.new('plane')
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    uv = bm.loops.layers.uv.new('UVMap')
    for f in bm.faces:
        for loop in f.loops:
            loop[uv].uv = (loop.vert.co.x + 0.5, loop.vert.co.y + 0.5)
    bm.to_mesh(me)
    bm.free()
    m = bpy.data.materials.new('tex')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    nt.links.new(em.outputs[0], out.inputs[0])
    coord = nt.nodes.new('ShaderNodeTexCoord')
    color = build_nodes(nt, coord.outputs['UV'])
    nt.links.new(color, em.inputs['Color'])
    me.materials.append(m)
    ob = bpy.data.objects.new('plane', me)
    scene.collection.objects.link(ob)

    cam = bpy.data.cameras.new('cam')
    cam.type = 'ORTHO'
    cam.ortho_scale = 1.0
    co = bpy.data.objects.new('cam', cam)
    co.location = (0, 0, 2)
    scene.collection.objects.link(co)
    scene.camera = co
    world = bpy.data.worlds.new('w')
    scene.world = world
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


def node(nt, kind, **inputs):
    n = nt.nodes.new(kind)
    for k, v in inputs.items():
        if k.startswith('_'):
            setattr(n, k[1:], v)
        elif hasattr(v, 'is_linked') or hasattr(v, 'links'):
            nt.links.new(v, n.inputs[k])
        else:
            n.inputs[k].default_value = v
    return n


def mix(nt, a, b, fac):
    m = nt.nodes.new('ShaderNodeMix')
    m.data_type = 'RGBA'
    m.blend_type = 'MIX'
    for i, v in ((6, a), (7, b)):
        if hasattr(v, 'links') or hasattr(v, 'is_linked'):
            nt.links.new(v, m.inputs[i])
        else:
            m.inputs[i].default_value = (*v, 1)
    if hasattr(fac, 'links') or hasattr(fac, 'is_linked'):
        nt.links.new(fac, m.inputs[0])
    else:
        m.inputs[0].default_value = fac
    return m.outputs[2]


def ramp(nt, fac, stops):
    r = nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(fac, r.inputs['Fac'])
    cr = r.color_ramp
    cr.elements[0].position, cr.elements[0].color = stops[0][0], (*stops[0][1], 1)
    cr.elements[1].position, cr.elements[1].color = stops[-1][0], (*stops[-1][1], 1)
    for pos, col in stops[1:-1]:
        cr.elements.new(pos).color = (*col, 1)
    return r.outputs['Color']


def periodic_noise(nt, uv, scale, detail, seed):
    """4D noise on a torus so the texture tiles without seams."""
    sep = node(nt, 'ShaderNodeSeparateXYZ', Vector=uv)
    def trig(op, a):
        mul = node(nt, 'ShaderNodeMath', _operation='MULTIPLY', Value=0)
        nt.links.new(a, mul.inputs[0])
        mul.inputs[1].default_value = 2 * math.pi
        t = node(nt, 'ShaderNodeMath', _operation=op)
        nt.links.new(mul.outputs[0], t.inputs[0])
        return t.outputs[0]
    comb = node(nt, 'ShaderNodeCombineXYZ')
    nt.links.new(trig('COSINE', sep.outputs['X']), comb.inputs['X'])
    nt.links.new(trig('SINE', sep.outputs['X']), comb.inputs['Y'])
    nt.links.new(trig('COSINE', sep.outputs['Y']), comb.inputs['Z'])
    w = trig('SINE', sep.outputs['Y'])
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.noise_dimensions = '4D'
    nt.links.new(comb.outputs[0], n.inputs['Vector'])
    nt.links.new(w, n.inputs['W'])
    n.inputs['Scale'].default_value = scale
    n.inputs['Detail'].default_value = detail
    n.inputs['Roughness'].default_value = 0.6
    off = node(nt, 'ShaderNodeVectorMath', _operation='ADD')
    nt.links.new(comb.outputs[0], off.inputs[0])
    off.inputs[1].default_value = (seed, seed * 0.7, seed * 1.3)
    nt.links.new(off.outputs[0], n.inputs['Vector'])
    return n.outputs['Fac']


def asphalt_color(nt, uv):
    grain = periodic_noise(nt, uv, 60.0, 8.0, 1.0)
    patch = periodic_noise(nt, uv, 1.6, 3.0, 5.0)
    g = ramp(nt, grain, [(0.3, (0.035, 0.037, 0.04)), (0.55, (0.075, 0.077, 0.08)), (0.72, (0.16, 0.16, 0.16))])
    p = ramp(nt, patch, [(0.42, (0.0, 0.0, 0.0)), (0.6, (1.0, 1.0, 1.0))])
    return mix(nt, g, (0.025, 0.027, 0.03), p)


def asphalt_rough(nt, uv):
    grain = periodic_noise(nt, uv, 60.0, 6.0, 1.0)
    puddle = periodic_noise(nt, uv, 1.6, 4.0, 5.0)
    g = ramp(nt, grain, [(0.3, (0.55, 0.55, 0.55)), (0.7, (0.8, 0.8, 0.8))])
    p = ramp(nt, puddle, [(0.45, (0.0, 0.0, 0.0)), (0.62, (1.0, 1.0, 1.0))])
    return mix(nt, g, (0.08, 0.08, 0.08), p)


def paving_color(nt, uv):
    brick = nt.nodes.new('ShaderNodeTexBrick')
    nt.links.new(uv, brick.inputs['Vector'])
    brick.offset = 0.5
    brick.inputs['Scale'].default_value = 8.0
    brick.inputs['Mortar Size'].default_value = 0.012
    brick.inputs['Brick Width'].default_value = 0.5
    brick.inputs['Row Height'].default_value = 0.25
    brick.inputs['Color1'].default_value = (0.3, 0.29, 0.27, 1)
    brick.inputs['Color2'].default_value = (0.24, 0.235, 0.225, 1)
    brick.inputs['Mortar'].default_value = (0.08, 0.08, 0.08, 1)
    dirt = periodic_noise(nt, uv, 18.0, 6.0, 3.0)
    d = ramp(nt, dirt, [(0.3, (0.75, 0.75, 0.75)), (0.7, (1.0, 1.0, 1.0))])
    m = nt.nodes.new('ShaderNodeMix')
    m.data_type = 'RGBA'
    m.blend_type = 'MULTIPLY'
    m.inputs[0].default_value = 1.0
    nt.links.new(brick.outputs['Color'], m.inputs[6])
    nt.links.new(d, m.inputs[7])
    return m.outputs[2]


def build_textures():
    tmp = os.path.join(OUT, '_tex')
    os.makedirs(tmp, exist_ok=True)
    render_texture(os.path.join(tmp, 'asphalt.png'), asphalt_color)
    render_texture(os.path.join(tmp, 'asphalt-rough.png'), asphalt_rough, raw=True)
    render_texture(os.path.join(tmp, 'paving.png'), paving_color)
    # WebP is far smaller than PNG; Blender writes it directly.
    for name in ('asphalt', 'asphalt-rough', 'paving'):
        img = bpy.data.images.load(os.path.join(tmp, name + '.png'))
        img.file_format = 'WEBP'
        bpy.context.scene.render.image_settings.file_format = 'WEBP'
        bpy.context.scene.render.image_settings.quality = 80
        img.save_render(os.path.join(OUT, name + '.webp'))
    for f in os.listdir(tmp):
        os.remove(os.path.join(tmp, f))
    os.rmdir(tmp)


if __name__ == '__main__':
    build_city()
    build_textures()
    foliage.build_leaf_atlas(OUT)
    print('done', sorted(os.listdir(OUT)))
