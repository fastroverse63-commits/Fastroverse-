# OG Animation — Free AI 3D Video & Animation Studio

**OG Animation** is a free, offline-ready 3D animation studio powered by Three.js WebGL2, procedural PBR materials, cinematic lighting & VFX emitters, an interactive Hinglish/Hindi/English **AI Director Chat** for live multi-turn video editing, direct **WebM/MP4 video recording with audio**, **Blender Python (`.py`)** script export, and **GLB/OBJ 3D scene export**.

## Downloads

Get ready-to-use builds from the [GitHub Releases](https://github.com/fastroverse63-commits/Fastroverse-/releases) page:

- **`OG-Animation.apk`** — Signed Android app (install directly on Android phones; 100% offline WebGL studio with native `Downloads/OGAnimation/` export bridge).
- **`OG-Animation-Standalone.html`** — Single self-contained HTML app (double-click to run offline in Chrome/Edge/Safari on PC, Mac, or mobile).
- **`OG-Animation-Studio.zip`** — Full source, PWA web build, standalone HTML, and `blender_bridge/og_blender_render.py`.

## Key Features

- **Conversational AI Director Chat (Hinglish + English)**: Type a multi-shot script (`Scene 1: ... Scene 2: ...`) or incremental edits (`"red sports car ko blue karo"`, `"baarish aur bijli add karo"`, `"camera drone flyover karo"`, `"hero ko dance karwao"`, `"title \"MY VIDEO\" likho"`) and edit the **exact same live 3D video** without starting over.
- **22+ Articulated Multi-Part 3D Models**: Hero character, Sci-Fi Mech Robot, Astronaut, Winged Dragon, Warrior Knight, Sports Supercar, Space Rocket, Stealth Jet, Drone, Hoverbike, Smartphone 3D Ad, Trophy, Pine & Palm Trees, Portal Ring, Crystal, Earth & Moon, Saturn, Modern Villa, Campfire, Hero Blade, Treasure Chest.
- **8 Full Cinematic Environments**: Cyberpunk City, Enchanted Jungle, Studio Product Stage, Mars Canyon, Medieval Castle, Ocean Island, Deep Space Cosmos, Concert Arena.
- **9 Real-Time VFX Emitters**: Rain, Snow, Fire & Embers, Explosion/Blast, Smoke/Mist, Lightning Bolts, Confetti, Fireflies/Magic Dust, Speed/Warp Lines.
- **Pro Blender-Grade Controls**: Outliner, TransformControls gizmos (`Move`/`Rotate`/`Scale`), 10 camera motion tracks, 10 lighting moods, ACESFilmic tone mapping, soft PCF shadows, UnrealBloomPass, `.glb`/`.gltf`/`.obj` external model importer (Sketchfab/Mixamo/Blender).
- **Multi-Format Export**: Video (`.webm`/`.mp4` with procedural Web Audio soundtrack, title & subtitles burned in), HD Thumbnail (`.png`), Blender Python Script (`.py`), `.glb`, `.obj`, and `.oganim.json` project save/load.

## Run Locally

```bash
bun install
node build.mjs
node server.js
# Open http://localhost:8080
```

## Build Android APK

```bash
bash android/build_apk.sh
```

## Blender Integration

Export a scene via **Export → Blender Script (.py)**, then open it inside Blender 3.x/4.x or render headlessly:

```bash
blender --background --python blender_bridge/og_blender_render.py -- my_scene_blender.py
```
