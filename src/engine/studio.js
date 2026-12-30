// OG Animation Studio — Core Three.js WebGL2 Engine
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import {
  MODEL_CATALOG,
  ENV_CATALOG,
  buildModel,
  applyModelColor,
  buildEnvironment,
  updateEnvironmentAnimation,
  updateModelAnimation
} from '../models/catalog.js';
import { VFXSystem } from './vfx.js';
import { AudioEngine, speakNarration } from './audio.js';

export const MOOD_PRESETS = [
  { id: 'cyber_night', label: 'Cyber Night', bg: '#070a12', fog: '#080d18', fogDensity: 0.017, hemiTop: '#38bdf8', hemiBot: '#151821', key: '#f59e0b', keyInt: 1.55, fill: '#38bdf8', fillInt: 0.95, rim: '#fb923c', rimInt: 1.9, exposure: 0.92, bloom: 0.22 },
  { id: 'golden_hour', label: 'Golden Hour', bg: '#2b1d14', fog: '#4a2f1d', fogDensity: 0.014, hemiTop: '#fde68a', hemiBot: '#3f2e21', key: '#fb923c', keyInt: 3.1, fill: '#93c5fd', fillInt: 0.9, rim: '#fef08a', rimInt: 1.8, exposure: 1.1, bloom: 0.25 },
  { id: 'studio', label: 'Studio Softbox', bg: '#181c24', fog: '#181c24', fogDensity: 0.012, hemiTop: '#f8fafc', hemiBot: '#1e293b', key: '#ffffff', keyInt: 2.6, fill: '#dbeafe', fillInt: 1.5, rim: '#f59e0b', rimInt: 1.8, exposure: 1.12, bloom: 0.18 },
  { id: 'sunny_day', label: 'Sunny Day', bg: '#5fa4db', fog: '#93c5fd', fogDensity: 0.008, hemiTop: '#e0f2fe', hemiBot: '#57534e', key: '#fff7ed', keyInt: 3.3, fill: '#bae6fd', fillInt: 1.2, rim: '#fef9c3', rimInt: 1.1, exposure: 1.05, bloom: 0.1 },
  { id: 'dramatic_rim', label: 'Dramatic Rim', bg: '#0c0f14', fog: '#0f131a', fogDensity: 0.022, hemiTop: '#94a3b8', hemiBot: '#111827', key: '#fef3c7', keyInt: 1.9, fill: '#334155', fillInt: 0.7, rim: '#f97316', rimInt: 3.4, exposure: 1.18, bloom: 0.34 },
  { id: 'mars_sunset', label: 'Mars Sunset', bg: '#451a10', fog: '#7c2d12', fogDensity: 0.019, hemiTop: '#fdba74', hemiBot: '#431407', key: '#fb923c', keyInt: 3.0, fill: '#fca5a5', fillInt: 1.0, rim: '#fde047', rimInt: 1.9, exposure: 1.08, bloom: 0.2 },
  { id: 'storm', label: 'Stormy Night', bg: '#0a1220', fog: '#111c2d', fogDensity: 0.028, hemiTop: '#64748b', hemiBot: '#0f172a', key: '#bae6fd', keyInt: 1.5, fill: '#38bdf8', fillInt: 0.9, rim: '#e0f2fe', rimInt: 2.2, exposure: 1.05, bloom: 0.3 },
  { id: 'sunset', label: 'Ocean Sunset', bg: '#3b242c', fog: '#7c3f3d', fogDensity: 0.013, hemiTop: '#fdba74', hemiBot: '#1e3a5f', key: '#f97316', keyInt: 3.2, fill: '#60a5fa', fillInt: 1.1, rim: '#fde047', rimInt: 2.1, exposure: 1.1, bloom: 0.28 },
  { id: 'deep_space', label: 'Deep Space', bg: '#04060c', fog: '#04060c', fogDensity: 0.002, hemiTop: '#60a5fa', hemiBot: '#090d16', key: '#fff7ed', keyInt: 2.9, fill: '#38bdf8', fillInt: 0.9, rim: '#f59e0b', rimInt: 2.2, exposure: 1.16, bloom: 0.45 },
  { id: 'moonlight', label: 'Moonlight', bg: '#0b1426', fog: '#101d36', fogDensity: 0.018, hemiTop: '#93c5fd', hemiBot: '#0f172a', key: '#cbd5e1', keyInt: 1.8, fill: '#38bdf8', fillInt: 1.1, rim: '#e2e8f0', rimInt: 2.3, exposure: 1.12, bloom: 0.26 }
];

export const CAMERA_MODES = [
  { id: 'orbit', label: 'Slow Orbit' },
  { id: 'push_in', label: 'Hero Push-In' },
  { id: 'zoom_out', label: 'Reveal Zoom Out' },
  { id: 'crane_up', label: 'Crane Rise' },
  { id: 'low_angle', label: 'Epic Low Angle' },
  { id: 'chase', label: 'Chase Cam' },
  { id: 'handheld', label: 'Action Handheld' },
  { id: 'drone', label: 'Drone Flyover' },
  { id: 'turntable', label: '360 Turntable' },
  { id: 'static', label: 'Free / Manual' }
];

export class OGStudio {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.cb = callbacks;
    this.projectTitle = 'Cyberpunk City Chase';
    this.duration = 10; // seconds
    this.currentTime = 0;
    this.playing = true;
    this.loop = true;
    this.speed = 1.0;
    this.aspect = '16:9';
    this.cameraMode = 'orbit';
    this.moodId = 'cyber_night';
    this.envId = 'cyber_city';
    this.titleText = 'OG ANIMATION';
    this.subtitleText = '';
    this.showOverlays = true;
    this.bloomEnabled = true;
    this.shadowsEnabled = true;
    this.fogMultiplier = 1.0;
    this.voiceEnabled = false;
    this.items = []; // { id, name, type, object, basePos, baseRot, baseScale, color, anim, animSpeed, visible }
    this.shots = []; // [{ id, start, end, label, cameraMode, subtitle }]
    this.selectedId = null;
    this.envGroup = null;
    this.undoStack = [];
    this.redoStack = [];
    this.nextId = 1;
    this.recording = false;
    this.audio = new AudioEngine();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.lastFrameTs = performance.now();
    this.fpsAccum = 0;
    this.fpsFrames = 0;
    this.fps = 60;
    this.disposed = false;
    this.userDraggingOrbit = false;
    this.gizmoMode = 'orbit';
    this.activeShotIndex = -1;

    this._initRenderer();
    this._initLights();
    this._initControls();
    this.vfx = new VFXSystem(this.scene);
    this._initCompositeCanvas();
    this._bindEvents();
    this.loadPresetScene('cyberpunk_chase', { recordUndo: false });
    requestAnimationFrame(() => this._animate());
  }

  _initRenderer() {
    this.scene = new THREE.Scene();
    const w = Math.max(320, this.container.clientWidth || 800);
    const h = Math.max(240, this.container.clientHeight || 500);

    this.camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 260);
    this.camera.position.set(0, 5.2, 13.5);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.domElement.id = 'og-webgl-canvas';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.container.appendChild(this.renderer.domElement);

    // Procedural IBL reflections (no external HDR required)
    try {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();
    } catch {}

    // Safe post-processing UnrealBloomPass
    this.composer = null;
    this.bloomPass = null;
    try {
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.22, 0.32, 0.95);
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new OutputPass());
    } catch {
      this.composer = null;
    }

    this.scene.background = new THREE.Color('#090d16');
    this.scene.fog = new THREE.FogExp2('#0b1220', 0.018);
  }

  _initLights() {
    this.hemiLight = new THREE.HemisphereLight('#38bdf8', '#1e1b24', 0.9);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight('#fbbf24', 2.2);
    this.keyLight.position.set(12, 18, 12);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 65;
    const d = 18;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight('#38bdf8', 1.2);
    this.fillLight.position.set(-14, 9, 8);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.DirectionalLight('#f59e0b', 2.4);
    this.rimLight.position.set(0, 10, -16);
    this.scene.add(this.rimLight);
  }

  _initControls() {
    this.orbit = new OrbitControls(this.camera, this.renderer.domElement);
    this.orbit.enableDamping = true;
    this.orbit.dampingFactor = 0.07;
    this.orbit.target.set(0, 1.8, 0);
    this.orbit.maxDistance = 60;
    this.orbit.minDistance = 2.0;

    this.orbit.addEventListener('start', () => {
      this.userDraggingOrbit = true;
    });
    this.orbit.addEventListener('end', () => {
      this.userDraggingOrbit = false;
    });

    this.transform = new TransformControls(this.camera, this.renderer.domElement);
    this.transform.setSize(0.8);
    this.transform.addEventListener('dragging-changed', (e) => {
      this.orbit.enabled = !e.value;
      if (!e.value && this.selectedId) {
        const item = this.getItem(this.selectedId);
        if (item) {
          item.basePos.copy(item.object.position);
          item.baseRot.copy(item.object.rotation);
          item.baseScale = Math.max(0.1, Number(((item.object.scale.x + item.object.scale.y + item.object.scale.z) / 3).toFixed(2)));
          this._notify();
        }
      }
    });
    // Three.js r170+ exposes gizmo Object3D via getHelper()
    const helper = typeof this.transform.getHelper === 'function' ? this.transform.getHelper() : this.transform;
    this.scene.add(helper);
  }

  _initCompositeCanvas() {
    this.exportCanvas = document.createElement('canvas');
    this.exportCanvas.width = 1280;
    this.exportCanvas.height = 720;
    this.exportCtx = this.exportCanvas.getContext('2d');
  }

  _bindEvents() {
    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);

    // Click to select object in viewport
    let downX = 0; let downY = 0;
    this.renderer.domElement.addEventListener('pointerdown', (e) => {
      downX = e.clientX; downY = e.clientY;
    });
    this.renderer.domElement.addEventListener('pointerup', (e) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const roots = this.items.map((it) => it.object);
      const hits = this.raycaster.intersectObjects(roots, true);
      if (hits.length > 0) {
        let obj = hits[0].object;
        while (obj && !obj.userData.ogItemId) obj = obj.parent;
        if (obj && obj.userData.ogItemId) {
          this.selectObject(obj.userData.ogItemId);
          return;
        }
      }
      this.selectObject(null);
    });
  }

  resize() {
    if (!this.container || !this.renderer) return;
    const w = Math.max(240, this.container.clientWidth);
    const h = Math.max(200, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.composer) this.composer.setSize(w, h);
    if (this.bloomPass) this.bloomPass.setSize(w, h);
  }

  // ---- Snapshot / Undo / Redo ----
  serializeState() {
    return {
      version: '1.0.0',
      projectTitle: this.projectTitle,
      duration: this.duration,
      aspect: this.aspect,
      cameraMode: this.cameraMode,
      moodId: this.moodId,
      moodBg: (MOOD_PRESETS.find((m) => m.id === this.moodId) || MOOD_PRESETS[0]).bg,
      envId: this.envId,
      titleText: this.titleText,
      subtitleText: this.subtitleText,
      bloomEnabled: this.bloomEnabled,
      shadowsEnabled: this.shadowsEnabled,
      fogMultiplier: this.fogMultiplier,
      audioMood: this.audio.mood,
      vfx: this.vfx.list(),
      shots: this.shots.map((s) => ({ ...s })),
      objects: this.items
        .filter((it) => it.type !== 'imported')
        .map((it) => ({
          id: it.id,
          name: it.name,
          type: it.type,
          color: it.color,
          anim: it.anim,
          animSpeed: it.animSpeed,
          visible: it.visible,
          basePos: { x: it.basePos.x, y: it.basePos.y, z: it.basePos.z },
          baseRot: { x: it.baseRot.x, y: it.baseRot.y, z: it.baseRot.z },
          baseScale: it.baseScale
        }))
    };
  }

  pushUndo() {
    this.undoStack.push(JSON.stringify(this.serializeState()));
    if (this.undoStack.length > 25) this.undoStack.shift();
    this.redoStack = [];
  }

  undo() {
    if (!this.undoStack.length) return false;
    this.redoStack.push(JSON.stringify(this.serializeState()));
    const snap = JSON.parse(this.undoStack.pop());
    this.restoreState(snap);
    return true;
  }

  redo() {
    if (!this.redoStack.length) return false;
    this.undoStack.push(JSON.stringify(this.serializeState()));
    const snap = JSON.parse(this.redoStack.pop());
    this.restoreState(snap);
    return true;
  }

  restoreState(data) {
    this.projectTitle = data.projectTitle || 'OG Animation';
    this.duration = Math.max(4, Math.min(60, Number(data.duration) || 10));
    this.aspect = data.aspect || '16:9';
    this.cameraMode = data.cameraMode || 'orbit';
    this.titleText = data.titleText ?? '';
    this.subtitleText = data.subtitleText ?? '';
    this.bloomEnabled = data.bloomEnabled !== false;
    this.shadowsEnabled = data.shadowsEnabled !== false;
    this.fogMultiplier = Number(data.fogMultiplier ?? 1);
    this.renderer.shadowMap.enabled = this.shadowsEnabled;
    if (data.audioMood) this.audio.mood = data.audioMood;
    this.shots = Array.isArray(data.shots) ? data.shots.map((s) => ({ ...s })) : [];

    this.setEnvironment(data.envId || 'studio', { silent: true });
    this.setMood(data.moodId || 'cyber_night', { silent: true });

    this.clearObjects({ silent: true });
    (data.objects || []).forEach((o) => {
      this.addModel(o.type, {
        name: o.name,
        color: o.color,
        anim: o.anim,
        animSpeed: o.animSpeed,
        position: [o.basePos?.x || 0, o.basePos?.y || 0, o.basePos?.z || 0],
        rotation: [o.baseRot?.x || 0, o.baseRot?.y || 0, o.baseRot?.z || 0],
        scale: o.baseScale || 1,
        visible: o.visible !== false,
        silent: true
      });
    });

    this.vfx.clear();
    (data.vfx || []).forEach((id) => this.vfx.add(id));
    this._notify();
  }

  // ---- Environment & Mood ----
  setEnvironment(envId, { silent = false } = {}) {
    const valid = ENV_CATALOG.find((e) => e.id === envId) || ENV_CATALOG[0];
    if (this.envGroup) {
      this.scene.remove(this.envGroup);
      this.envGroup.traverse((c) => {
        if (c.geometry) c.geometry.dispose();
        if (c.material) {
          if (Array.isArray(c.material)) c.material.forEach((m) => m.dispose());
          else c.material.dispose();
        }
      });
    }
    this.envId = valid.id;
    this.envGroup = buildEnvironment(valid.id);
    this.scene.add(this.envGroup);
    if (!silent) this._notify();
  }

  setMood(moodId, { silent = false } = {}) {
    const m = MOOD_PRESETS.find((x) => x.id === moodId) || MOOD_PRESETS[0];
    this.moodId = m.id;
    this.scene.background = new THREE.Color(m.bg);
    this.scene.fog = new THREE.FogExp2(m.fog, m.fogDensity * this.fogMultiplier);
    this.hemiLight.color.set(m.hemiTop);
    this.hemiLight.groundColor.set(m.hemiBot);
    this.keyLight.color.set(m.key);
    this.keyLight.intensity = m.keyInt;
    this.fillLight.color.set(m.fill);
    this.fillLight.intensity = m.fillInt;
    this.rimLight.color.set(m.rim);
    this.rimLight.intensity = m.rimInt;
    this.renderer.toneMappingExposure = m.exposure;
    if (this.bloomPass) this.bloomPass.strength = m.bloom;
    if (!silent) this._notify();
  }

  setFogMultiplier(mult) {
    this.fogMultiplier = mult;
    const m = MOOD_PRESETS.find((x) => x.id === this.moodId) || MOOD_PRESETS[0];
    this.scene.fog = new THREE.FogExp2(m.fog, m.fogDensity * mult);
  }

  setBloom(enabled, strength) {
    this.bloomEnabled = enabled;
    if (this.bloomPass && typeof strength === 'number') this.bloomPass.strength = strength;
    this._notify();
  }

  setShadows(enabled) {
    this.shadowsEnabled = enabled;
    this.renderer.shadowMap.enabled = enabled;
    this.keyLight.castShadow = enabled;
    this._notify();
  }

  setCameraMode(mode) {
    this.cameraMode = mode;
    this._notify();
  }

  setTransformMode(mode) {
    this.gizmoMode = mode;
    if (mode === 'orbit') {
      this.transform.detach();
    } else {
      this.transform.setMode(mode);
      const item = this.getItem(this.selectedId);
      if (item) this.transform.attach(item.object);
    }
  }

  resetCamera() {
    this.camera.position.set(0, 5.2, 13.5);
    this.orbit.target.set(0, 1.8, 0);
    this.orbit.update();
  }

  // ---- Objects CRUD ----
  addModel(typeId, opts = {}) {
    const meta = MODEL_CATALOG.find((m) => m.id === typeId) || MODEL_CATALOG[0];
    const obj = buildModel(meta.id, opts.color);
    const id = `og_${this.nextId++}`;
    obj.userData.ogItemId = id;
    obj.traverse((c) => { c.userData.ogItemId = id; });

    const count = this.items.length;
    const autoX = opts.position ? opts.position[0] : (count === 0 ? 0 : ((count % 2 === 1 ? 1 : -1) * Math.ceil(count / 2) * 2.8));
    const autoY = opts.position ? opts.position[1] : (meta.id === 'dragon' || meta.id === 'jet' ? 1.8 : 0);
    const autoZ = opts.position ? opts.position[2] : (count > 2 ? -2.2 : 0);
    const basePos = new THREE.Vector3(autoX, autoY, autoZ);
    const baseRot = new THREE.Euler(opts.rotation?.[0] || 0, opts.rotation?.[1] || 0, opts.rotation?.[2] || 0);
    const baseScale = opts.scale || 1;

    obj.position.copy(basePos);
    obj.rotation.copy(baseRot);
    obj.scale.setScalar(baseScale);
    obj.visible = opts.visible !== false;
    this.scene.add(obj);

    const item = {
      id,
      name: opts.name || meta.name,
      type: meta.id,
      object: obj,
      basePos,
      baseRot,
      baseScale,
      color: opts.color || meta.defaultColor,
      anim: opts.anim || meta.defaultAnim || 'idle',
      animSpeed: opts.animSpeed || 1,
      visible: obj.visible
    };
    this.items.push(item);
    if (!opts.silent) {
      this.selectObject(id);
      this._notify();
    }
    return item;
  }

  getItem(id) {
    return this.items.find((x) => x.id === id) || null;
  }

  selectObject(id) {
    this.selectedId = id;
    const item = this.getItem(id);
    if (item && this.gizmoMode && this.gizmoMode !== 'orbit') {
      this.transform.attach(item.object);
    } else {
      this.transform.detach();
    }
    this._notify();
  }

  updateItem(id, patch = {}) {
    const item = this.getItem(id);
    if (!item) return;
    if (patch.name !== undefined) item.name = patch.name;
    if (patch.color !== undefined) {
      item.color = patch.color;
      applyModelColor(item.object, patch.color);
    }
    if (patch.anim !== undefined) item.anim = patch.anim;
    if (patch.animSpeed !== undefined) item.animSpeed = Number(patch.animSpeed) || 1;
    if (patch.baseScale !== undefined) {
      item.baseScale = Math.max(0.1, Math.min(8, Number(patch.baseScale) || 1));
      item.object.scale.setScalar(item.baseScale);
    }
    if (patch.visible !== undefined) {
      item.visible = !!patch.visible;
      item.object.visible = item.visible;
    }
    if (patch.pos) {
      item.basePos.set(patch.pos[0], patch.pos[1], patch.pos[2]);
      item.object.position.copy(item.basePos);
    }
    if (patch.rot) {
      item.baseRot.set(patch.rot[0], patch.rot[1], patch.rot[2]);
      item.object.rotation.copy(item.baseRot);
    }
    this._notify();
  }

  duplicateItem(id) {
    const it = this.getItem(id);
    if (!it || it.type === 'imported') return null;
    this.pushUndo();
    return this.addModel(it.type, {
      name: `${it.name} Copy`,
      color: it.color,
      anim: it.anim,
      animSpeed: it.animSpeed,
      position: [it.basePos.x + 2.4, it.basePos.y, it.basePos.z + 0.5],
      rotation: [it.baseRot.x, it.baseRot.y, it.baseRot.z],
      scale: it.baseScale
    });
  }

  removeItem(id) {
    const idx = this.items.findIndex((x) => x.id === id);
    if (idx < 0) return false;
    const [item] = this.items.splice(idx, 1);
    if (this.selectedId === id) {
      this.selectedId = null;
      this.transform.detach();
    }
    this.scene.remove(item.object);
    item.object.traverse((c) => {
      if (c.geometry) c.geometry.dispose();
    });
    this._notify();
    return true;
  }

  clearObjects({ silent = false } = {}) {
    this.transform.detach();
    this.selectedId = null;
    this.items.forEach((item) => {
      this.scene.remove(item.object);
      item.object.traverse((c) => { if (c.geometry) c.geometry.dispose(); });
    });
    this.items = [];
    if (!silent) this._notify();
  }

  // ---- External 3D Model Import (.glb / .gltf / .obj) ----
  async importModelFile(file) {
    const name = file.name.replace(/\.[^.]+$/, '');
    const ext = file.name.split('.').pop().toLowerCase();
    const url = URL.createObjectURL(file);
    try {
      let root;
      if (ext === 'glb' || ext === 'gltf') {
        const loader = new GLTFLoader();
        const gltf = await loader.loadAsync(url);
        root = gltf.scene;
      } else if (ext === 'obj') {
        const loader = new OBJLoader();
        root = await loader.loadAsync(url);
      } else {
        throw new Error('Supported formats: .glb, .gltf, .obj');
      }
      // Normalize scale to ~3 units tall
      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3();
      box.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z, 0.01);
      const s = 3.2 / maxDim;
      root.scale.setScalar(s);
      const center = new THREE.Vector3();
      box.getCenter(center);
      root.position.set(-center.x * s, -box.min.y * s, -center.z * s);
      const wrapper = new THREE.Group();
      wrapper.add(root);
      wrapper.traverse((c) => {
        if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; }
      });

      this.pushUndo();
      const id = `og_${this.nextId++}`;
      wrapper.userData.ogItemId = id;
      wrapper.traverse((c) => { c.userData.ogItemId = id; });
      this.scene.add(wrapper);
      const item = {
        id, name, type: 'imported', object: wrapper,
        basePos: new THREE.Vector3(0, 0, 0),
        baseRot: new THREE.Euler(0, 0, 0),
        baseScale: 1, color: '#f59e0b', anim: 'spin', animSpeed: 0.7, visible: true
      };
      this.items.push(item);
      this.selectObject(id);
      this._notify();
      return item;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // ---- Built-in Cinematic Preset Scenes ----
  loadPresetScene(presetId, { recordUndo = true } = {}) {
    if (recordUndo) this.pushUndo();
    this.clearObjects({ silent: true });
    this.vfx.clear();
    this.shots = [];
    this.currentTime = 0;

    switch (presetId) {
      case 'rocket_launch':
        this.projectTitle = 'ISRO Deep Space Launch';
        this.duration = 12;
        this.setEnvironment('mars', { silent: true });
        this.setMood('mars_sunset', { silent: true });
        this.addModel('rocket', { name: 'Vikram Rocket', color: '#f8fafc', anim: 'launch', position: [0, 0, -2], scale: 1.25, silent: true });
        this.addModel('astronaut', { name: 'Commander', color: '#f8fafc', anim: 'wave', position: [-3.8, 0, 1.5], rotation: [0, 0.5, 0], silent: true });
        this.addModel('drone', { name: 'Cam Drone', anim: 'float', position: [3.6, 1.2, 1.0], silent: true });
        this.vfx.add('fire', new THREE.Vector3(0, 0.1, -2));
        this.vfx.add('smoke', new THREE.Vector3(0, 0.2, -2));
        this.cameraMode = 'low_angle';
        this.titleText = 'LIFTOFF SEQUENCE';
        this.subtitleText = 'Ignition confirmed. Ascending toward orbit.';
        this.audio.mood = 'epic';
        break;
      case 'jungle_adventure':
        this.projectTitle = 'Enchanted Jungle Run';
        this.duration = 10;
        this.setEnvironment('forest', { silent: true });
        this.setMood('golden_hour', { silent: true });
        this.addModel('hero', { name: 'Aarav', color: '#f59e0b', anim: 'run', position: [0, 0, 0], scale: 1.15, silent: true });
        this.addModel('dragon', { name: 'Fire Dragon', color: '#dc2626', anim: 'fly', position: [3.5, 2.2, -4.5], rotation: [0, -0.5, 0], scale: 0.9, silent: true });
        this.addModel('campfire', { name: 'Campfire', anim: 'pulse', position: [-3.0, 0, 1.8], silent: true });
        this.vfx.add('fireflies');
        this.cameraMode = 'drone';
        this.titleText = 'JUNGLE ODYSSEY';
        this.subtitleText = 'Through the golden forest at dusk.';
        this.audio.mood = 'ambient';
        break;
      case 'product_ad':
        this.projectTitle = 'Flagship Phone Commercial';
        this.duration = 8;
        this.setEnvironment('studio', { silent: true });
        this.setMood('studio', { silent: true });
        this.addModel('phone', { name: 'OG Phone Pro', color: '#1e293b', anim: 'spin', position: [0, 0.4, 0], scale: 1.25, silent: true });
        this.addModel('portal', { name: 'Halo Ring', color: '#f59e0b', anim: 'spin', position: [0, 0.2, -2.5], scale: 1.2, silent: true });
        this.vfx.add('fireflies');
        this.cameraMode = 'turntable';
        this.titleText = 'INTRODUCING OG PRO';
        this.subtitleText = 'Crafted for creators. Built for speed.';
        this.audio.mood = 'cyber';
        break;
      case 'dragon_knight':
        this.projectTitle = 'Dragon vs Knight Epic';
        this.duration = 12;
        this.setEnvironment('castle', { silent: true });
        this.setMood('dramatic_rim', { silent: true });
        this.addModel('knight', { name: 'Royal Knight', color: '#cbd5e1', anim: 'wave', position: [-2.4, 0, 1.2], rotation: [0, 0.7, 0], scale: 1.15, silent: true });
        this.addModel('dragon', { name: 'Shadow Dragon', color: '#b91c1c', anim: 'fly', position: [2.8, 1.8, -2.6], rotation: [0, -0.7, 0], scale: 1.05, silent: true });
        this.vfx.add('fire', new THREE.Vector3(1.5, 0.4, -1.8));
        this.vfx.add('lightning');
        this.cameraMode = 'handheld';
        this.titleText = 'LAST KINGDOM';
        this.subtitleText = 'One blade stands before the storm.';
        this.audio.mood = 'action';
        break;
      case 'solar_system':
        this.projectTitle = 'Cosmic Orbit Documentary';
        this.duration = 12;
        this.setEnvironment('space', { silent: true });
        this.setMood('deep_space', { silent: true });
        this.addModel('earth', { name: 'Planet Earth', anim: 'spin', position: [-2.5, 0.6, 0], scale: 1.1, silent: true });
        this.addModel('saturn', { name: 'Saturn', anim: 'spin', position: [4.2, 1.2, -3.5], scale: 0.9, silent: true });
        this.addModel('astronaut', { name: 'Explorer', anim: 'float', position: [0.4, 1.4, 3.0], scale: 0.85, silent: true });
        this.vfx.add('speedlines');
        this.cameraMode = 'orbit';
        this.titleText = 'BEYOND EARTH';
        this.subtitleText = 'Exploring our cosmic neighborhood.';
        this.audio.mood = 'ambient';
        break;
      case 'cyberpunk_chase':
      default:
        this.projectTitle = 'Cyberpunk City Chase';
        this.duration = 10;
        this.setEnvironment('cyber_city', { silent: true });
        this.setMood('cyber_night', { silent: true });
        this.addModel('car', { name: 'Apex Supercar', color: '#ef4444', anim: 'drive', position: [0, 0, 0], scale: 1.08, silent: true });
        this.addModel('robot', { name: 'Unit-07 Mech', color: '#e2e8f0', anim: 'wave', position: [-3.9, 0, 1.2], rotation: [0, 0.55, 0], scale: 1.0, silent: true });
        this.addModel('drone', { name: 'Scout Drone', color: '#334155', anim: 'float', position: [3.2, 1.6, -1.2], scale: 1.0, silent: true });
        this.vfx.add('rain');
        this.cameraMode = 'orbit';
        this.titleText = 'OG ANIMATION';
        this.subtitleText = 'Type a script or command in chat to edit this 3D video.';
        this.audio.mood = 'cyber';
        break;
    }

    this.shots = [
      { id: 'shot_1', start: 0, end: this.duration, label: 'Shot 1 • Main', cameraMode: this.cameraMode, subtitle: this.subtitleText }
    ];
    this.selectObject(this.items[0]?.id || null);
    this._notify();
  }

  // ---- Camera Motion Engine ----
  _updateCamera(t) {
    if (this.userDraggingOrbit || this.cameraMode === 'static' || this.transform.dragging) return;
    const p = this.duration > 0 ? (t / this.duration) : 0;
    const target = new THREE.Vector3(0, 1.8, 0);

    // Follow first moving object gently for chase cam
    const lead = this.items.find((it) => it.anim === 'drive' || it.anim === 'run' || it.anim === 'launch');
    if (this.cameraMode === 'chase' && lead) {
      target.copy(lead.object.position).add(new THREE.Vector3(0, 1.3, 0));
      this.camera.position.lerp(new THREE.Vector3(lead.object.position.x + 2.4, lead.object.position.y + 3.2, lead.object.position.z - 8.5), 0.1);
      this.orbit.target.lerp(target, 0.12);
      return;
    }

    switch (this.cameraMode) {
      case 'orbit': {
        const a = Math.sin(p * Math.PI * 2) * 0.95;
        this.camera.position.set(Math.sin(a) * 13.2, 4.8 + Math.sin(p * Math.PI * 2) * 0.9, Math.cos(a) * 13.2);
        break;
      }
      case 'turntable': {
        const a = p * Math.PI * 2;
        this.camera.position.set(Math.sin(a) * 11.2, 3.8, Math.cos(a) * 11.2);
        break;
      }
      case 'push_in':
        this.camera.position.set(Math.sin(p * 1.4) * 2.2, 3.8 - p * 1.1, 16.5 - p * 7.8);
        break;
      case 'zoom_out':
        this.camera.position.set(Math.sin(p * 1.1) * 3.0, 2.8 + p * 4.5, 7.2 + p * 11.0);
        break;
      case 'crane_up':
        this.camera.position.set(Math.sin(p * 0.9) * 5.0, 1.8 + p * 8.6, 12.8);
        break;
      case 'low_angle':
        this.camera.position.set(Math.sin(p * 1.5) * 4.8, 1.35 + p * 1.4, 11.5);
        target.y = 2.6;
        break;
      case 'handheld':
        this.camera.position.set(
          Math.sin(t * 2.4) * 0.35 + Math.cos(p * Math.PI) * 5.5,
          3.4 + Math.cos(t * 3.1) * 0.18,
          11.2 + Math.sin(t * 1.7) * 0.25
        );
        break;
      case 'drone': {
        const a = p * Math.PI * 1.6 - 0.8;
        this.camera.position.set(Math.sin(a) * 6.8, 7.6 + Math.sin(p * Math.PI) * 2.2, Math.cos(a) * 12.2);
        break;
      }
    }
    this.orbit.target.lerp(target, 0.12);
    this.orbit.update();
  }

  _syncShots(t) {
    if (!this.shots.length) return;
    const idx = this.shots.findIndex((s) => t >= s.start && t < s.end);
    const active = idx >= 0 ? this.shots[idx] : this.shots[this.shots.length - 1];
    if (idx !== this.activeShotIndex && active) {
      this.activeShotIndex = idx;
      if (active.cameraMode && this.shots.length > 1) {
        this.cameraMode = active.cameraMode;
      }
      if (active.subtitle !== undefined && this.shots.length > 1) {
        this.subtitleText = active.subtitle;
        if (this.voiceEnabled && active.subtitle && this.playing) {
          speakNarration(active.subtitle, true);
        }
      }
    }
  }

  // ---- Main Render Loop ----
  _animate() {
    if (this.disposed) return;
    requestAnimationFrame(() => this._animate());

    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastFrameTs) / 1000);
    this.lastFrameTs = now;

    this.fpsAccum += dt;
    this.fpsFrames++;
    if (this.fpsAccum >= 0.5) {
      this.fps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsAccum = 0;
      this.fpsFrames = 0;
      if (this.cb.onStats) this.cb.onStats({ fps: this.fps, objects: this.items.length, vfx: this.vfx.list().length });
    }

    if (this.playing) {
      this.currentTime += dt * this.speed;
      if (this.currentTime >= this.duration) {
        if (this.recording) {
          this.currentTime = this.duration;
          this.playing = false;
        } else if (this.loop) {
          this.currentTime = 0;
          this.activeShotIndex = -1;
        } else {
          this.currentTime = this.duration;
          this.playing = false;
        }
      }
    }

    this._syncShots(this.currentTime);
    updateEnvironmentAnimation(this.envGroup, this.currentTime);
    this.items.forEach((it) => updateModelAnimation(it, this.currentTime));
    this.vfx.update(dt * this.speed, this.currentTime);
    this._updateCamera(this.currentTime);
    this.orbit.update();

    if (this.composer && this.bloomEnabled) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    if (this.recording) {
      this._paintCompositeFrame();
    }
    if (this.cb.onTime) this.cb.onTime(this.currentTime, this.duration, this.playing, { titleText: this.titleText, subtitleText: this.subtitleText });
  }

  _paintCompositeFrame() {
    const src = this.renderer.domElement;
    const targetW = this.aspect === '9:16' ? 720 : this.aspect === '1:1' ? 1080 : 1280;
    const targetH = this.aspect === '9:16' ? 1280 : this.aspect === '1:1' ? 1080 : 720;
    if (this.exportCanvas.width !== targetW || this.exportCanvas.height !== targetH) {
      this.exportCanvas.width = targetW;
      this.exportCanvas.height = targetH;
    }
    const ctx = this.exportCtx;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, targetW, targetH);

    // Cover-crop WebGL canvas cleanly to target aspect ratio
    const sRatio = src.width / Math.max(1, src.height);
    const dRatio = targetW / targetH;
    let sw = src.width; let sh = src.height; let sx = 0; let sy = 0;
    if (sRatio > dRatio) {
      sw = src.height * dRatio;
      sx = (src.width - sw) / 2;
    } else {
      sh = src.width / dRatio;
      sy = (src.height - sh) / 2;
    }
    ctx.drawImage(src, sx, sy, sw, sh, 0, 0, targetW, targetH);

    // Cinematic subtle vignette
    const vg = ctx.createRadialGradient(targetW / 2, targetH / 2, targetW * 0.25, targetW / 2, targetH / 2, targetW * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, targetW, targetH);

    if (this.showOverlays) {
      // Title fade during opening 3 seconds
      if (this.titleText && this.currentTime < 3.6) {
        const alpha = this.currentTime < 0.5 ? this.currentTime / 0.5 : this.currentTime > 2.8 ? Math.max(0, (3.6 - this.currentTime) / 0.8) : 1;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = `800 ${Math.round(targetW * 0.048)}px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#ffffff';
        ctx.fillText(this.titleText.toUpperCase(), targetW / 2, targetH * 0.16);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(targetW / 2 - 54, targetH * 0.16 + 14, 108, 4);
        ctx.restore();
      }
      // Subtitle bar
      if (this.subtitleText) {
        ctx.save();
        const fontSize = Math.round(targetW * 0.025);
        ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        const padX = 28;
        const maxW = targetW * 0.84;
        const text = this.subtitleText.slice(0, 96);
        const tw = Math.min(maxW, ctx.measureText(text).width);
        const bh = fontSize * 1.9;
        const bx = targetW / 2 - tw / 2 - padX;
        const by = targetH - bh - 42;
        ctx.fillStyle = 'rgba(10, 12, 16, 0.72)';
        ctx.beginPath();
        ctx.roundRect(bx, by, tw + padX * 2, bh, 8);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(text, targetW / 2, by + bh * 0.65, maxW);
        ctx.restore();
      }
    }

    // Subtle OG watermark
    ctx.save();
    ctx.font = '700 14px monospace';
    ctx.fillStyle = 'rgba(245, 158, 11, 0.72)';
    ctx.textAlign = 'right';
    ctx.fillText('OG ANIMATION STUDIO', targetW - 22, 30);
    ctx.restore();
  }

  // ---- Export Video (WebM / MP4 where supported) ----
  recordVideo({ onProgress } = {}) {
    return new Promise((resolve, reject) => {
      if (typeof MediaRecorder === 'undefined') {
        reject(new Error('Video recording is not supported in this browser. Try Chrome, Edge, or the OG Animation APK.'));
        return;
      }
      const candidates = [
        'video/mp4;codecs=avc1,mp4a.40.2',
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm'
      ];
      const mimeType = candidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
      const stream = this.exportCanvas.captureStream(30);

      // Attach procedural audio track
      this.audio.start({ vfxList: this.vfx.list() });
      const audioTrack = this.audio.getStreamTrack();
      if (audioTrack) stream.addTrack(audioTrack);

      const chunks = [];
      let recorder;
      try {
        recorder = new MediaRecorder(stream, mimeType ? { mimeType, videoBitsPerSecond: 4_500_000 } : undefined);
      } catch (err) {
        this.audio.stop();
        reject(err);
        return;
      }

      this.recording = true;
      this.transform.detach();
      this.currentTime = 0;
      this.activeShotIndex = -1;
      this.playing = true;
      this._paintCompositeFrame();

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      recorder.onerror = (e) => {
        this.recording = false;
        this.audio.stop();
        reject(e.error || new Error('Recording failed'));
      };
      recorder.onstop = () => {
        this.recording = false;
        this.audio.stop();
        const ext = (mimeType || '').includes('mp4') ? 'mp4' : 'webm';
        const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
        this.playing = true;
        this._notify();
        resolve({ blob, ext, mimeType: blob.type });
      };

      recorder.start(200);
      const timer = setInterval(() => {
        const pct = Math.min(100, Math.round((this.currentTime / Math.max(1, this.duration)) * 100));
        if (onProgress) onProgress(pct, this.currentTime, this.duration);
        if (this.currentTime >= this.duration || !this.recording) {
          clearInterval(timer);
          setTimeout(() => {
            if (recorder.state !== 'inactive') recorder.stop();
          }, 180);
        }
      }, 100);
    });
  }

  capturePNG() {
    this._paintCompositeFrame();
    return this.exportCanvas.toDataURL('image/png');
  }

  exportGLB() {
    return new Promise((resolve, reject) => {
      const exporter = new GLTFExporter();
      const exportGroup = new THREE.Group();
      this.items.forEach((it) => exportGroup.add(it.object.clone(true)));
      exporter.parse(
        exportGroup,
        (result) => {
          const blob = result instanceof ArrayBuffer
            ? new Blob([result], { type: 'model/gltf-binary' })
            : new Blob([JSON.stringify(result, null, 2)], { type: 'model/gltf+json' });
          resolve(blob);
        },
        (err) => reject(err),
        { binary: true }
      );
    });
  }

  exportOBJ() {
    const exporter = new OBJExporter();
    const exportGroup = new THREE.Group();
    this.items.forEach((it) => exportGroup.add(it.object.clone(true)));
    const text = exporter.parse(exportGroup);
    return new Blob([text], { type: 'text/plain;charset=utf-8' });
  }

  _notify() {
    if (this.cb.onChange) this.cb.onChange(this.getSnapshot());
  }

  getSnapshot() {
    return {
      projectTitle: this.projectTitle,
      duration: this.duration,
      playing: this.playing,
      loop: this.loop,
      speed: this.speed,
      aspect: this.aspect,
      cameraMode: this.cameraMode,
      moodId: this.moodId,
      envId: this.envId,
      titleText: this.titleText,
      subtitleText: this.subtitleText,
      bloomEnabled: this.bloomEnabled,
      bloomStrength: this.bloomPass ? this.bloomPass.strength : 0,
      shadowsEnabled: this.shadowsEnabled,
      fogMultiplier: this.fogMultiplier,
      audioMood: this.audio.mood,
      voiceEnabled: this.voiceEnabled,
      selectedId: this.selectedId,
      vfx: this.vfx.list(),
      shots: this.shots,
      canUndo: this.undoStack.length > 0,
      canRedo: this.redoStack.length > 0,
      items: this.items.map((it) => ({
        id: it.id, name: it.name, type: it.type, color: it.color,
        anim: it.anim, animSpeed: it.animSpeed, visible: it.visible,
        basePos: [it.basePos.x, it.basePos.y, it.basePos.z],
        baseRot: [it.baseRot.x, it.baseRot.y, it.baseRot.z],
        baseScale: it.baseScale
      }))
    };
  }

  dispose() {
    this.disposed = true;
    this.audio.stop();
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
  }
}
