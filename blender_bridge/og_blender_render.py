"""
OG Animation Studio — Universal Blender Batch Renderer Bridge
Usage:
  1. In OG Animation Studio, click Export -> Blender Script (.py)
  2. Run headless via Blender CLI:
       blender --background --python og_blender_render.py -- --script my_scene_blender.py
"""
import os
import subprocess
import sys

def render_with_blender(script_path: str, blender_bin: str = "blender"):
    if not os.path.exists(script_path):
        print(f"[OG Bridge] Script not found: {script_path}")
        sys.exit(1)
    cmd = [blender_bin, "--background", "--python", script_path, "--render-anim"]
    print("[OG Bridge] Running:", " ".join(cmd))
    subprocess.run(cmd, check=True)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python og_blender_render.py <exported_scene_blender.py>")
        sys.exit(0)
    render_with_blender(sys.argv[1])
