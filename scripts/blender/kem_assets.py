"""Model the KEM home-sequence assets in Blender and export them for three.js.

Blender is Z-up; the glTF exporter turns that into three's Y-up, so the
footprint is modelled in X/Y and height in Z. Blender -Y becomes three +Z
(the public square in front of the tower).

Outputs (argv[1] = output dir):
  tower.glb    Slab, Column, Glass, Frame, Crown, CrownGlow, Podium, PodiumGlow, Trees
  roofkit.glb  Roof0, Roof1, Roof2 (rooftop plant for the city blocks)
  night.hdr    equirectangular night environment for reflections
"""

import math
import os
import sys

import bpy  # noqa: I001  (bpy must load before bmesh)
import bmesh
from mathutils import Matrix, Vector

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
    )


# ---------------------------------------------------------------- tower parts

def build_tower():
    reset()
    concrete = material('Concrete', (0.55, 0.57, 0.6), 0.0, 0.85)
    glass = material('Glass', (0.02, 0.08, 0.1), 0.0, 0.05, alpha=0.6)
    alu = material('Aluminium', (0.42, 0.45, 0.5), 1.0, 0.32)
    glow = material('Glow', (0.1, 0.7, 0.8), emit=(0.1, 0.7, 0.8))
    stone = material('Stone', (0.18, 0.19, 0.21), 0.0, 0.7)
    leaf = material('Leaf', (0.05, 0.16, 0.1), 0.0, 0.8)

    # Slab: 0.38 deep, nosed edge so each floor reads as a crisp horizontal line.
    bm = bmesh.new()
    add_prism(bm, octagon(HALF + 0.3, CHAMFER + 0.12), -0.19, 0.19)
    add_ring(bm, octagon(HALF + 0.42, CHAMFER + 0.17), octagon(HALF + 0.28, CHAMFER + 0.11), -0.05, 0.05)
    obj_from('Slab', bm, concrete)

    # Column: rounded, unit height (scaled to the floor height), centred.
    bm = bmesh.new()
    add_cyl(bm, 0, 0, -0.5, 0.5, 0.3, seg=16)
    obj_from('Column', bm, concrete, smooth=True)

    # Glass: one floor of curtain wall, unit height from 0 to 1, outer faces only.
    bm = bmesh.new()
    poly = octagon(HALF + 0.15, CHAMFER)
    lo = [bm.verts.new((x, y, 0.0)) for x, y in poly]
    hi = [bm.verts.new((x, y, 1.0)) for x, y in poly]
    for i in range(8):
        j = (i + 1) % 8
        bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
    obj_from('Glass', bm, glass)

    # Frame: aluminium fins every 2 m and a spandrel band at the slab, unit height.
    bm = bmesh.new()
    add_ring(bm, octagon(HALF + 0.32, CHAMFER + 0.05), octagon(HALF + 0.12, CHAMFER - 0.02), 0.0, 0.1)
    span = HALF - CHAMFER
    steps = int(round(span * 2 / 2.0))
    for side in range(4):
        rot = side * math.pi / 2
        for k in range(steps + 1):
            t = -span + k * (span * 2 / steps)
            # fin depth alternates so the façade has rhythm
            depth = 0.55 if k % 2 == 0 else 0.32
            local = Vector((t, -(HALF + 0.15 + depth / 2), 0.5))
            local.rotate(Matrix.Rotation(rot, 3, 'Z'))
            add_box(bm, local.x, local.y, local.z, 0.09, depth, 1.0, rot)
    # corner fins on the chamfers
    for sx in (-1, 1):
        for sy in (-1, 1):
            hh = HALF + 0.15
            n = Vector((sx, sy, 0)).normalized()
            c = Vector((sx * (hh - CHAMFER / 2), sy * (hh - CHAMFER / 2), 0.5)) + n * 0.3
            add_box(bm, c.x, c.y, c.z, 0.12, 0.6, 1.0, math.atan2(-n.x, n.y))
    obj_from('Frame', bm, alu)

    # Crown: tapering fin cage with a ring and a slim mast, base at 0.
    bm = bmesh.new()
    add_ring(bm, octagon(HALF + 0.5, CHAMFER + 0.2), octagon(HALF - 0.2, CHAMFER), 0.0, 0.8)
    add_prism(bm, octagon(HALF - 2.5, CHAMFER - 0.4), 0.0, 3.2)
    ring_z = 7.0
    add_ring(bm, octagon(HALF - 0.6, CHAMFER), octagon(HALF - 1.1, CHAMFER - 0.2), ring_z, ring_z + 0.5)
    for side in range(4):
        rot = side * math.pi / 2
        for k in range(-3, 4):
            t = k * 2.0
            if abs(t) > HALF - CHAMFER:
                continue
            h = ring_z + 0.5 + (1.5 - abs(k) * 0.35)
            outer = Vector((t, -(HALF + 0.15), 0))
            inner = Vector((t * 0.93, -(HALF - 0.85), 0))
            for v in (outer, inner):
                v.rotate(Matrix.Rotation(rot, 3, 'Z'))
            # a sloped fin: from the slab edge at the bottom to the ring at the top
            v0 = [bm.verts.new((outer.x, outer.y, 0.8)), bm.verts.new((inner.x, inner.y, 0.8)),
                  bm.verts.new((inner.x, inner.y, h)), bm.verts.new((outer.x * 0.97, outer.y * 0.97, h - 0.6))]
            off = Vector((0.06, 0, 0))
            off.rotate(Matrix.Rotation(rot, 3, 'Z'))
            v1 = [bm.verts.new(v.co + off) for v in v0]
            for v in v0:
                v.co -= off
            bm.faces.new(v0)
            bm.faces.new(list(reversed(v1)))
            for i in range(4):
                j = (i + 1) % 4
                bm.faces.new((v0[j], v0[i], v1[i], v1[j]))
    add_cyl(bm, 0, 0, 3.2, 16.0, 0.35, seg=12, r_top=0.08)
    add_box(bm, 0, 0, 5.0, 2.2, 2.2, 1.0)
    obj_from('Crown', bm, alu, weld=False)

    bm = bmesh.new()
    add_ring(bm, octagon(HALF + 0.52, CHAMFER + 0.21), octagon(HALF + 0.38, CHAMFER + 0.16), 0.62, 0.78)
    add_ring(bm, octagon(HALF - 0.58, CHAMFER + 0.01), octagon(HALF - 0.7, CHAMFER - 0.03), ring_z + 0.5, ring_z + 0.62)
    add_sphere(bm, 0, 0, 16.1, 0.28, sub=2)
    obj_from('CrownGlow', bm, glow)

    # Podium: stepped plinth, plaza paving, planters, an entrance canopy toward the square.
    bm = bmesh.new()
    add_prism(bm, rounded_rect(15, 15, 2.5, 6), 0.0, 0.25)
    add_prism(bm, rounded_rect(13.6, 13.6, 2.0, 6), 0.25, 0.5)
    add_prism(bm, octagon(HALF + 1.6, CHAMFER + 0.6), 0.5, 0.75)
    # entrance steps on the square side (Blender -Y)
    for s in range(3):
        add_box(bm, 0, -15.2 - s * 0.6, 0.125 * (3 - s) - 0.06, 8.0, 0.6, 0.25 * (3 - s))
    # canopy: a thin cantilevered blade on two slim posts
    add_box(bm, 0, -11.2, 4.6, 9.0, 5.0, 0.25)
    for x in (-4.0, 4.0):
        add_cyl(bm, x, -13.2, 0.5, 4.5, 0.12, seg=10)
    # planters along the plinth
    for x in (-10.5, -6.5, 6.5, 10.5):
        add_box(bm, x, -12.0, 0.95, 2.6, 1.6, 0.9)
    for y in (-6.0, -1.0, 4.0, 9.0):
        for x in (-12.0, 12.0):
            add_box(bm, x, y, 0.95, 1.6, 2.6, 0.9)
    for x in (-9.0, -3.0, 3.0, 9.0):
        add_box(bm, x, 12.0, 0.95, 2.6, 1.6, 0.9)
    obj_from('Podium', bm, stone, weld=False)

    bm = bmesh.new()
    # light lines under the plinth steps and under the canopy edge
    add_ring(bm, rounded_rect(15.05, 15.05, 2.5, 6), rounded_rect(14.95, 14.95, 2.45, 6), 0.2, 0.25)
    add_ring(bm, rounded_rect(13.65, 13.65, 2.0, 6), rounded_rect(13.55, 13.55, 1.96, 6), 0.45, 0.5)
    add_box(bm, 0, -13.68, 4.46, 9.0, 0.06, 0.04)
    obj_from('PodiumGlow', bm, glow, weld=False)

    bm = bmesh.new()
    spots = [(-10.5, -12.0), (-6.5, -12.0), (6.5, -12.0), (10.5, -12.0)]
    spots += [(x, y) for y in (-6.0, -1.0, 4.0, 9.0) for x in (-12.0, 12.0)]
    spots += [(x, 12.0) for x in (-9.0, -3.0, 3.0, 9.0)]
    for i, (x, y) in enumerate(spots):
        r = 0.85 + 0.25 * ((i * 37) % 5) / 4
        add_cyl(bm, x, y, 1.4, 2.4, 0.1, seg=6)
        add_sphere(bm, x, y, 2.4 + r * 0.8, r, sub=1)
    obj_from('Trees', bm, leaf, weld=False)

    export(os.path.join(OUT, 'tower.glb'),
           ['Slab', 'Column', 'Glass', 'Frame', 'Crown', 'CrownGlow', 'Podium', 'PodiumGlow', 'Trees'])


# ---------------------------------------------------------------- rooftop plant

def build_roofkit():
    reset()
    metal = material('Plant', (0.2, 0.21, 0.23), 0.6, 0.5)

    # Roof0: chillers and a duct run
    bm = bmesh.new()
    add_box(bm, -1.2, 0.8, 0.55, 2.4, 1.4, 1.1)
    add_box(bm, 1.4, 0.8, 0.55, 2.0, 1.4, 1.1)
    for x in (-1.8, -0.6, 1.0, 1.8):
        add_cyl(bm, x, 0.8, 1.1, 1.3, 0.35, seg=10)
    add_box(bm, 0, -1.0, 0.3, 4.5, 0.5, 0.6)
    add_box(bm, 2.0, -1.8, 0.9, 1.0, 1.0, 1.8)
    obj_from('Roof0', bm, metal, weld=False)

    # Roof1: water tanks on a frame
    bm = bmesh.new()
    add_box(bm, 0, 0, 0.3, 4.0, 2.2, 0.6)
    for x in (-1.1, 1.1):
        add_cyl(bm, x, 0, 0.6, 2.4, 0.85, seg=14)
    add_box(bm, -2.0, 1.8, 1.2, 1.4, 1.4, 2.4)
    obj_from('Roof1', bm, metal, weld=False)

    # Roof2: lift overrun with an antenna mast
    bm = bmesh.new()
    add_box(bm, 0, 0, 1.3, 2.8, 2.4, 2.6)
    add_cyl(bm, 0.6, 0.4, 2.6, 9.0, 0.08, seg=6)
    add_cyl(bm, -0.7, -0.5, 2.6, 5.5, 0.05, seg=6)
    add_box(bm, 2.2, -0.8, 0.4, 1.4, 1.4, 0.8)
    obj_from('Roof2', bm, metal, weld=False)

    export(os.path.join(OUT, 'roofkit.glb'), ['Roof0', 'Roof1', 'Roof2'])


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
    build_roofkit()
    build_environment()
    print('done', sorted(os.listdir(OUT)))
