"""Baut das KSV-Logo als dreidimensionales Relief (Blender 5.3, Hintergrundlauf).
Gruen: Skyline-Platte. Gelb: die drei Figuren, erhaben darauf. Export als GLB.
Aufruf: blender.exe -b -P build_relief.py -- <json> <glb-ziel>"""
import json, sys, math
import bpy

argv = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT = argv[0], argv[1]
data = json.load(open(SRC, encoding='utf-8'))
W, H = data['breite'], data['hoehe']
SCALE = 2.0 / W  # Logo ist 2 Einheiten breit

bpy.ops.wm.read_factory_settings(use_empty=True)

def srgb_to_linear(c):
    return tuple((v / 255) ** 2.2 for v in c) + (1.0,)

def material(name, rgb255, rough, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = srgb_to_linear(rgb255)
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    return m

def build_layer(name, rings, depth, z0, mat):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '2D'
    cu.fill_mode = 'BOTH'
    cu.bevel_depth = depth / 2
    cu.bevel_resolution = 0
    cu.use_fill_caps = True
    for ring in rings:
        sp = cu.splines.new('POLY')
        sp.points.add(len(ring) - 1)
        for i, (x, y) in enumerate(ring):
            # Bild-Koordinaten (y nach unten) in Blender-Koordinaten (y nach oben) umrechnen, Mitte auf 0.
            px = (x - W / 2) * SCALE
            py = (H / 2 - y) * SCALE
            sp.points[i].co = (px, py, 0, 1)
        sp.use_cyclic_u = True
    ob = bpy.data.objects.new(name, cu)
    bpy.context.collection.objects.link(ob)
    ob.location.z = z0 + depth / 2
    ob.data.materials.append(mat)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.convert(target='MESH')
    return bpy.context.view_layer.objects.active

green = material('KSV Gruen', data['farben']['gruen'], rough=0.55)
yellow = material('KSV Gelb', data['farben']['gelb'], rough=0.32)

PLATE = 0.10
FIG = 0.14
platte = build_layer('Skyline', data['formen']['gruen'], PLATE, 0.0, green)
figuren = build_layer('Figuren', data['formen']['gelb'], FIG, PLATE, yellow)

# Mitte und Hoehe: Gesamtes auf Ursprung zentrieren, damit die Drehung um die Mitte geht.
for ob in (platte, figuren):
    ob.select_set(False)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
for ob in bpy.data.objects:
    ob.location = (0, 0, -(PLATE + FIG) / 2)

bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=False,
                          export_apply=True, export_yup=True)
print('GLB geschrieben:', OUT)
