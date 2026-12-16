"""Leaf texture and leaf-card plants, shared by kem_city.py and kem_assets.py.

Plants are built from leaf cards: small quads that each show a cluster of leaves
from the leaf atlas (leaves.webp, 2 x 2 cells). Every card carries:
  UV         its atlas cell
  normal     pointing out of the crown, so the whole crown shades like one soft mass
  COLOR_0    ambient occlusion: darker deep inside and under the crown
"""

import math
import os
import random

import bpy  # noqa: I001  (bpy must load before bmesh)
import bmesh
from mathutils import Matrix, Vector

# Atlas cells: (column, row), row 0 at the bottom of the image.
BROAD = (0, 0)   # round street-tree leaves
FINE = (1, 0)    # narrow silvery olive leaves
PALM = (0, 1)    # one palm frond, base on the left
BLOOM = (1, 1)   # shrub leaves with bougainvillea flowers


# ---------------------------------------------------------------- atlas

def _leaf(verts, cols, c, ang, length, width, col, z, curve=0.0):
    """A leaf outline as a triangle fan around its midrib."""
    d = Vector((math.cos(ang), math.sin(ang)))
    s = Vector((-d.y, d.x))
    outline = []
    for t, k in ((0.0, 0.0), (0.18, 0.62), (0.42, 1.0), (0.68, 0.82), (0.88, 0.42), (1.0, 0.0)):
        bend = s * curve * t * t * length
        outline.append((c + d * t * length + s * k * width * 0.5 + bend, 0.8))
    for t, k in ((0.88, -0.42), (0.68, -0.82), (0.42, -1.0), (0.18, -0.62)):
        bend = s * curve * t * t * length
        outline.append((c + d * t * length + s * k * width * 0.5 + bend, 0.58))
    mid = c + d * 0.45 * length + s * curve * 0.2 * length
    for i in range(len(outline)):
        a, ka = outline[i]
        b, kb = outline[(i + 1) % len(outline)]
        verts.append([(mid.x, mid.y, z), (a.x, a.y, z), (b.x, b.y, z)])
        cols.append([tuple(min(1.0, x * 1.12) for x in col), tuple(x * ka for x in col), tuple(x * kb for x in col)])


def _quad(verts, cols, a, b, width, col, z):
    d = (b - a).normalized()
    s = Vector((-d.y, d.x)) * width * 0.5
    p = [a - s, a + s, b + s, b - s]
    verts.append([(q.x, q.y, z) for q in p[:3]])
    verts.append([(q.x, q.y, z) for q in (p[0], p[2], p[3])])
    cols.append([col] * 3)
    cols.append([col] * 3)


def _pick(rnd, palette):
    base = palette[rnd.randrange(len(palette))]
    j = 0.85 + rnd.random() * 0.3
    return tuple(min(1.0, x * j) for x in base)


def _cluster(verts, cols, rnd, cell, n, size, palette, z0, flowers=0):
    """Leaves radiating from the middle of a cell, the top layers a little lighter."""
    cx, cy = cell[0] + 0.5, cell[1] + 0.5
    centre = Vector((cx, cy))
    for k in range(5):  # twigs
        a = rnd.random() * math.tau
        _quad(verts, cols, centre, centre + Vector((math.cos(a), math.sin(a))) * 0.3, 0.012, (0.05, 0.035, 0.02), z0)
    order = list(range(n + flowers))
    rnd.shuffle(order)
    for i, k in enumerate(order):
        z = z0 + 0.001 + i * 1e-5
        a = rnd.random() * math.tau
        r = 0.4 * math.sqrt(rnd.random())
        p = centre + Vector((math.cos(a), math.sin(a))) * r
        layer = 0.7 + 0.5 * i / (n + flowers)
        if k < n:
            length = size[0] * (0.75 + rnd.random() * 0.5)
            room = 0.47 - r
            length = min(length, max(room, 0.02))
            col = tuple(x * layer for x in _pick(rnd, palette))
            ang = a + (rnd.random() - 0.5) * 1.6
            _leaf(verts, cols, p, ang, length, length * size[1], col, z, (rnd.random() - 0.5) * 0.5)
        else:
            col = _pick(rnd, [(0.62, 0.03, 0.2), (0.75, 0.06, 0.3), (0.85, 0.2, 0.36), (0.9, 0.85, 0.8)])
            for j in range(3):
                ang = a + j * math.tau / 3 + rnd.random() * 0.3
                _leaf(verts, cols, p, ang, 0.032, 0.03, tuple(x * layer for x in col), z + j * 1e-6)


def _frond(verts, cols, rnd, cell, z0):
    """A palm frond along the cell, leaflets angled toward the tip."""
    x0, y = cell[0] + 0.03, cell[1] + 0.5
    x1 = cell[0] + 0.97
    _quad(verts, cols, Vector((x0, y)), Vector((x1, y)), 0.012, (0.16, 0.15, 0.05), z0 + 0.01)
    palette = [(0.08, 0.17, 0.04), (0.11, 0.21, 0.05), (0.14, 0.24, 0.06), (0.1, 0.19, 0.06)]
    t = 0.06
    while t < 0.97:
        L = 0.46 * min(1.0, t * 4.0) * (1.0 - t) ** 0.35
        for side in (-1, 1):
            ang = side * math.radians(38 + rnd.random() * 10)
            base = Vector((x0 + (x1 - x0) * t, y))
            col = _pick(rnd, palette)
            if rnd.random() < 0.08:
                col = (0.32, 0.26, 0.1)
            _leaf(verts, cols, base, ang, L, 0.026, col, z0 + rnd.random() * 0.005, side * 0.15)
        t += 0.011


def build_leaf_atlas(out_dir, size=1024):
    """Render leaves.webp: four cells of leaves with transparent background."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    rnd = random.Random(4)
    verts, cols = [], []
    greens = [(0.07, 0.17, 0.05), (0.1, 0.22, 0.06), (0.13, 0.26, 0.07), (0.06, 0.14, 0.05), (0.16, 0.27, 0.08)]
    olive = [(0.17, 0.21, 0.12), (0.22, 0.26, 0.16), (0.12, 0.16, 0.09), (0.26, 0.29, 0.2)]
    shrub = [(0.05, 0.15, 0.04), (0.08, 0.2, 0.05), (0.11, 0.24, 0.06)]
    _cluster(verts, cols, rnd, BROAD, 430, (0.1, 0.55), greens, 0.0)
    _cluster(verts, cols, rnd, FINE, 700, (0.065, 0.24), olive, 0.0)
    _frond(verts, cols, rnd, PALM, 0.0)
    _cluster(verts, cols, rnd, BLOOM, 420, (0.07, 0.6), shrub, 0.0, flowers=110)

    bm = bmesh.new()
    col = bm.loops.layers.float_color.new('Col')
    for tri, cs in zip(verts, cols):
        vs = [bm.verts.new(p) for p in tri]
        try:
            f = bm.faces.new(vs)
        except ValueError:
            continue
        for loop, c in zip(f.loops, cs):
            loop[col] = (*c, 1.0)
    me = bpy.data.meshes.new('leaves')
    bm.to_mesh(me)
    bm.free()
    m = bpy.data.materials.new('leaves')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    em = nt.nodes.new('ShaderNodeEmission')
    attr = nt.nodes.new('ShaderNodeAttribute')
    attr.attribute_name = 'Col'
    nt.links.new(attr.outputs['Color'], em.inputs['Color'])
    nt.links.new(em.outputs[0], out.inputs[0])
    me.materials.append(m)
    scene = bpy.context.scene
    scene.collection.objects.link(bpy.data.objects.new('leaves', me))

    cam = bpy.data.cameras.new('cam')
    cam.type = 'ORTHO'
    cam.ortho_scale = 2.0
    co = bpy.data.objects.new('cam', cam)
    co.location = (1.0, 1.0, 3.0)
    scene.collection.objects.link(co)
    scene.camera = co
    scene.world = bpy.data.worlds.new('w')
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 16
    scene.cycles.use_denoising = False
    scene.render.film_transparent = True
    scene.render.resolution_x = scene.render.resolution_y = size
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.view_settings.view_transform = 'Standard'
    tmp = os.path.join(out_dir, '_leaves.png')
    scene.render.filepath = tmp
    bpy.ops.render.render(write_still=True)

    # Spread the leaf colours into the transparent pixels so mipmaps keep no dark fringe.
    import numpy as np
    img = bpy.data.images.load(tmp)
    w, h = img.size
    px = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)
    rgb, a = px[..., :3].copy(), px[..., 3:4].copy()
    solid = (a > 0.5).astype(np.float32)
    acc, wt = rgb * solid, solid.copy()
    for _ in range(24):
        acc2 = acc.copy()
        wt2 = wt.copy()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            acc2 += np.roll(acc, (dy, dx), (0, 1))
            wt2 += np.roll(wt, (dy, dx), (0, 1))
        empty = wt < 1e-4
        acc = np.where(empty, acc2, acc)
        wt = np.where(empty, wt2, wt)
    fill = acc / np.maximum(wt, 1e-4)
    px[..., :3] = np.where(a > 0.5, rgb, fill)
    img.pixels[:] = px.reshape(-1).tolist()
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.render.image_settings.quality = 85
    img.save_render(os.path.join(out_dir, 'leaves.webp'))
    os.remove(tmp)


# ---------------------------------------------------------------- leaf cards

class Cards:
    """Collects leaf cards and trunk-free foliage into one mesh."""

    def __init__(self):
        self.pos, self.nrm, self.uv, self.ao, self.faces = [], [], [], [], []

    def card(self, c, normal, size, cell, spin=0.0, ao=1.0, tilt=None, stretch=1.0):
        """A square card centred on c. tilt (a direction) sets its plane; it faces normal by default."""
        f = (tilt or normal).normalized()
        up = Vector((0, 0, 1)) if abs(f.z) < 0.95 else Vector((1, 0, 0))
        r = f.cross(up).normalized()
        u = r.cross(f).normalized()
        rot = Matrix.Rotation(spin, 3, f)
        r, u = rot @ r, rot @ u
        hs = size / 2
        corners = ((-1, -1), (1, -1), (1, 1), (-1, 1))
        base = len(self.pos)
        inset = 0.01
        for sx, sy in corners:
            self.pos.append(c + r * sx * hs + u * sy * hs * stretch)
            self.nrm.append(normal.normalized())
            self.uv.append((cell[0] * 0.5 + inset + (sx + 1) / 2 * (0.5 - 2 * inset), cell[1] * 0.5 + inset + (sy + 1) / 2 * (0.5 - 2 * inset)))
            self.ao.append(ao)
        self.faces.append((base, base + 1, base + 2, base + 3))

    def strip(self, points, widths, sides, normals, cell, ao, fold=0.12):
        """A bent card along points (a palm frond): u runs along, v across."""
        n = len(points)
        base = len(self.pos)
        for i, (p, w, s, nm) in enumerate(zip(points, widths, sides, normals)):
            t = i / (n - 1)
            for k, v in ((-1, 0.0), (0, 0.5), (1, 1.0)):
                q = p + s * k * w / 2 + nm * (fold * w if k == 0 else 0.0)
                self.pos.append(q)
                self.nrm.append(nm.normalized())
                self.uv.append((cell[0] * 0.5 + 0.01 + t * 0.48, cell[1] * 0.5 + 0.01 + v * 0.48))
                self.ao.append(ao[i])
        for i in range(n - 1):
            a = base + i * 3
            b = a + 3
            self.faces.append((a, b, b + 1, a + 1))
            self.faces.append((a + 1, b + 1, b + 2, a + 2))

    def finish(self, name, material):
        me = bpy.data.meshes.new(name)
        me.from_pydata([tuple(p) for p in self.pos], [], self.faces)
        uv = me.uv_layers.new(name='UVMap')
        for poly in me.polygons:
            for li in poly.loop_indices:
                uv.data[li].uv = self.uv[me.loops[li].vertex_index]
        col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        for i, a in enumerate(self.ao):
            col.data[i].color = (a, a, a, 1.0)
        me.color_attributes.active_color = col
        me.update()
        me.normals_split_custom_set_from_vertices([tuple(n) for n in self.nrm])
        me.materials.append(material)
        ob = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(ob)
        return ob


def crown(cards, rnd, centre, radii, n, size, cell, ao_floor=0.35):
    """A crown of n cards filling an ellipsoid, most of them near its surface."""
    for _ in range(n):
        while True:
            d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))
            if 0.05 < d.length <= 1.0:
                break
        d = d.normalized() * (0.45 + 0.55 * rnd.random() ** 0.5)
        p = centre + Vector((d.x * radii[0], d.y * radii[1], d.z * radii[2]))
        out = Vector((d.x / radii[0], d.y / radii[1], d.z / radii[2])).normalized()
        normal = (out + Vector((0, 0, 0.35))).normalized()
        face = (out + Vector((rnd.uniform(-0.8, 0.8), rnd.uniform(-0.8, 0.8), rnd.uniform(-0.6, 0.9)))).normalized()
        depth = d.length
        ao = ao_floor + (1 - ao_floor) * min(1.0, 0.35 + 0.65 * depth) * (0.65 + 0.35 * (d.z * 0.5 + 0.5))
        s = size * (0.8 + rnd.random() * 0.4)
        cards.card(p, normal, s, cell, rnd.random() * math.tau, ao, tilt=face)


def bush(cards, rnd, c, r, cell=BLOOM, n=7, spill=None, ao_floor=0.45):
    """A small shrub of n cards; spill (a direction) adds trailing cards hanging over an edge."""
    crown(cards, rnd, c + Vector((0, 0, r * 0.35)), (r, r, r * 0.75), n, r * 1.25, cell, ao_floor)
    if spill is not None:
        for k in range(rnd.randint(1, 3)):
            off = Vector((spill.y, -spill.x, 0)) * rnd.uniform(-r, r)
            drop = rnd.uniform(0.5, 1.2)
            p = c + spill * (r * 0.8) + off + Vector((0, 0, -drop * 0.5))
            normal = (spill + Vector((0, 0, 0.2))).normalized()
            cards.card(p, normal, r * 1.1, cell, rnd.uniform(-0.3, 0.3), 0.7, tilt=spill, stretch=1.0 + drop)


def branch(bm, a, b, r0, r1, seg=7):
    """A tapered cylinder from a to b."""
    d = b - a
    m = Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    bmesh.ops.create_cone(bm, cap_ends=False, segments=seg, radius1=r0, radius2=r1, depth=d.length, matrix=m)
