// Multi-part articulated PBR 3D Model & Environment Library for OG Animation Studio
import * as THREE from 'three';
import {
  getAsphaltTexture,
  getBuildingWindowTexture,
  getGrassTexture,
  getSandTexture,
  getStoneTexture,
  getStudioFloorTexture,
  getEarthTexture,
  getSaturnRingTexture,
  getBillboardTexture
} from '../engine/textures.js';

export const MODEL_CATALOG = [
  // Characters
  { id: 'hero', name: 'Hero Character', category: 'Characters', defaultColor: '#3b82f6', defaultAnim: 'walk', tags: ['boy', 'ladka', 'man', 'aadmi', 'person', 'human', 'character', 'hero', 'insaan', 'girl', 'ladki'] },
  { id: 'robot', name: 'Sci-Fi Mech Robot', category: 'Characters', defaultColor: '#e2e8f0', defaultAnim: 'idle', tags: ['robot', 'mech', 'cyborg', 'android', 'bot', 'ai', 'machine'] },
  { id: 'astronaut', name: 'Space Astronaut', category: 'Characters', defaultColor: '#f8fafc', defaultAnim: 'float', tags: ['astronaut', 'spaceman', 'antariksh', 'cosmonaut', 'space suit'] },
  { id: 'dragon', name: 'Winged Dragon', category: 'Characters', defaultColor: '#dc2626', defaultAnim: 'fly', tags: ['dragon', 'monster', 'creature', 'dinosaur', 'dino', 'beast', 'bird', 'pakshi'] },
  { id: 'knight', name: 'Warrior Knight', category: 'Characters', defaultColor: '#94a3b8', defaultAnim: 'idle', tags: ['knight', 'warrior', 'soldier', 'yoddha', 'sainik', 'king', 'raja', 'heroic'] },
  // Vehicles
  { id: 'car', name: 'Sports Supercar', category: 'Vehicles', defaultColor: '#ef4444', defaultAnim: 'drive', tags: ['car', 'gaadi', 'gadi', 'supercar', 'sports car', 'vehicle', 'racing', 'lamborghini', 'ferrari'] },
  { id: 'rocket', name: 'Space Rocket', category: 'Vehicles', defaultColor: '#f1f5f9', defaultAnim: 'launch', tags: ['rocket', 'missile', 'spaceship', 'shuttle', 'isro', 'nasa', 'launch'] },
  { id: 'jet', name: 'Stealth Fighter Jet', category: 'Vehicles', defaultColor: '#64748b', defaultAnim: 'fly', tags: ['jet', 'plane', 'airplane', 'fighter', 'hawai', 'aircraft', 'ufo', 'ship'] },
  { id: 'drone', name: 'Quadcopter Drone', category: 'Vehicles', defaultColor: '#334155', defaultAnim: 'float', tags: ['drone', 'quadcopter', 'camera drone', 'bot'] },
  { id: 'bike', name: 'Neon Hoverbike', category: 'Vehicles', defaultColor: '#f59e0b', defaultAnim: 'drive', tags: ['bike', 'motorcycle', 'motor', 'cycle', 'scooter', 'hoverbike'] },
  // Props & Showcase
  { id: 'phone', name: '3D Smartphone Ad', category: 'Props', defaultColor: '#1e293b', defaultAnim: 'spin', tags: ['phone', 'mobile', 'smartphone', 'iphone', 'product', 'ad', 'gadget'] },
  { id: 'trophy', name: 'Gold Trophy Cup', category: 'Props', defaultColor: '#f59e0b', defaultAnim: 'spin', tags: ['trophy', 'cup', 'award', 'medal', 'prize', 'jeet'] },
  { id: 'tree', name: 'Stylized Pine Tree', category: 'Props', defaultColor: '#22c55e', defaultAnim: 'sway', tags: ['tree', 'ped', 'plant', 'paudha', 'pine', 'forest'] },
  { id: 'palm', name: 'Tropical Palm Tree', category: 'Props', defaultColor: '#16a34a', defaultAnim: 'sway', tags: ['palm', 'coconut', 'nariyal', 'beach tree'] },
  { id: 'portal', name: 'Energy Portal Ring', category: 'Props', defaultColor: '#38bdf8', defaultAnim: 'spin', tags: ['portal', 'ring', 'gate', 'chakra', 'vortex', 'magic ring', 'stargate'] },
  { id: 'crystal', name: 'Glowing Crystal', category: 'Props', defaultColor: '#06b6d4', defaultAnim: 'float', tags: ['crystal', 'gem', 'diamond', 'heera', 'stone', 'magic'] },
  { id: 'earth', name: 'Earth & Moon', category: 'Props', defaultColor: '#2563eb', defaultAnim: 'spin', tags: ['earth', 'planet', 'prithvi', 'globe', 'world', 'duniya', 'moon', 'chand'] },
  { id: 'saturn', name: 'Ringed Saturn', category: 'Props', defaultColor: '#d9b382', defaultAnim: 'spin', tags: ['saturn', 'shani', 'ring planet', 'solar'] },
  { id: 'house', name: 'Modern Villa', category: 'Props', defaultColor: '#e2e8f0', defaultAnim: 'static', tags: ['house', 'ghar', 'villa', 'home', 'building', 'makaan'] },
  { id: 'campfire', name: 'Campfire & Logs', category: 'Props', defaultColor: '#f97316', defaultAnim: 'pulse', tags: ['campfire', 'bonfire', 'aag', 'firepit'] },
  { id: 'sword', name: 'Hero Blade', category: 'Props', defaultColor: '#38bdf8', defaultAnim: 'float', tags: ['sword', 'talwar', 'blade', 'weapon'] },
  { id: 'chest', name: 'Treasure Chest', category: 'Props', defaultColor: '#b45309', defaultAnim: 'pulse', tags: ['chest', 'treasure', 'khazana', 'box', 'gift'] }
];

export const ENV_CATALOG = [
  { id: 'cyber_city', name: 'Cyberpunk City', desc: 'Wet neon street, towering lit skyscrapers & billboards', mood: 'cyber_night', tags: ['city', 'shahar', 'urban', 'cyberpunk', 'street', 'road', 'sadak', 'tokyo', 'building'] },
  { id: 'forest', name: 'Enchanted Jungle', desc: 'Lush forest floor, layered pine trees & mossy boulders', mood: 'golden_hour', tags: ['jungle', 'forest', 'van', 'woods', 'nature', 'park', 'garden', 'bagicha'] },
  { id: 'studio', name: 'Studio Product Stage', desc: 'Clean pro turntable cyclorama & softbox floor', mood: 'studio', tags: ['studio', 'stage', 'product', 'ad', 'commercial', 'showroom', 'minimal'] },
  { id: 'mars', name: 'Desert / Mars Canyon', desc: 'Displaced dunes, rocky mesas & dusty horizon', mood: 'mars_sunset', tags: ['mars', 'desert', 'registan', 'canyon', 'mountain', 'pahaad', 'dune', 'sand'] },
  { id: 'castle', name: 'Medieval Castle', desc: 'Stone courtyard, twin watchtowers, gate & torches', mood: 'dramatic_rim', tags: ['castle', 'qila', 'fort', 'mahal', 'kingdom', 'medieval', 'palace'] },
  { id: 'ocean', name: 'Ocean Island', desc: 'Animated wave ocean, sandy shore & swaying palms', mood: 'sunset', tags: ['ocean', 'sea', 'beach', 'island', 'samundar', 'paani', 'water', 'sunset'] },
  { id: 'space', name: 'Deep Space Cosmos', desc: '3D starfield dome, glowing sun & orbital arena', mood: 'deep_space', tags: ['space', 'antariksh', 'galaxy', 'universe', 'brahmand', 'stars', 'taare', 'cosmos'] },
  { id: 'concert', name: 'Concert / Arena Stage', desc: 'Truss frame, sweeping beam spots & giant LED wall', mood: 'cyber_night', tags: ['concert', 'arena', 'stadium', 'party', 'music', 'show', 'dance stage'] }
];

export const ANIMATION_CLIPS = [
  { id: 'idle', label: 'Idle / Breathe' },
  { id: 'walk', label: 'Walk Cycle' },
  { id: 'run', label: 'Run Fast' },
  { id: 'wave', label: 'Wave Hand' },
  { id: 'jump', label: 'Jump & Land' },
  { id: 'dance', label: 'Dance Groove' },
  { id: 'drive', label: 'Drive Forward' },
  { id: 'fly', label: 'Fly & Bank' },
  { id: 'launch', label: 'Rocket Launch' },
  { id: 'spin', label: '360 Turntable Spin' },
  { id: 'float', label: 'Zero-G Float' },
  { id: 'sway', label: 'Wind Sway' },
  { id: 'pulse', label: 'Energy Pulse' },
  { id: 'static', label: 'Static' }
];

function stdMat(color, roughness = 0.45, metalness = 0.2, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

function castRec(obj, cast = true, receive = true) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return obj;
}

function makeCharacterBase({ bodyColor, accentColor, headColor, visorColor, metallic = 0.15, bulky = false }) {
  const root = new THREE.Group();
  const s = bulky ? 1.18 : 1.0;

  // Pelvis / Hips
  const hips = new THREE.Mesh(new THREE.BoxGeometry(0.62 * s, 0.28, 0.36 * s), stdMat('#1f2937', 0.6, 0.2));
  hips.position.y = 1.02;
  root.add(hips);

  // Torso
  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.76 * s, 0.92, 0.44 * s),
    stdMat(bodyColor, bulky ? 0.32 : 0.48, metallic)
  );
  torso.position.y = 1.56;
  torso.userData.tintable = true;
  root.add(torso);

  // Chest core / emblem
  const chest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14 * s, 0.14 * s, 0.08, 20),
    stdMat(accentColor, 0.2, 0.6, { emissive: accentColor, emissiveIntensity: bulky ? 1.8 : 0.65 })
  );
  chest.rotation.x = Math.PI / 2;
  chest.position.set(0, 1.62, 0.23 * s);
  root.add(chest);

  // Head pivot
  const head = new THREE.Group();
  head.position.set(0, 2.08, 0);
  const skull = new THREE.Mesh(
    bulky ? new THREE.BoxGeometry(0.56, 0.48, 0.5) : new THREE.SphereGeometry(0.29, 24, 20),
    stdMat(headColor, bulky ? 0.28 : 0.52, bulky ? 0.72 : 0.05)
  );
  skull.position.y = 0.26;
  head.add(skull);

  // Glowing eyes / visor
  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(bulky ? 0.42 : 0.36, 0.12, 0.14),
    stdMat(visorColor, 0.15, 0.4, { emissive: visorColor, emissiveIntensity: 1.5 })
  );
  visor.position.set(0, 0.27, bulky ? 0.22 : 0.22);
  head.add(visor);
  root.add(head);

  // Arms
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.52 * s, 1.92, 0);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.15 * s, 16, 12), stdMat(accentColor, 0.35, 0.5));
    pivot.add(shoulder);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11 * s, 0.56, 8, 14), stdMat(bodyColor, 0.45, metallic));
    arm.position.y = -0.38;
    arm.userData.tintable = true;
    pivot.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.115 * s, 12, 10), stdMat('#cbd5e1', 0.4, 0.35));
    hand.position.y = -0.78;
    pivot.add(hand);
    root.add(pivot);
    return pivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Legs
  const makeLeg = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.2 * s, 0.96, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.125 * s, 0.62, 8, 14), stdMat(bulky ? bodyColor : '#1e293b', 0.52, metallic));
    leg.position.y = -0.44;
    pivot.add(leg);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.26 * s, 0.16, 0.42), stdMat(accentColor, 0.4, 0.35));
    boot.position.set(0, -0.88, 0.08);
    pivot.add(boot);
    root.add(pivot);
    return pivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  root.userData.parts = { head, torso, hips, leftArm, rightArm, leftLeg, rightLeg, chest };
  return castRec(root);
}

export function buildModel(typeId, colorOverride) {
  const meta = MODEL_CATALOG.find((m) => m.id === typeId) || MODEL_CATALOG[0];
  const color = colorOverride || meta.defaultColor;
  let root;

  switch (typeId) {
    case 'hero': {
      root = makeCharacterBase({
        bodyColor: color, accentColor: '#f59e0b', headColor: '#f1c27d', visorColor: '#0ea5e9', metallic: 0.1
      });
      // Stylized hair cap
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.305, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), stdMat('#1e1b18', 0.85, 0.05));
      hair.position.set(0, 0.3, -0.02);
      hair.rotation.x = -0.25;
      root.userData.parts.head.add(hair);
      break;
    }
    case 'robot': {
      root = makeCharacterBase({
        bodyColor: color, accentColor: '#f59e0b', headColor: '#334155', visorColor: '#38bdf8', metallic: 0.8, bulky: true
      });
      // Antenna + shoulder pauldrons
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.36, 8), stdMat('#f59e0b', 0.3, 0.8, { emissive: '#f59e0b', emissiveIntensity: 0.8 }));
      ant.position.set(0.22, 0.62, 0);
      root.userData.parts.head.add(ant);
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.68, 0.3), stdMat('#1e293b', 0.35, 0.8));
      pack.position.set(0, 1.62, -0.34);
      root.add(pack);
      break;
    }
    case 'astronaut': {
      root = makeCharacterBase({
        bodyColor: color, accentColor: '#f97316', headColor: '#f8fafc', visorColor: '#f59e0b', metallic: 0.25, bulky: true
      });
      const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 20), stdMat('#f8fafc', 0.22, 0.3));
      helmet.position.set(0, 0.28, 0);
      const glass = new THREE.Mesh(new THREE.SphereGeometry(0.27, 22, 16), stdMat('#d97706', 0.05, 0.95, { emissive: '#78350f', emissiveIntensity: 0.35 }));
      glass.position.set(0, 0.28, 0.14);
      root.userData.parts.head.clear();
      root.userData.parts.head.add(helmet, glass);
      const oxy = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.72, 0.32), stdMat('#e2e8f0', 0.35, 0.4));
      oxy.position.set(0, 1.6, -0.34);
      root.add(oxy);
      break;
    }
    case 'knight': {
      root = makeCharacterBase({
        bodyColor: color, accentColor: '#dc2626', headColor: '#64748b', visorColor: '#fde047', metallic: 0.85, bulky: true
      });
      // Helmet plume
      const plume = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.56), stdMat('#dc2626', 0.7, 0.1));
      plume.position.set(0, 0.56, -0.05);
      root.userData.parts.head.add(plume);
      // Glowing blade in right hand
      const sword = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.45, 0.14), stdMat('#e2e8f0', 0.15, 0.95, { emissive: '#38bdf8', emissiveIntensity: 0.6 }));
      sword.position.set(0, -0.82, 0.65);
      sword.rotation.x = Math.PI / 2 - 0.25;
      root.userData.parts.rightArm.add(sword);
      // Shield on left arm
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.08, 6), stdMat('#334155', 0.35, 0.85));
      shield.rotation.z = Math.PI / 2;
      shield.position.set(-0.22, -0.45, 0.16);
      root.userData.parts.leftArm.add(shield);
      break;
    }
    case 'dragon': {
      root = new THREE.Group();
      const matBody = stdMat(color, 0.42, 0.25);
      matBody.userData = { tintable: true };
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.8, 12, 18), matBody);
      body.rotation.x = Math.PI / 2;
      body.position.y = 2.6;
      body.userData.tintable = true;
      root.add(body);

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 1.4, 12), matBody);
      neck.position.set(0, 3.25, 1.3);
      neck.rotation.x = 0.5;
      root.add(neck);

      const head = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.52, 1.15), matBody);
      head.position.set(0, 3.85, 2.0);
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), stdMat('#fef08a', 0.1, 0, { emissive: '#f59e0b', emissiveIntensity: 3 }));
      eyeL.position.set(-0.25, 0.12, 0.35);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.25;
      head.add(eyeL, eyeR);
      const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.72, 8), stdMat('#1f2937', 0.5, 0.4));
      hornL.position.set(-0.24, 0.36, -0.35);
      hornL.rotation.x = -0.8;
      const hornR = hornL.clone();
      hornR.position.x = 0.24;
      head.add(hornL, hornR);
      root.add(head);

      const tail = new THREE.Group();
      tail.position.set(0, 2.55, -1.2);
      for (let i = 0; i < 4; i++) {
        const seg = new THREE.Mesh(new THREE.ConeGeometry(0.42 - i * 0.08, 1.0, 10), matBody);
        seg.rotation.x = -Math.PI / 2;
        seg.position.set(0, -i * 0.08, -i * 0.72 - 0.3);
        tail.add(seg);
      }
      root.add(tail);

      const makeWing = (side) => {
        const pivot = new THREE.Group();
        pivot.position.set(side * 0.55, 2.9, 0.2);
        const shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.lineTo(side * 3.1, 1.1);
        shape.lineTo(side * 3.6, -0.6);
        shape.lineTo(side * 2.2, -0.2);
        shape.lineTo(side * 1.6, -1.1);
        shape.lineTo(side * 0.8, -0.4);
        shape.closePath();
        const wingGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: false });
        const wingMat = stdMat('#7f1d1d', 0.55, 0.2, { side: THREE.DoubleSide });
        const mesh = new THREE.Mesh(wingGeo, wingMat);
        mesh.rotation.x = Math.PI / 2;
        pivot.add(mesh);
        root.add(pivot);
        return pivot;
      };
      const leftWing = makeWing(-1);
      const rightWing = makeWing(1);
      root.userData.parts = { leftWing, rightWing, tail, head };
      castRec(root);
      break;
    }
    case 'car': {
      root = new THREE.Group();
      const paint = stdMat(color, 0.16, 0.82);
      // Lower chassis
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.52, 4.65), paint);
      base.position.y = 0.62;
      base.userData.tintable = true;
      root.add(base);
      // Sculpted hood & nose
      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.28, 1.65), paint);
      hood.position.set(0, 0.86, 1.42);
      hood.rotation.x = 0.12;
      hood.userData.tintable = true;
      root.add(hood);
      // Cockpit glass canopy
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.56, 2.05), stdMat('#0f172a', 0.05, 0.95));
      canopy.position.set(0, 1.12, -0.1);
      root.add(canopy);
      // Rear spoiler
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.08, 0.42), stdMat('#111827', 0.3, 0.7));
      wing.position.set(0, 1.24, -2.08);
      const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.38, 0.16), stdMat('#111827', 0.4, 0.7));
      strutL.position.set(-0.7, 1.04, -2.08);
      const strutR = strutL.clone(); strutR.position.x = 0.7;
      root.add(wing, strutL, strutR);
      // Headlights & taillights
      const hlMat = stdMat('#fef9c3', 0.1, 0, { emissive: '#e0f2fe', emissiveIntensity: 3.0 });
      const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.12), hlMat);
      hlL.position.set(-0.68, 0.72, 2.32);
      const hlR = hlL.clone(); hlR.position.x = 0.68;
      const tlMat = stdMat('#ef4444', 0.1, 0, { emissive: '#ef4444', emissiveIntensity: 3.2 });
      const tl = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.1, 0.1), tlMat);
      tl.position.set(0, 0.74, -2.32);
      // Ground headlight beams
      const beam = new THREE.PointLight(0xe0f2fe, 6, 12, 1.6);
      beam.position.set(0, 0.9, 3.2);
      root.add(hlL, hlR, tl, beam);
      // Wheels
      const wheels = [];
      const wCoords = [[-1.08, 0.42, 1.48], [1.08, 0.42, 1.48], [-1.08, 0.42, -1.48], [1.08, 0.42, -1.48]];
      wCoords.forEach(([x, y, z]) => {
        const wg = new THREE.Group();
        wg.position.set(x, y, z);
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.34, 24), stdMat('#18181b', 0.85, 0.05));
        tire.rotation.z = Math.PI / 2;
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.36, 12), stdMat('#cbd5e1', 0.2, 0.95));
        rim.rotation.z = Math.PI / 2;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.52), stdMat('#f59e0b', 0.25, 0.85));
        wg.add(tire, rim, spoke);
        root.add(wg);
        wheels.push(wg);
      });
      root.userData.parts = { wheels };
      castRec(root);
      break;
    }
    case 'bike': {
      root = new THREE.Group();
      const bodyMat = stdMat(color, 0.2, 0.8);
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.62, 2.7), bodyMat);
      chassis.position.y = 0.82;
      chassis.userData.tintable = true;
      root.add(chassis);
      const wheels = [];
      [-1.18, 1.18].forEach((z) => {
        const g = new THREE.Group();
        g.position.set(0, 0.52, z);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.11, 14, 28), stdMat('#111827', 0.5, 0.5));
        ring.rotation.y = Math.PI / 2;
        const glow = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.035, 10, 28), stdMat('#38bdf8', 0.1, 0, { emissive: '#38bdf8', emissiveIntensity: 3.0 }));
        glow.rotation.y = Math.PI / 2;
        g.add(ring, glow);
        root.add(g);
        wheels.push(g);
      });
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.36, 0.9), stdMat('#0f172a', 0.08, 0.9));
      canopy.position.set(0, 1.24, 0.55);
      canopy.rotation.x = 0.4;
      root.add(canopy);
      root.userData.parts = { wheels };
      castRec(root);
      break;
    }
    case 'rocket': {
      root = new THREE.Group();
      const hull = stdMat(color, 0.26, 0.65);
      const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.72, 4.4, 24), hull);
      fuselage.position.y = 2.8;
      fuselage.userData.tintable = true;
      root.add(fuselage);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.61, 0.61, 0.45, 24), stdMat('#dc2626', 0.35, 0.35));
      band.position.y = 4.2;
      root.add(band);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.65, 24), stdMat('#dc2626', 0.3, 0.45));
      nose.position.y = 5.82;
      root.add(nose);
      const porthole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 18), stdMat('#38bdf8', 0.1, 0.4, { emissive: '#38bdf8', emissiveIntensity: 1.8 }));
      porthole.rotation.x = Math.PI / 2;
      porthole.position.set(0, 3.45, 0.61);
      root.add(porthole);
      for (let i = 0; i < 4; i++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.4, 0.85), stdMat('#dc2626', 0.35, 0.4));
        const a = (i * Math.PI) / 2;
        fin.position.set(Math.sin(a) * 0.82, 1.25, Math.cos(a) * 0.82);
        fin.rotation.y = a;
        root.add(fin);
      }
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.54, 0.65, 20), stdMat('#1f2937', 0.35, 0.9));
      nozzle.position.y = 0.48;
      root.add(nozzle);
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.46, 2.2, 16),
        new THREE.MeshBasicMaterial({ color: 0xffa62b, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending })
      );
      flame.rotation.x = Math.PI;
      flame.position.y = -0.92;
      const thrustLight = new THREE.PointLight(0xff8c1a, 14, 18, 1.5);
      thrustLight.position.y = -1.1;
      root.add(flame, thrustLight);
      root.userData.parts = { flame, thrustLight };
      castRec(root);
      break;
    }
    case 'jet': {
      root = new THREE.Group();
      const mat = stdMat(color, 0.25, 0.78);
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.48, 4.8, 12), mat);
      body.rotation.x = Math.PI / 2;
      body.position.y = 2.6;
      body.userData.tintable = true;
      root.add(body);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.1, 1.7), mat);
      wing.position.set(0, 2.55, -0.3);
      wing.userData.tintable = true;
      root.add(wing);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.9), mat);
      tail.position.set(0, 2.65, -2.05);
      const vfin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 0.95), stdMat('#f59e0b', 0.35, 0.6));
      vfin.position.set(0, 3.1, -2.0);
      const canopy = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.85, 8, 14), stdMat('#38bdf8', 0.08, 0.9, { emissive: '#0c4a6e', emissiveIntensity: 0.7 }));
      canopy.rotation.x = Math.PI / 2;
      canopy.position.set(0, 2.86, 0.65);
      const thruster = new THREE.Mesh(
        new THREE.ConeGeometry(0.26, 1.6, 12),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
      );
      thruster.rotation.x = -Math.PI / 2;
      thruster.position.set(0, 2.6, -3.1);
      root.add(tail, vfin, canopy, thruster);
      root.userData.parts = { flame: thruster };
      castRec(root);
      break;
    }
    case 'drone': {
      root = new THREE.Group();
      const hub = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.28, 0.85), stdMat(color, 0.3, 0.75));
      hub.position.y = 2.6;
      hub.userData.tintable = true;
      root.add(hub);
      const cam = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), stdMat('#0f172a', 0.1, 0.9));
      cam.position.set(0, 2.38, 0.25);
      root.add(cam);
      const rotors = [];
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 1.0), stdMat('#475569', 0.3, 0.8));
        arm.position.set(sx * 0.45, 2.62, sz * 0.45);
        arm.rotation.y = Math.atan2(sx, sz);
        root.add(arm);
        const rg = new THREE.Group();
        rg.position.set(sx * 0.78, 2.74, sz * 0.78);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.025, 0.09), stdMat('#38bdf8', 0.2, 0.6, { emissive: '#0ea5e9', emissiveIntensity: 0.7 }));
        const blade2 = blade.clone(); blade2.rotation.y = Math.PI / 2;
        rg.add(blade, blade2);
        root.add(rg);
        rotors.push(rg);
      });
      root.userData.parts = { rotors };
      castRec(root);
      break;
    }
    case 'phone': {
      root = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.55, 3.1, 0.18), stdMat(color, 0.18, 0.92));
      body.position.y = 2.05;
      body.userData.tintable = true;
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.9), stdMat('#0f172a', 0.05, 0.2, { map: getBillboardTexture('OG AI', 'PRO 3D STUDIO', '#f59e0b'), emissive: '#ffffff', emissiveMap: getBillboardTexture('OG AI', 'PRO 3D STUDIO', '#f59e0b'), emissiveIntensity: 0.65 }));
      screen.position.set(0, 2.05, 0.095);
      const camIsland = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.06), stdMat('#0f172a', 0.15, 0.95));
      camIsland.position.set(-0.36, 3.06, -0.11);
      root.add(body, screen, camIsland);
      castRec(root);
      break;
    }
    case 'trophy': {
      root = new THREE.Group();
      const gold = stdMat(color, 0.14, 0.96);
      gold.userData = { tintable: true };
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.8, 0.42, 24), stdMat('#1f2937', 0.35, 0.4));
      plinth.position.y = 0.21;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.85, 20), gold);
      stem.position.y = 0.82;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.34, 1.15, 28), gold);
      cup.position.y = 1.8;
      cup.userData.tintable = true;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.07, 12, 30), gold);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 2.36;
      const handleL = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 10, 20, Math.PI), gold);
      handleL.position.set(-0.7, 1.85, 0);
      handleL.rotation.z = Math.PI / 2;
      const handleR = handleL.clone();
      handleR.position.x = 0.7;
      handleR.rotation.z = -Math.PI / 2;
      root.add(plinth, stem, cup, rim, handleL, handleR);
      castRec(root);
      break;
    }
    case 'tree': {
      root = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.8, 10), stdMat('#5c3a21', 0.9, 0.0));
      trunk.position.y = 0.9;
      root.add(trunk);
      const canopy = new THREE.Group();
      canopy.position.y = 1.6;
      for (let i = 0; i < 3; i++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.35 - i * 0.3, 1.9, 10), stdMat(color, 0.78, 0.02));
        cone.position.y = 0.85 + i * 1.05;
        cone.userData.tintable = true;
        canopy.add(cone);
      }
      root.add(canopy);
      root.userData.parts = { canopy };
      castRec(root);
      break;
    }
    case 'palm': {
      root = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, 4.2, 10), stdMat('#78553a', 0.88, 0));
      trunk.position.set(0.2, 2.05, 0);
      trunk.rotation.z = -0.14;
      root.add(trunk);
      const crown = new THREE.Group();
      crown.position.set(0.5, 4.1, 0);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const frond = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 2.1), stdMat(color, 0.7, 0.02));
        frond.position.set(Math.sin(a) * 0.95, 0.05, Math.cos(a) * 0.95);
        frond.rotation.y = a;
        frond.rotation.x = 0.32;
        frond.userData.tintable = true;
        crown.add(frond);
      }
      root.add(crown);
      root.userData.parts = { canopy: crown };
      castRec(root);
      break;
    }
    case 'portal': {
      root = new THREE.Group();
      const outer = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.2, 18, 48), stdMat('#334155', 0.25, 0.9));
      outer.position.y = 2.4;
      const inner = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.09, 14, 48), stdMat(color, 0.1, 0.2, { emissive: color, emissiveIntensity: 3.5 }));
      inner.position.y = 2.4;
      inner.userData.tintable = true;
      const core = new THREE.Mesh(new THREE.CircleGeometry(1.86, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.28, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
      core.position.y = 2.4;
      root.add(outer, inner, core);
      castRec(root, false, false);
      break;
    }
    case 'crystal': {
      root = new THREE.Group();
      const mat = stdMat(color, 0.1, 0.3, { emissive: color, emissiveIntensity: 1.6, transparent: true, opacity: 0.92 });
      const main = new THREE.Mesh(new THREE.OctahedronGeometry(0.88, 0), mat);
      main.scale.set(0.75, 1.85, 0.75);
      main.position.y = 2.0;
      main.userData.tintable = true;
      root.add(main);
      for (let i = 0; i < 3; i++) {
        const sub = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), mat);
        sub.scale.set(0.7, 1.5, 0.7);
        const a = (i * Math.PI * 2) / 3;
        sub.position.set(Math.cos(a) * 0.65, 1.2, Math.sin(a) * 0.65);
        sub.rotation.z = (i - 1) * 0.3;
        root.add(sub);
      }
      break;
    }
    case 'earth': {
      root = new THREE.Group();
      const globe = new THREE.Mesh(new THREE.SphereGeometry(1.85, 42, 32), stdMat('#ffffff', 0.55, 0.08, { map: getEarthTexture() }));
      globe.position.y = 2.6;
      const moon = new THREE.Mesh(new THREE.SphereGeometry(0.44, 24, 18), stdMat('#cbd5e1', 0.85, 0.05));
      moon.position.set(3.2, 3.0, 0);
      const orbitPivot = new THREE.Group();
      orbitPivot.position.y = 0;
      orbitPivot.add(moon);
      root.add(globe, orbitPivot);
      root.userData.parts = { moonPivot: orbitPivot };
      castRec(root);
      break;
    }
    case 'saturn': {
      root = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(1.55, 36, 28), stdMat(color, 0.65, 0.05));
      body.position.y = 2.6;
      body.userData.tintable = true;
      const ring = new THREE.Mesh(new THREE.RingGeometry(2.1, 3.55, 56), new THREE.MeshStandardMaterial({
        map: getSaturnRingTexture(), side: THREE.DoubleSide, transparent: true, opacity: 0.92, roughness: 0.7
      }));
      ring.position.y = 2.6;
      ring.rotation.x = Math.PI / 2 - 0.38;
      root.add(body, ring);
      castRec(root);
      break;
    }
    case 'house': {
      root = new THREE.Group();
      const wall = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.2, 3.6), stdMat(color, 0.65, 0.05));
      wall.position.y = 1.1;
      wall.userData.tintable = true;
      const upper = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.8, 3.0), stdMat('#cbd5e1', 0.55, 0.08));
      upper.position.set(0.4, 3.0, -0.2);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.24, 4.2), stdMat('#1f2937', 0.4, 0.5));
      roof.position.set(0.1, 4.0, 0);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.4, 0.1), stdMat('#fde68a', 0.1, 0.3, { emissive: '#f59e0b', emissiveIntensity: 0.9 }));
      glass.position.set(-0.5, 1.1, 1.81);
      const glass2 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.1, 0.1), stdMat('#bae6fd', 0.1, 0.5, { emissive: '#38bdf8', emissiveIntensity: 0.6 }));
      glass2.position.set(0.4, 3.0, 1.32);
      root.add(wall, upper, roof, glass, glass2);
      castRec(root);
      break;
    }
    case 'campfire': {
      root = new THREE.Group();
      for (let i = 0; i < 4; i++) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.6, 8), stdMat('#5b3a29', 0.9, 0));
        log.position.y = 0.2;
        log.rotation.z = Math.PI / 2 - 0.35;
        log.rotation.y = (i * Math.PI) / 2;
        root.add(log);
      }
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.45, 10), new THREE.MeshBasicMaterial({ color: 0xff7a18, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending }));
      flame.position.y = 0.78;
      const glow = new THREE.PointLight(0xff7700, 12, 16, 1.6);
      glow.position.y = 1.0;
      root.add(flame, glow);
      root.userData.parts = { flame, thrustLight: glow };
      break;
    }
    case 'sword': {
      root = new THREE.Group();
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.7, 0.06), stdMat('#e2e8f0', 0.12, 0.95, { emissive: color, emissiveIntensity: 0.85 }));
      blade.position.y = 2.4;
      blade.userData.tintable = true;
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.2), stdMat('#f59e0b', 0.2, 0.92));
      guard.position.y = 1.05;
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.65, 12), stdMat('#1f2937', 0.6, 0.2));
      hilt.position.y = 0.65;
      root.add(blade, guard, hilt);
      castRec(root);
      break;
    }
    case 'chest': {
      root = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.95, 1.05), stdMat(color, 0.65, 0.15));
      base.position.y = 0.48;
      base.userData.tintable = true;
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 1.62, 16, 1, false, 0, Math.PI), stdMat(color, 0.6, 0.15));
      lid.rotation.z = Math.PI / 2;
      lid.position.y = 0.96;
      const band = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.12, 1.12), stdMat('#f59e0b', 0.2, 0.95));
      band.position.y = 0.96;
      const glow = new THREE.PointLight(0xfde047, 5, 8);
      glow.position.y = 1.3;
      root.add(base, lid, band, glow);
      castRec(root);
      break;
    }
    default: {
      root = makeCharacterBase({ bodyColor: color, accentColor: '#f59e0b', headColor: '#f1c27d', visorColor: '#38bdf8' });
    }
  }

  root.userData.modelType = typeId;
  root.userData.baseColor = color;
  return root;
}

export function applyModelColor(obj, hex) {
  obj.userData.baseColor = hex;
  obj.traverse((c) => {
    if (c.isMesh && c.userData.tintable && c.material && c.material.color) {
      c.material.color.set(hex);
      if (c.material.emissive && c.material.emissiveIntensity > 0.5 && c.userData.modelType !== 'phone') {
        c.material.emissive.set(hex);
      }
    }
  });
}

export function buildEnvironment(envId) {
  const group = new THREE.Group();
  group.name = `ENV_${envId}`;
  const animRefs = { waters: [], spots: [], trees: [] };

  switch (envId) {
    case 'cyber_city': {
      const asphalt = getAsphaltTexture();
      const road = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 140),
        stdMat('#ffffff', 0.36, 0.22, { map: asphalt.map, roughnessMap: asphalt.roughnessMap })
      );
      road.rotation.x = -Math.PI / 2;
      road.receiveShadow = true;
      group.add(road);

      // Sidewalks
      const walkMat = stdMat('#232730', 0.65, 0.15);
      [-14, 14].forEach((x) => {
        const sw = new THREE.Mesh(new THREE.BoxGeometry(14, 0.28, 140), walkMat);
        sw.position.set(x, 0.06, 0);
        sw.receiveShadow = true;
        group.add(sw);
      });

      // Skyscrapers with lit windows
      const winTex1 = getBuildingWindowTexture('#f59e0b', '#38bdf8');
      const winTex2 = getBuildingWindowTexture('#fb923c', '#93c5fd');
      for (let z = -52; z <= 32; z += 10.5) {
        [-1, 1].forEach((side) => {
          const w = 5.5 + (Math.abs(z * 13) % 4);
          const h = 14 + ((Math.abs(z * 7 + side * 5)) % 22);
          const d = 6.5;
          const wt = (Math.abs(z) + side) % 2 === 0 ? winTex1 : winTex2;
          const bMat = new THREE.MeshStandardMaterial({
            color: 0xffffff, map: wt.map, emissive: 0xffffff, emissiveMap: wt.emissiveMap,
            emissiveIntensity: 0.52, roughness: 0.35, metalness: 0.55
          });
          const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMat);
          b.position.set(side * (11.5 + w * 0.45), h / 2, z);
          b.castShadow = true;
          b.receiveShadow = true;
          group.add(b);
          // Rooftop beacon
          if (h > 22) {
            const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshBasicMaterial({ color: side > 0 ? 0xf59e0b : 0x38bdf8 }));
            beacon.position.set(b.position.x, h + 0.4, z);
            group.add(beacon);
          }
        });
      }
      // Hero billboard over the street
      const bbTex = getBillboardTexture('OG ANIMATION', '3D AI STUDIO', '#f59e0b');
      const bb = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.2), new THREE.MeshBasicMaterial({ map: bbTex }));
      bb.position.set(0, 12.5, -24);
      const bbFrame = new THREE.Mesh(new THREE.BoxGeometry(11.4, 5.6, 0.35), stdMat('#111827', 0.4, 0.8));
      bbFrame.position.set(0, 12.5, -24.22);
      group.add(bb, bbFrame);

      // Streetlights
      for (let z = -30; z <= 20; z += 14) {
        [-6.6, 6.6].forEach((x) => {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 6.2, 8), stdMat('#334155', 0.35, 0.85));
          pole.position.set(x, 3.1, z);
          const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.14, 0.25), new THREE.MeshBasicMaterial({ color: x < 0 ? 0x38bdf8 : 0xf59e0b }));
          lamp.position.set(x + (x < 0 ? 0.4 : -0.4), 6.2, z);
          group.add(pole, lamp);
        });
      }
      break;
    }
    case 'forest': {
      const ground = new THREE.Mesh(new THREE.CircleGeometry(65, 48), stdMat('#ffffff', 0.92, 0.02, { map: getGrassTexture() }));
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      group.add(ground);
      // Stone path
      const path = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 42), stdMat('#78716c', 0.95, 0));
      path.rotation.x = -Math.PI / 2;
      path.position.y = 0.02;
      path.receiveShadow = true;
      group.add(path);
      // Ring of pine trees
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2 + (i % 3) * 0.12;
        const r = 8.5 + (i % 4) * 5.2;
        const t = buildModel('tree', i % 2 === 0 ? '#166534' : '#15803d');
        const sc = 0.85 + (i % 5) * 0.28;
        t.scale.setScalar(sc);
        t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
        t.rotation.y = a * 2;
        group.add(t);
        animRefs.trees.push(t);
      }
      // Mossy boulders
      for (let i = 0; i < 10; i++) {
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6 + (i % 3) * 0.45, 0), stdMat('#57534e', 0.92, 0.05));
        const a = i * 1.15;
        rock.position.set(Math.cos(a) * (5 + (i % 3) * 2.5), 0.3, Math.sin(a) * (5 + (i % 3) * 2.5));
        rock.scale.y = 0.65;
        rock.castShadow = true;
        rock.receiveShadow = true;
        group.add(rock);
      }
      break;
    }
    case 'studio': {
      const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 48), stdMat('#ffffff', 0.32, 0.35, { map: getStudioFloorTexture() }));
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      group.add(floor);
      // Curved cyclorama sweep wall
      const sweep = new THREE.Mesh(new THREE.CylinderGeometry(20, 20, 14, 48, 1, true, Math.PI * 0.6, Math.PI * 0.8), stdMat('#262b35', 0.8, 0.1, { side: THREE.BackSide }));
      sweep.position.set(0, 7, 0);
      group.add(sweep);
      // Sleek turntable pedestal ring
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.1, 0.18, 48), stdMat('#111827', 0.25, 0.8));
      ped.position.y = 0.09;
      ped.receiveShadow = true;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(3.9, 0.045, 12, 64), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.19;
      group.add(ped, ring);
      break;
    }
    case 'mars': {
      const geo = new THREE.PlaneGeometry(110, 110, 48, 48);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const dist = Math.hypot(x, z);
        const edge = Math.max(0, (dist - 8) / 36);
        const y = (Math.sin(x * 0.12) * Math.cos(z * 0.1) * 1.4 + Math.sin(dist * 0.22) * 0.6) * Math.min(2.2, edge * 2.5);
        pos.setY(i, y);
      }
      geo.computeVertexNormals();
      const terrain = new THREE.Mesh(geo, stdMat('#ffffff', 0.94, 0.02, { map: getSandTexture(true) }));
      terrain.receiveShadow = true;
      group.add(terrain);
      // Distant mesas
      [[-20, -24, 9, 12], [22, -26, 11, 16], [0, -34, 14, 19]].forEach(([x, z, r, h]) => {
        const mesa = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.65, r, h, 7), stdMat('#8a3c22', 0.95, 0.02));
        mesa.position.set(x, h / 2 - 1, z);
        group.add(mesa);
      });
      break;
    }
    case 'castle': {
      const stone = getStoneTexture();
      const floor = new THREE.Mesh(new THREE.CircleGeometry(46, 36), stdMat('#4b5563', 0.92, 0.05, { map: stone }));
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      group.add(floor);
      // Back wall + twin towers
      const wall = new THREE.Mesh(new THREE.BoxGeometry(24, 8, 2.2), stdMat('#ffffff', 0.9, 0.05, { map: stone }));
      wall.position.set(0, 4, -12);
      wall.receiveShadow = true;
      wall.castShadow = true;
      group.add(wall);
      const gate = new THREE.Mesh(new THREE.BoxGeometry(4.5, 5.2, 2.4), stdMat('#27272a', 0.85, 0.2));
      gate.position.set(0, 2.6, -12);
      group.add(gate);
      [-12, 12].forEach((x) => {
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 12, 14), stdMat('#ffffff', 0.88, 0.05, { map: stone }));
        tower.position.set(x, 6, -12);
        tower.castShadow = true;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(3.2, 4.5, 14), stdMat('#991b1b', 0.72, 0.1));
        spire.position.set(x, 14.2, -12);
        const torch = new THREE.PointLight(0xff7a18, 12, 18, 1.5);
        torch.position.set(x * 0.45, 4.8, -10.2);
        group.add(tower, spire, torch);
      });
      break;
    }
    case 'ocean': {
      const geo = new THREE.PlaneGeometry(140, 140, 42, 42);
      geo.rotateX(-Math.PI / 2);
      const water = new THREE.Mesh(geo, stdMat('#0284c7', 0.14, 0.65, { transparent: true, opacity: 0.92 }));
      water.position.y = -0.3;
      water.receiveShadow = true;
      group.add(water);
      animRefs.waters.push(water);
      // Sandy island
      const island = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 13.5, 1.4, 32), stdMat('#ffffff', 0.92, 0.02, { map: getSandTexture(false) }));
      island.position.y = -0.35;
      island.receiveShadow = true;
      group.add(island);
      [[-6, -4], [6.2, -3.5], [4.5, -6.5]].forEach(([x, z], i) => {
        const p = buildModel('palm');
        p.position.set(x, 0.2, z);
        p.rotation.y = i * 1.6;
        group.add(p);
        animRefs.trees.push(p);
      });
      break;
    }
    case 'space': {
      // Starfield sphere
      const count = 2000;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const r = 45 + Math.random() * 55;
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
        pos[i * 3 + 1] = r * Math.cos(ph);
        pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
      }
      const sGeo = new THREE.BufferGeometry();
      sGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const stars = new THREE.Points(sGeo, new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.45 }));
      group.add(stars);
      // Glowing distant sun
      const sun = new THREE.Mesh(new THREE.SphereGeometry(5.5, 32, 24), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
      sun.position.set(-22, 14, -44);
      const sunLight = new THREE.PointLight(0xffedd5, 35, 160, 0.6);
      sunLight.position.copy(sun.position);
      group.add(sun, sunLight);
      // Translucent orbital ring grid
      const ring = new THREE.Mesh(new THREE.RingGeometry(11.8, 12.0, 64), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2;
      group.add(ring);
      break;
    }
    case 'concert': {
      const stage = new THREE.Mesh(new THREE.BoxGeometry(18, 0.9, 10), stdMat('#111827', 0.25, 0.75));
      stage.position.set(0, 0.45, -2);
      stage.receiveShadow = true;
      group.add(stage);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), stdMat('#181b20', 0.5, 0.3));
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      group.add(floor);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(16, 7.5), new THREE.MeshBasicMaterial({ map: getBillboardTexture('LIVE SHOW', 'OG STAGE ENGINE', '#38bdf8') }));
      screen.position.set(0, 5.2, -7.2);
      group.add(screen);
      // Sweeping spotlight cones
      [-6, -2, 2, 6].forEach((x, idx) => {
        const beam = new THREE.Mesh(
          new THREE.ConeGeometry(2.2, 14, 16, 1, true),
          new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0xf59e0b : 0x38bdf8, transparent: true, opacity: 0.14, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        beam.position.set(x, 6.8, -4.5);
        beam.rotation.z = idx < 2 ? -0.35 : 0.35;
        group.add(beam);
        animRefs.spots.push(beam);
      });
      break;
    }
  }

  group.userData.envId = envId;
  group.userData.animRefs = animRefs;
  return group;
}

export function updateEnvironmentAnimation(envGroup, t) {
  if (!envGroup || !envGroup.userData.animRefs) return;
  const { waters, spots, trees } = envGroup.userData.animRefs;
  waters.forEach((w) => {
    const pos = w.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, Math.sin(x * 0.25 + t * 1.8) * 0.22 + Math.cos(z * 0.2 + t * 1.3) * 0.16);
    }
    pos.needsUpdate = true;
    w.geometry.computeVertexNormals();
  });
  spots.forEach((b, i) => {
    b.rotation.z = Math.sin(t * 1.4 + i * 1.1) * 0.55;
    b.rotation.x = Math.cos(t * 0.9 + i) * 0.2;
  });
  trees.forEach((tr, i) => {
    if (tr.userData.parts?.canopy) {
      tr.userData.parts.canopy.rotation.z = Math.sin(t * 1.1 + i) * 0.04;
    }
  });
}

export function updateModelAnimation(item, t) {
  const obj = item.object;
  const p = obj.userData.parts || {};
  const spd = item.animSpeed || 1;
  const tt = t * spd;
  const base = item.basePos;
  const clip = item.anim || 'idle';

  // Reset subtle local motion around user base transform
  obj.position.set(base.x, base.y, base.z);
  obj.rotation.set(item.baseRot.x, item.baseRot.y, item.baseRot.z);

  // Part resets
  if (p.leftArm) { p.leftArm.rotation.set(0, 0, 0); }
  if (p.rightArm) { p.rightArm.rotation.set(0, 0, 0); }
  if (p.leftLeg) { p.leftLeg.rotation.set(0, 0, 0); }
  if (p.rightLeg) { p.rightLeg.rotation.set(0, 0, 0); }
  if (p.head) { p.head.rotation.set(0, 0, 0); }

  switch (clip) {
    case 'idle':
      if (p.head) p.head.rotation.y = Math.sin(tt * 1.1) * 0.22;
      if (p.leftArm) p.leftArm.rotation.z = -0.08 - Math.sin(tt * 1.8) * 0.05;
      if (p.rightArm) p.rightArm.rotation.z = 0.08 + Math.sin(tt * 1.8) * 0.05;
      obj.position.y = base.y + Math.sin(tt * 2.0) * 0.04;
      break;
    case 'walk': {
      const s = Math.sin(tt * 4.5);
      if (p.leftArm) p.leftArm.rotation.x = s * 0.55;
      if (p.rightArm) p.rightArm.rotation.x = -s * 0.55;
      if (p.leftLeg) p.leftLeg.rotation.x = -s * 0.52;
      if (p.rightLeg) p.rightLeg.rotation.x = s * 0.52;
      obj.position.y = base.y + Math.abs(Math.cos(tt * 4.5)) * 0.08;
      obj.position.z = base.z + Math.sin(tt * 0.7) * 2.2;
      break;
    }
    case 'run': {
      const s = Math.sin(tt * 8.2);
      if (p.leftArm) p.leftArm.rotation.x = s * 0.95;
      if (p.rightArm) p.rightArm.rotation.x = -s * 0.95;
      if (p.leftLeg) p.leftLeg.rotation.x = -s * 0.92;
      if (p.rightLeg) p.rightLeg.rotation.x = s * 0.92;
      obj.rotation.x = item.baseRot.x + 0.14;
      obj.position.y = base.y + Math.abs(Math.cos(tt * 8.2)) * 0.18;
      obj.position.z = base.z + Math.sin(tt * 1.2) * 3.8;
      break;
    }
    case 'wave':
      if (p.rightArm) {
        p.rightArm.rotation.z = 2.45 + Math.sin(tt * 7.5) * 0.35;
      }
      if (p.head) p.head.rotation.y = Math.sin(tt * 2.2) * 0.25;
      break;
    case 'jump': {
      const k = Math.abs(Math.sin(tt * 2.8));
      obj.position.y = base.y + k * 2.1;
      if (p.leftArm) p.leftArm.rotation.z = -0.5 - k * 1.4;
      if (p.rightArm) p.rightArm.rotation.z = 0.5 + k * 1.4;
      if (p.leftLeg) p.leftLeg.rotation.x = -k * 0.4;
      if (p.rightLeg) p.rightLeg.rotation.x = k * 0.35;
      break;
    }
    case 'dance':
      obj.position.y = base.y + Math.abs(Math.sin(tt * 5.2)) * 0.24;
      obj.rotation.y = item.baseRot.y + Math.sin(tt * 2.6) * 0.45;
      if (p.leftArm) p.leftArm.rotation.z = -1.2 + Math.sin(tt * 5.2) * 0.85;
      if (p.rightArm) p.rightArm.rotation.z = 1.2 + Math.cos(tt * 5.2) * 0.85;
      if (p.leftLeg) p.leftLeg.rotation.z = Math.sin(tt * 5.2) * 0.18;
      if (p.rightLeg) p.rightLeg.rotation.z = -Math.sin(tt * 5.2) * 0.18;
      break;
    case 'drive':
      if (p.wheels) p.wheels.forEach((w) => { w.rotation.x = tt * 10; });
      obj.position.z = base.z + (((tt * 3.8) % 24) - 12);
      obj.position.y = base.y + Math.sin(tt * 14) * 0.015;
      break;
    case 'fly':
      obj.position.y = base.y + Math.sin(tt * 1.8) * 1.1;
      obj.position.x = base.x + Math.sin(tt * 0.65) * 3.4;
      obj.rotation.z = item.baseRot.z - Math.cos(tt * 0.65) * 0.22;
      if (p.leftWing) p.leftWing.rotation.z = Math.sin(tt * 5.6) * 0.62;
      if (p.rightWing) p.rightWing.rotation.z = -Math.sin(tt * 5.6) * 0.62;
      if (p.tail) p.tail.rotation.y = Math.sin(tt * 3.5) * 0.28;
      break;
    case 'launch': {
      const cycle = (tt * 0.22) % 1;
      const lift = Math.pow(cycle, 2.2) * 20;
      obj.position.y = base.y + lift;
      obj.position.x = base.x + (Math.sin(tt * 28) * 0.05) * (1 - cycle);
      if (p.flame) p.flame.scale.set(1 + Math.sin(tt * 35) * 0.18, 0.9 + Math.cos(tt * 40) * 0.3, 1);
      if (p.thrustLight) p.thrustLight.intensity = 14 + Math.sin(tt * 30) * 6;
      break;
    }
    case 'spin':
      obj.rotation.y = item.baseRot.y + tt * 1.15;
      break;
    case 'float':
      obj.position.y = base.y + Math.sin(tt * 1.6) * 0.55;
      obj.rotation.y = item.baseRot.y + Math.sin(tt * 0.55) * 0.35;
      obj.rotation.z = item.baseRot.z + Math.cos(tt * 1.2) * 0.06;
      break;
    case 'sway':
      if (p.canopy) p.canopy.rotation.z = Math.sin(tt * 1.4) * 0.07;
      break;
    case 'pulse':
      if (p.flame) p.flame.scale.set(1 + Math.sin(tt * 16) * 0.15, 0.9 + Math.sin(tt * 22) * 0.25, 1);
      if (p.thrustLight) p.thrustLight.intensity = 10 + Math.sin(tt * 16) * 4;
      obj.scale.setScalar(item.baseScale * (1 + Math.sin(tt * 3.2) * 0.04));
      return;
    case 'static':
    default:
      break;
  }

  // Always animate secondary parts (rotors, moon orbit, rocket idle flame)
  if (p.rotors) p.rotors.forEach((r) => { r.rotation.y = tt * 24; });
  if (p.moonPivot) p.moonPivot.rotation.y = tt * 0.9;
  if (p.flame && clip !== 'launch' && clip !== 'pulse') {
    p.flame.scale.set(1, 0.85 + Math.sin(tt * 28) * 0.2, 1);
  }
  obj.scale.setScalar(item.baseScale);
}
