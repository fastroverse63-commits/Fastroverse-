// Generates a production-ready Blender 3.x / 4.x Python (bpy) script recreating the active OG Animation scene
// Users can run directly in Blender UI Scripting tab OR headless:
//   blender --background --python og_animation_blender.py --render-anim

function hexToRgbTuple(hex) {
  const clean = (hex || '#f59e0b').replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16) || 0xf59e0b;
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  return `(${r.toFixed(3)}, ${g.toFixed(3)}, ${b.toFixed(3)}, 1.0)`;
}

export function generateBlenderScript(state) {
  const fps = 30;
  const frames = Math.max(30, Math.round((state.duration || 10) * fps));
  const title = (state.projectTitle || 'OG Animation Scene').replace(/"/g, '\\"');
  const objects = state.objects || [];

  const objBlocks = objects.map((o, idx) => {
    const safeName = `${o.name || o.type}_${idx + 1}`.replace(/[^a-zA-Z0-9_]/g, '_');
    // Convert Three.js Y-up (x, y, z) -> Blender Z-up (x, -z, y)
    const bx = Number(o.basePos?.x || 0).toFixed(2);
    const by = Number(-(o.basePos?.z || 0)).toFixed(2);
    const bz = Number(o.basePos?.y || 0).toFixed(2);
    const sc = Number(o.baseScale || 1).toFixed(2);
    const col = hexToRgbTuple(o.color);
    const metal = o.type === 'robot' || o.type === 'car' || o.type === 'trophy' || o.type === 'jet' ? '0.85' : '0.15';
    const rough = o.type === 'car' || o.type === 'trophy' ? '0.18' : '0.45';

    let prim = `bpy.ops.mesh.primitive_cube_add(size=1.4, location=(${bx}, ${by}, ${bz}))`;
    if (['earth', 'saturn', 'portal'].includes(o.type)) {
      prim = `bpy.ops.mesh.primitive_uv_sphere_add(radius=1.5, location=(${bx}, ${by}, ${bz}))`;
    } else if (['rocket', 'tree', 'palm', 'crystal'].includes(o.type)) {
      prim = `bpy.ops.mesh.primitive_cone_add(radius1=0.75, depth=3.2, location=(${bx}, ${by}, ${bz}))`;
    } else if (['hero', 'robot', 'astronaut', 'knight'].includes(o.type)) {
      prim = `bpy.ops.mesh.primitive_cylinder_add(radius=0.55, depth=2.1, location=(${bx}, ${by}, ${Number(bz) + 1.05}))`;
    }

    let animCode = '';
    if (o.anim === 'spin') {
      animCode = `
obj.rotation_euler = (0, 0, 0)
obj.keyframe_insert(data_path="rotation_euler", frame=1)
obj.rotation_euler = (0, 0, 6.28318 * ${Math.max(1, Math.round((state.duration || 10) / 4))})
obj.keyframe_insert(data_path="rotation_euler", frame=${frames})`;
    } else if (o.anim === 'launch') {
      animCode = `
obj.keyframe_insert(data_path="location", frame=1)
obj.location.z += 18.0
obj.keyframe_insert(data_path="location", frame=${frames})`;
    } else if (o.anim === 'drive') {
      animCode = `
obj.location.y -= 8.0
obj.keyframe_insert(data_path="location", frame=1)
obj.location.y += 18.0
obj.keyframe_insert(data_path="location", frame=${frames})`;
    } else if (o.anim === 'float' || o.anim === 'fly') {
      animCode = `
obj.keyframe_insert(data_path="location", frame=1)
obj.location.z += 1.4
obj.keyframe_insert(data_path="location", frame=${Math.round(frames / 2)})
obj.location.z -= 1.4
obj.keyframe_insert(data_path="location", frame=${frames})`;
    }

    return `
# Object ${idx + 1}: ${o.name} (${o.type}) — Anim: ${o.anim}
${prim}
obj = bpy.context.active_object
obj.name = "${safeName}"
obj.scale = (${sc}, ${sc}, ${sc})
mat = bpy.data.materials.new(name="${safeName}_Mat")
mat.use_nodes = True
bsdf = mat.node_tree.nodes.get("Principled BSDF")
if bsdf:
    bsdf.inputs["Base Color"].default_value = ${col}
    bsdf.inputs["Metallic"].default_value = ${metal}
    bsdf.inputs["Roughness"].default_value = ${rough}
obj.data.materials.append(mat)
${animCode}
`;
  }).join('\n');

  const moodBg = state.moodBg || '#0b1020';
  return `"""
OG Animation Studio — Auto-Generated Blender Python Script (bpy)
Project: ${title}
Environment: ${state.envId} | Mood: ${state.moodId} | Camera: ${state.cameraMode}
Duration: ${state.duration}s @ ${fps}fps (${frames} frames)

Run in Blender UI (Scripting tab -> Run Script) OR headless:
  blender --background --python og_animation_blender.py --render-anim
"""
import bpy
import math

# Reset default scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.frame_start = 1
scene.frame_end = ${frames}
scene.render.fps = ${fps}
scene.render.resolution_x = ${state.aspect === '9:16' ? 1080 : state.aspect === '1:1' ? 1080 : 1920}
scene.render.resolution_y = ${state.aspect === '9:16' ? 1920 : 1080}
scene.render.image_settings.file_format = 'FFMPEG'
scene.render.ffmpeg.format = 'MPEG4'
scene.render.ffmpeg.codec = 'H264'
scene.render.filepath = "//og_animation_render.mp4"

# Choose EEVEE Next / EEVEE (fast cinema rendering)
for engine_name in ('BLENDER_EEVEE_NEXT', 'BLENDER_EEVEE', 'CYCLES'):
    try:
        scene.render.engine = engine_name
        break
    except Exception:
        pass

# World environment lighting
world = bpy.data.worlds.new("OG_World")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
if bg:
    bg.inputs["Color"].default_value = ${hexToRgbTuple(moodBg)}
    bg.inputs["Strength"].default_value = 0.85

# Ground plane
bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, 0))
ground = bpy.context.active_object
ground.name = "OG_Ground"
gmat = bpy.data.materials.new("OG_Ground_Mat")
gmat.use_nodes = True
gmat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.08, 0.09, 0.11, 1.0)
gmat.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.42
ground.data.materials.append(gmat)

# Three-Point Cinema Light Rig (Key + Fill + Rim)
def add_light(name, kind, loc, energy, color):
    bpy.ops.object.light_add(type=kind, location=loc)
    l = bpy.context.active_object
    l.name = name
    l.data.energy = energy
    l.data.color = color
    return l

add_light("OG_KeyLight", 'AREA', (8, -9, 11), 1600, (1.0, 0.92, 0.82))
add_light("OG_FillLight", 'AREA', (-9, -6, 6), 550, (0.65, 0.82, 1.0))
add_light("OG_RimLight", 'SPOT', (0, 11, 8), 1400, (0.4, 0.78, 1.0))

# Spawn OG Animation Scene Objects
${objBlocks || '# Add objects inside OG Animation Studio before exporting.'}

# Animated Camera Rig (${state.cameraMode})
bpy.ops.object.camera_add(location=(0, -13, 5.2))
cam = bpy.context.active_object
cam.name = "OG_Camera"
scene.camera = cam
cam.data.lens = 35

target = bpy.data.objects.new("OG_CamTarget", None)
target.location = (0, 0, 1.8)
scene.collection.objects.link(target)
track = cam.constraints.new(type='TRACK_TO')
track.target = target
track.track_axis = 'TRACK_NEGATIVE_Z'
track.up_axis = 'UP_Y'

# Orbit / Push-In Camera Keyframes
for f in range(1, ${frames} + 1, 15):
    p = (f - 1) / max(1, ${frames} - 1)
    angle = p * math.pi * 1.1 - 0.55 if "${state.cameraMode}" in ("orbit", "turntable", "drone") else 0.0
    dist = 14.0 - p * 4.5 if "${state.cameraMode}" == "push_in" else 13.0
    cam.location = (math.sin(angle) * dist, -math.cos(angle) * dist, 4.6 + math.sin(p * math.pi) * 1.6)
    cam.keyframe_insert(data_path="location", frame=f)

print("OG Animation scene successfully built in Blender:", "${title}")
`;
}
