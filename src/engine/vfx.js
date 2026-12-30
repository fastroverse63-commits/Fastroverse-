// Real-time particle & cinematic VFX engine for OG Animation Studio
import * as THREE from 'three';
import { getParticleSprite } from './textures.js';

export const VFX_CATALOG = [
  { id: 'rain', label: 'Rain Storm', icon: 'rain', color: '#93c5fd', desc: 'Falling angled rain streaks' },
  { id: 'snow', label: 'Snowfall', icon: 'snow', color: '#e2e8f0', desc: 'Drifting winter snow particles' },
  { id: 'fire', label: 'Fire & Embers', icon: 'fire', color: '#f97316', desc: 'Rising flames and hot sparks' },
  { id: 'explosion', label: 'Explosion / Blast', icon: 'blast', color: '#fb923c', desc: 'Repeating shockwave burst' },
  { id: 'smoke', label: 'Cinematic Smoke', icon: 'smoke', color: '#94a3b8', desc: 'Volumetric-style drifting mist' },
  { id: 'lightning', label: 'Lightning Bolts', icon: 'bolt', color: '#bae6fd', desc: 'Forked sky bolts & flash light' },
  { id: 'confetti', label: 'Confetti Party', icon: 'sparkle', color: '#f59e0b', desc: 'Colorful falling celebration' },
  { id: 'fireflies', label: 'Fireflies / Magic', icon: 'magic', color: '#fde047', desc: 'Glowing floating bokeh orbs' },
  { id: 'speedlines', label: 'Warp / Speed Lines', icon: 'warp', color: '#38bdf8', desc: 'High-speed motion streaks' }
];

export class VFXSystem {
  constructor(scene) {
    this.scene = scene;
    this.active = new Map(); // id -> { group, update, dispose }
    this.sprite = getParticleSprite();
  }

  has(id) {
    return this.active.has(id);
  }

  list() {
    return Array.from(this.active.keys());
  }

  add(id, origin = new THREE.Vector3(0, 0, 0)) {
    if (this.active.has(id)) return false;
    let emitter;
    switch (id) {
      case 'rain': emitter = this._makeRain(); break;
      case 'snow': emitter = this._makeSnow(); break;
      case 'fire': emitter = this._makeFire(origin); break;
      case 'explosion': emitter = this._makeExplosion(origin); break;
      case 'smoke': emitter = this._makeSmoke(origin); break;
      case 'lightning': emitter = this._makeLightning(); break;
      case 'confetti': emitter = this._makeConfetti(); break;
      case 'fireflies': emitter = this._makeFireflies(); break;
      case 'speedlines': emitter = this._makeSpeedLines(); break;
      default: return false;
    }
    this.scene.add(emitter.group);
    this.active.set(id, emitter);
    return true;
  }

  remove(id) {
    const em = this.active.get(id);
    if (!em) return false;
    this.scene.remove(em.group);
    em.dispose();
    this.active.delete(id);
    return true;
  }

  clear() {
    for (const id of Array.from(this.active.keys())) {
      this.remove(id);
    }
  }

  update(dt, elapsed) {
    for (const em of this.active.values()) {
      em.update(dt, elapsed);
    }
  }

  _disposeGroup(group) {
    group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  }

  _makeRain() {
    const group = new THREE.Group();
    group.name = 'VFX_Rain';
    const count = 1400;
    const positions = new Float32Array(count * 6);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 44;
      const y = Math.random() * 26;
      const z = (Math.random() - 0.5) * 44;
      speeds[i] = 18 + Math.random() * 14;
      const idx = i * 6;
      positions[idx] = x; positions[idx + 1] = y; positions[idx + 2] = z;
      positions[idx + 3] = x - 0.14; positions[idx + 4] = y - 1.1; positions[idx + 5] = z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({ color: 0xa5d8ff, transparent: true, opacity: 0.42 });
    const lines = new THREE.LineSegments(geo, mat);
    group.add(lines);
    return {
      group,
      update: (dt) => {
        const arr = geo.attributes.position.array;
        for (let i = 0; i < count; i++) {
          const idx = i * 6;
          const dy = speeds[i] * dt;
          arr[idx + 1] -= dy;
          arr[idx + 4] -= dy;
          if (arr[idx + 1] < 0) {
            const x = (Math.random() - 0.5) * 44;
            const y = 20 + Math.random() * 10;
            const z = (Math.random() - 0.5) * 44;
            arr[idx] = x; arr[idx + 1] = y; arr[idx + 2] = z;
            arr[idx + 3] = x - 0.14; arr[idx + 4] = y - 1.1; arr[idx + 5] = z;
          }
        }
        geo.attributes.position.needsUpdate = true;
      },
      dispose: () => this._disposeGroup(group)
    };
  }

  _makeSnow() {
    const group = new THREE.Group();
    group.name = 'VFX_Snow';
    const count = 900;
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 38;
      pos[i * 3 + 1] = Math.random() * 20;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 38;
      seed[i] = Math.random() * Math.PI * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.28, map: this.sprite, transparent: true, opacity: 0.85,
      color: 0xf1f5f9, depthWrite: false
    });
    group.add(new THREE.Points(geo, mat));
    return {
      group,
      update: (dt, t) => {
        const arr = geo.attributes.position.array;
        for (let i = 0; i < count; i++) {
          arr[i * 3] += Math.sin(t + seed[i]) * dt * 0.6;
          arr[i * 3 + 1] -= (1.5 + (seed[i] % 1.4)) * dt;
          if (arr[i * 3 + 1] < 0) {
            arr[i * 3 + 1] = 20;
            arr[i * 3] = (Math.random() - 0.5) * 38;
            arr[i * 3 + 2] = (Math.random() - 0.5) * 38;
          }
        }
        geo.attributes.position.needsUpdate = true;
      },
      dispose: () => this._disposeGroup(group)
    };
  }

  _makeFire(origin) {
    const group = new THREE.Group();
    group.name = 'VFX_Fire';
    const base = new THREE.Vector3(origin.x || 2.8, Math.max(0.2, origin.y || 0.2), origin.z || 0.8);
    const count = 240;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const vel = [];
    const life = new Float32Array(count);

    const reset = (i, rand = false) => {
      pos[i * 3] = base.x + (Math.random() - 0.5) * 1.4;
      pos[i * 3 + 1] = base.y + (rand ? Math.random() * 3.5 : 0);
      pos[i * 3 + 2] = base.z + (Math.random() - 0.5) * 1.4;
      vel[i] = { x: (Math.random() - 0.5) * 0.9, y: 2.2 + Math.random() * 3.6, z: (Math.random() - 0.5) * 0.9 };
      life[i] = rand ? Math.random() : 1.0;
    };
    for (let i = 0; i < count; i++) reset(i, true);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: 1.05, map: this.sprite, vertexColors: true, transparent: true,
      opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false
    });
    group.add(new THREE.Points(geo, mat));

    const glow = new THREE.PointLight(0xff7a18, 12, 16, 1.8);
    glow.position.set(base.x, base.y + 1.2, base.z);
    group.add(glow);

    return {
      group,
      update: (dt, t) => {
        const p = geo.attributes.position.array;
        const c = geo.attributes.color.array;
        for (let i = 0; i < count; i++) {
          life[i] -= dt * (0.65 + Math.random() * 0.45);
          if (life[i] <= 0) reset(i, false);
          p[i * 3] += (vel[i].x + Math.sin(t * 5 + i) * 0.4) * dt;
          p[i * 3 + 1] += vel[i].y * dt;
          p[i * 3 + 2] += vel[i].z * dt;
          const k = Math.max(0, life[i]);
          c[i * 3] = 1.0;
          c[i * 3 + 1] = k * 0.72;
          c[i * 3 + 2] = Math.pow(k, 3) * 0.35;
        }
        glow.intensity = 10 + Math.sin(t * 17) * 3.5 + Math.cos(t * 9) * 2.0;
        geo.attributes.position.needsUpdate = true;
        geo.attributes.color.needsUpdate = true;
      },
      dispose: () => this._disposeGroup(group)
    };
  }

  _makeExplosion(origin) {
    const group = new THREE.Group();
    group.name = 'VFX_Explosion';
    const center = new THREE.Vector3(origin.x || 0, Math.max(2.2, origin.y || 2.4), origin.z || -2);
    const count = 320;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const dirs = [];
    for (let i = 0; i < count; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      const spd = 2.5 + Math.random() * 9.5;
      dirs.push(new THREE.Vector3(
        Math.sin(ph) * Math.cos(th) * spd,
        Math.cos(ph) * spd * 0.8 + 1.5,
        Math.sin(ph) * Math.sin(th) * spd
      ));
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: 1.25, map: this.sprite, vertexColors: true, transparent: true,
      opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false
    });
    group.add(new THREE.Points(geo, mat));

    const flash = new THREE.PointLight(0xff9933, 0, 28, 1.4);
    flash.position.copy(center);
    group.add(flash);

    const ringGeo = new THREE.RingGeometry(0.4, 0.72, 36);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffc069, transparent: true, opacity: 0.0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.copy(center);
    group.add(ring);

    return {
      group,
      update: (dt, t) => {
        const cycle = (t * 0.45) % 1.0; // repeating dramatic blast every ~2.2s
        const age = cycle * 2.2;
        const p = geo.attributes.position.array;
        const c = geo.attributes.color.array;
        const fade = Math.max(0, 1 - cycle * 1.15);
        for (let i = 0; i < count; i++) {
          const d = dirs[i];
          const drag = 1 - Math.exp(-age * 1.4);
          p[i * 3] = center.x + d.x * drag * 0.9;
          p[i * 3 + 1] = Math.max(0.1, center.y + d.y * drag * 0.9 - 2.1 * age * age * 0.25);
          p[i * 3 + 2] = center.z + d.z * drag * 0.9;
          c[i * 3] = fade * 1.0;
          c[i * 3 + 1] = fade * Math.max(0.15, 0.85 - cycle);
          c[i * 3 + 2] = fade * Math.max(0, 0.55 - cycle * 1.6);
        }
        flash.intensity = cycle < 0.25 ? (1 - cycle * 4) * 32 : 0;
        const rs = 0.5 + cycle * 16;
        ring.scale.set(rs, rs, 1);
        ringMat.opacity = Math.max(0, (1 - cycle * 1.5) * 0.72);
        geo.attributes.position.needsUpdate = true;
        geo.attributes.color.needsUpdate = true;
      },
      dispose: () => this._disposeGroup(group)
    };
  }

  _makeSmoke(origin) {
    const group = new THREE.Group();
    group.name = 'VFX_Smoke';
    const count = 110;
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const bx = origin.x || 0;
    const bz = origin.z || 0;
    for (let i = 0; i < count; i++) {
      pos[i * 3] = bx + (Math.random() - 0.5) * 18;
      pos[i * 3 + 1] = Math.random() * 5.2;
      pos[i * 3 + 2] = bz + (Math.random() - 0.5) * 18;
      seed[i] = Math.random() * 10;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      size: 4.5, map: this.sprite, color: 0x9aa5b5, transparent: true,
      opacity: 0.22, depthWrite: false
    });
    group.add(new THREE.Points(geo, mat));
    return {
      group,
      update: (dt, t) => {
        const arr = geo.attributes.position.array;
        for (let i = 0; i < count; i++) {
          arr[i * 3] += Math.cos(t * 0.3 + seed[i]) * dt * 0.8;
          arr[i * 3 + 1] += dt * 0.35;
          if (arr[i * 3 + 1] > 6.5) arr[i * 3 + 1] = 0.2;
        }
        geo.attributes.position.needsUpdate = true;
      },
      dispose: () => this._disposeGroup(group)
    };
  }

  _makeLightning() {
    const group = new THREE.Group();
    group.name = 'VFX_Lightning';
    const light = new THREE.PointLight(0x9bd6ff, 0, 80, 1);
    light.position.set(0, 22, -6);
    group.add(light);

    const pts = [];
    for (let i = 0; i < 16; i++) pts.push(new THREE.Vector3(0, 26 - i * 1.65, -8));
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0 });
    const bolt = new THREE.Line(geo, mat);
    group.add(bolt);

    let timer = 0.8;
    let flashDur = 0;

    return {
      group,
      update: (dt) => {
        timer -= dt;
        if (timer <= 0) {
          timer = 1.9 + Math.random() * 2.8;
          flashDur = 0.24;
          let x = (Math.random() - 0.5) * 20;
          const z = -6 + (Math.random() - 0.5) * 14;
          const arr = geo.attributes.position.array;
          for (let i = 0; i < 16; i++) {
            arr[i * 3] = x;
            arr[i * 3 + 1] = 26 - i * 1.65;
            arr[i * 3 + 2] = z;
            x += (Math.random() - 0.5) * 3.1;
          }
          geo.attributes.position.needsUpdate = true;
          light.position.set(x, 18, z);
        }
        if (flashDur > 0) {
          flashDur -= dt;
          const k = Math.max(0, flashDur / 0.24);
          mat.opacity = k;
          light.intensity = k * 45;
        } else {
          mat.opacity = 0;
          light.intensity = 0;
        }
      },
      dispose: () => this._disposeGroup(group)
    };
  }

  _makeConfetti() {
    const group = new THREE.Group();
    group.name = 'VFX_Confetti';
    const count = 240;
    const palette = [0xf59e0b, 0x38bdf8, 0x10b981, 0xf43f5e, 0xfde047, 0xffffff];
    const items = [];
    const geo = new THREE.PlaneGeometry(0.24, 0.14);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: palette[i % palette.length], side: THREE.DoubleSide });
      const m = new THREE.Mesh(geo, mat);
      m.position.set((Math.random() - 0.5) * 20, Math.random() * 14, (Math.random() - 0.5) * 20);
      m.userData = { spd: 1.8 + Math.random() * 2.2, spinX: 2 + Math.random() * 4, spinY: 2 + Math.random() * 4, seed: Math.random() * 6 };
      group.add(m);
      items.push(m);
    }
    return {
      group,
      update: (dt, t) => {
        for (const m of items) {
          m.position.y -= m.userData.spd * dt;
          m.position.x += Math.sin(t * 2 + m.userData.seed) * dt * 1.1;
          m.rotation.x += m.userData.spinX * dt;
          m.rotation.y += m.userData.spinY * dt;
          if (m.position.y < 0) m.position.y = 14;
        }
      },
      dispose: () => this._disposeGroup(group)
    };
  }

  _makeFireflies() {
    const group = new THREE.Group();
    group.name = 'VFX_Fireflies';
    const count = 160;
    const pos = new Float32Array(count * 3);
    const seed = [];
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 22;
      const y = 0.6 + Math.random() * 6.8;
      const z = (Math.random() - 0.5) * 22;
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      seed.push({ x, y, z, ph: Math.random() * Math.PI * 2, spd: 0.4 + Math.random() * 0.9 });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.42, map: this.sprite, color: 0xfef08a, transparent: true,
      opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false
    });
    group.add(new THREE.Points(geo, mat));
    return {
      group,
      update: (dt, t) => {
        const arr = geo.attributes.position.array;
        for (let i = 0; i < count; i++) {
          const s = seed[i];
          arr[i * 3] = s.x + Math.sin(t * s.spd + s.ph) * 1.4;
          arr[i * 3 + 1] = s.y + Math.cos(t * s.spd * 1.3 + s.ph) * 0.65;
          arr[i * 3 + 2] = s.z + Math.sin(t * s.spd * 0.8 + s.ph * 2) * 1.2;
        }
        mat.opacity = 0.65 + Math.sin(t * 2.5) * 0.25;
        geo.attributes.position.needsUpdate = true;
      },
      dispose: () => this._disposeGroup(group)
    };
  }

  _makeSpeedLines() {
    const group = new THREE.Group();
    group.name = 'VFX_SpeedLines';
    const count = 140;
    const pos = new Float32Array(count * 6);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 4.5 + Math.random() * 14;
      const x = Math.cos(a) * r;
      const y = 1.0 + Math.random() * 9;
      const z = (Math.random() - 0.5) * 40;
      spd[i] = 28 + Math.random() * 24;
      pos[i * 6] = x; pos[i * 6 + 1] = y; pos[i * 6 + 2] = z;
      pos[i * 6 + 3] = x; pos[i * 6 + 4] = y; pos[i * 6 + 5] = z + 3.6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 });
    group.add(new THREE.LineSegments(geo, mat));
    return {
      group,
      update: (dt) => {
        const arr = geo.attributes.position.array;
        for (let i = 0; i < count; i++) {
          const idx = i * 6;
          arr[idx + 2] += spd[i] * dt;
          arr[idx + 5] += spd[i] * dt;
          if (arr[idx + 2] > 22) {
            arr[idx + 2] = -24;
            arr[idx + 5] = -20.4;
          }
        }
        geo.attributes.position.needsUpdate = true;
      },
      dispose: () => this._disposeGroup(group)
    };
  }
}
