// OG Animation — Conversational AI Director (Hinglish + Hindi + English)
// Supports multi-turn incremental editing right onto the live 3D video AND multi-shot script generation.
// Works 100% FREE offline with zero API keys! Optional user-supplied Gemini/OpenAI key supported.
import { MODEL_CATALOG, ENV_CATALOG } from '../models/catalog.js';
import { MOOD_PRESETS, CAMERA_MODES } from '../engine/studio.js';

const COLOR_MAP = [
  { hex: '#ef4444', words: ['red', 'laal', 'lal', 'crimson', 'scarlet'] },
  { hex: '#3b82f6', words: ['blue', 'neela', 'nila', 'royal'] },
  { hex: '#22c55e', words: ['green', 'hara', 'emerald'] },
  { hex: '#f59e0b', words: ['gold', 'golden', 'sunahra', 'amber', 'orange', 'narangi', 'saffron', 'bhagwa'] },
  { hex: '#fde047', words: ['yellow', 'peela', 'pila'] },
  { hex: '#06b6d4', words: ['cyan', 'aqua', 'firozi', 'sky blue', 'aasmaani'] },
  { hex: '#f8fafc', words: ['white', 'safed', 'silver', 'chandi'] },
  { hex: '#1e293b', words: ['black', 'kala', 'dark', 'kaala', 'matte'] },
  { hex: '#ec4899', words: ['pink', 'gulabi'] },
  { hex: '#78350f', words: ['brown', 'bhura'] }
];

const VFX_MAP = [
  { id: 'rain', label: 'Rain', words: ['rain', 'baarish', 'barish', 'barsat', 'drizzle'] },
  { id: 'snow', label: 'Snow', words: ['snow', 'barf', 'winter', 'snowfall'] },
  { id: 'fire', label: 'Fire', words: ['fire', 'aag', 'flame', 'flames', 'ember'] },
  { id: 'explosion', label: 'Explosion', words: ['explosion', 'blast', 'dhamaka', 'boom', 'explode', 'fat'] },
  { id: 'smoke', label: 'Smoke', words: ['smoke', 'dhuan', 'mist', 'haze'] },
  { id: 'lightning', label: 'Lightning', words: ['lightning', 'bijli', 'thunder', 'bolt', 'tufan'] },
  { id: 'confetti', label: 'Confetti', words: ['confetti', 'party', 'celebration', 'jashn', 'birthday'] },
  { id: 'fireflies', label: 'Fireflies', words: ['fireflies', 'jugnu', 'magic', 'jaadu', 'sparkle', 'glow particles', 'particles'] },
  { id: 'speedlines', label: 'Speed Lines', words: ['speed lines', 'warp', 'hyperspace', 'fast lines'] }
];

const MOOD_KEYWORDS = [
  { id: 'cyber_night', words: ['night', 'raat', 'cyberpunk', 'cyber', 'neon', 'midnight'] },
  { id: 'golden_hour', words: ['golden hour', 'golden', 'warm', 'evening', 'shaam'] },
  { id: 'sunny_day', words: ['day', 'din', 'sunny', 'morning', 'subah', 'bright', 'dopahar'] },
  { id: 'sunset', words: ['sunset', 'dusk', 'sunrise', 'suryast', 'beach sunset'] },
  { id: 'storm', words: ['storm', 'toofan', 'tufan', 'cloudy', 'baadal'] },
  { id: 'studio', words: ['studio', 'clean', 'softbox', 'commercial', 'showroom', 'ad lighting'] },
  { id: 'dramatic_rim', words: ['dramatic', 'epic', 'cinematic', 'thriller', 'horror', 'dark mood'] },
  { id: 'mars_sunset', words: ['mars light', 'dusty', 'desert mood'] },
  { id: 'moonlight', words: ['moonlight', 'chandni', 'cool night'] },
  { id: 'deep_space', words: ['deep space', 'cosmos lighting', 'pitch black'] }
];

const CAM_KEYWORDS = [
  { id: 'orbit', words: ['orbit', 'ghoomo', 'around', 'circle'] },
  { id: 'turntable', words: ['turntable', '360', 'full rotate'] },
  { id: 'push_in', words: ['zoom in', 'push in', 'close up', 'closeup', 'paas', 'nazdeek'] },
  { id: 'zoom_out', words: ['zoom out', 'pull back', 'door', 'wide shot', 'reveal'] },
  { id: 'crane_up', words: ['crane', 'upar se', 'rise', 'top view'] },
  { id: 'low_angle', words: ['low angle', 'neeche se', 'hero shot', 'epic angle'] },
  { id: 'chase', words: ['chase', 'peeche', 'follow', 'tracking'] },
  { id: 'handheld', words: ['handheld', 'shake', 'shaky', 'action cam'] },
  { id: 'drone', words: ['drone', 'aerial', 'flyover', 'bird eye'] },
  { id: 'static', words: ['static', 'stop camera', 'ruko', 'manual camera', 'free cam'] }
];

const ANIM_KEYWORDS = [
  { id: 'run', words: ['run', 'running', 'daud', 'bhag', 'sprint'] },
  { id: 'walk', words: ['walk', 'walking', 'chal', 'chalo', 'stroll'] },
  { id: 'jump', words: ['jump', 'jumping', 'kood', 'kudo', 'leap'] },
  { id: 'wave', words: ['wave', 'hello', 'hi', 'haath hila', 'bye', 'namaste'] },
  { id: 'dance', words: ['dance', 'dancing', 'nach', 'nacho', 'groove'] },
  { id: 'drive', words: ['drive', 'driving', 'chala', 'race', 'speed', 'drift'] },
  { id: 'fly', words: ['fly', 'flying', 'ud', 'udo', 'soar'] },
  { id: 'launch', words: ['launch', 'liftoff', 'takeoff', 'blast off', 'upar jao'] },
  { id: 'spin', words: ['spin', 'rotate', 'ghoom', 'ghumao', 'turn'] },
  { id: 'float', words: ['float', 'floating', 'tair', 'hover', 'zero g'] },
  { id: 'static', words: ['freeze', 'stop', 'ruk', 'still'] }
];

function hasWord(text, words) {
  return words.some((w) => {
    const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(text);
  });
}

function findColor(text) {
  for (const c of COLOR_MAP) {
    if (hasWord(text, c.words)) return c;
  }
  return null;
}

function extractQuoted(text, keywords) {
  for (const kw of keywords) {
    const m = text.match(new RegExp(`${kw}\\s*(?:is|=|:|likho|rakho|set|to)?\\s*["'“]([^"'”]+)["'”]`, 'i'));
    if (m && m[1]) return m[1].trim();
  }
  const anyQ = text.match(/["“]([^"”]{2,64})["”]/);
  if (anyQ && keywords.some((k) => text.toLowerCase().includes(k))) return anyQ[1].trim();
  return null;
}

function isResetIntent(low) {
  return hasWord(low, ['clear scene', 'reset scene', 'sab hatao', 'naya scene', 'new scene', 'start fresh', 'empty scene', 'saaf karo']);
}

function isRemoveIntent(low) {
  return hasWord(low, ['remove', 'delete', 'hatao', 'hata do', 'nikalo', 'nikal do', 'band karo', 'turn off', 'stop']);
}

export async function runAIDirector(studio, rawPrompt, opts = {}) {
  const prompt = (rawPrompt || '').trim();
  if (!prompt) {
    return { reply: 'Script ya koi edit command likhiye — jaise: "Raat ka cyberpunk city, red car, baarish aur drone shot".', changes: [] };
  }

  // Optional user-supplied Gemini API key integration (strictly opt-in from Settings)
  if (opts.geminiKey) {
    try {
      const llmResult = await callGeminiPlanner(opts.geminiKey, prompt, studio.getSnapshot());
      if (llmResult && Array.isArray(llmResult.actions) && llmResult.actions.length) {
        studio.pushUndo();
        const changes = applyStructuredActions(studio, llmResult.actions);
        return { reply: llmResult.reply || 'Scene updated with AI Director!', changes, usedLLM: true };
      }
    } catch {
      // Gracefully fall back to free offline NLP engine
    }
  }

  const low = prompt.toLowerCase();
  const changes = [];

  // Undo / Redo shortcuts
  if (hasWord(low, ['undo', 'wapas', 'pichla', 'revert'])) {
    const ok = studio.undo();
    return {
      reply: ok ? 'Last change undo kar diya! Previous scene wapas aa gaya.' : 'Undo ke liye koi previous step nahi hai.',
      changes: ok ? ['↶ Undid last edit'] : []
    };
  }
  if (hasWord(low, ['redo', 'phir se karo'])) {
    const ok = studio.redo();
    return {
      reply: ok ? 'Change redo kar diya!' : 'Redo ke liye koi step available nahi hai.',
      changes: ok ? ['↷ Redid edit'] : []
    };
  }

  studio.pushUndo();

  // Check if user wants a fresh scene
  if (isResetIntent(low)) {
    studio.clearObjects({ silent: true });
    studio.vfx.clear();
    studio.shots = [];
    changes.push('Cleared previous scene');
  }

  // Check for full multi-shot script (Scene 1: ... Scene 2: ... / "then" / "phir")
  const isScript = /scene\s*\d+|shot\s*\d+/i.test(prompt);
  if (isScript) {
    const parts = prompt.split(/(?=scene\s*\d+|shot\s*\d+)/i).map((s) => s.trim()).filter(Boolean);
    const totalDur = Math.max(8, Math.min(36, parts.length * 5));
    studio.duration = totalDur;
    studio.shots = [];
    const perShot = totalDur / parts.length;
    parts.forEach((part, idx) => {
      const shotText = part.replace(/^(scene|shot)\s*\d+\s*[:\-]?\s*/i, '').trim();
      const sLow = shotText.toLowerCase();
      const cam = CAM_KEYWORDS.find((c) => hasWord(sLow, c.words))?.id || CAMERA_MODES[idx % 4].id;
      studio.shots.push({
        id: `shot_${idx + 1}`,
        start: Number((idx * perShot).toFixed(1)),
        end: Number(((idx + 1) * perShot).toFixed(1)),
        label: `Shot ${idx + 1}`,
        cameraMode: cam,
        subtitle: shotText.slice(0, 88)
      });
      // Apply objects/env/vfx mentioned in each shot
      applySingleBeat(studio, shotText, changes, idx > 0);
    });
    studio.cameraMode = studio.shots[0].cameraMode;
    studio.subtitleText = studio.shots[0].subtitle;
    studio.currentTime = 0;
    studio.activeShotIndex = -1;
    studio.playing = true;
    studio._notify();
    return {
      reply: `${parts.length} shots ka professional script timeline ready kar diya (${totalDur}s). Play karke dekho ya usi chat me aur edits bolo!`,
      changes
    };
  }

  // Single conversational edit command — split into clauses so "add dragon, make car gold, drone shot" applies each intent cleanly!
  const clauses = prompt.split(/[,;]+|\s+(?:phir|then|uske baad)\s+/i).map((c) => c.trim()).filter(Boolean);
  clauses.forEach((clause) => applySingleBeat(studio, clause, changes, false));
  studio._notify();

  if (changes.length === 0) {
    studio.undoStack.pop(); // no-op
    return {
      reply: 'Yeh samajh nahi aaya — try karo: "red sports car add karo", "baarish aur bijli dalo", "mood night karo", "camera drone shot karo", "hero ko dance karwao", ya "title \\"MY VIDEO\\" likho".',
      changes: []
    };
  }

  return {
    reply: `Done! Aapki live video me ${changes.length} update${changes.length > 1 ? 's' : ''} apply kar diye gaye. Aur kuch add/edit karna hai?`,
    changes
  };
}

function applySingleBeat(studio, text, changes, isSecondaryShot) {
  const low = text.toLowerCase();
  const removing = isRemoveIntent(low);
  const colorObj = findColor(low);

  // Duration update (e.g. "15 second", "20s")
  const durMatch = low.match(/(\d{1,2})\s*(?:s|sec|secs|second|seconds)\b/);
  if (durMatch) {
    const d = Math.max(4, Math.min(60, parseInt(durMatch[1], 10)));
    studio.duration = d;
    if (studio.shots.length === 1) studio.shots[0].end = d;
    changes.push(`Duration → ${d}s`);
  }

  // Aspect ratio
  if (hasWord(low, ['reel', 'reels', 'shorts', 'short', 'vertical', '9:16', 'portrait', 'tiktok'])) {
    studio.aspect = '9:16';
    changes.push('Aspect → 9:16 Reels');
  } else if (hasWord(low, ['square', '1:1', 'instagram post'])) {
    studio.aspect = '1:1';
    changes.push('Aspect → 1:1 Square');
  } else if (hasWord(low, ['youtube', 'landscape', '16:9', 'widescreen'])) {
    studio.aspect = '16:9';
    changes.push('Aspect → 16:9 HD');
  }

  // Environment change (if not removing)
  if (!removing) {
    const envHit = ENV_CATALOG.find((e) => hasWord(low, e.tags));
    if (envHit && (!isSecondaryShot || studio.envId !== envHit.id)) {
      studio.setEnvironment(envHit.id, { silent: true });
      changes.push(`Set → ${envHit.name}`);
      // Auto-pair mood if user didn't pick mood explicitly
      const explicitMood = MOOD_KEYWORDS.find((m) => hasWord(low, m.words));
      if (!explicitMood) {
        studio.setMood(envHit.mood, { silent: true });
      }
    }
  }

  // Mood / Lighting change
  const moodHit = MOOD_KEYWORDS.find((m) => hasWord(low, m.words));
  if (moodHit) {
    studio.setMood(moodHit.id, { silent: true });
    const ml = MOOD_PRESETS.find((x) => x.id === moodHit.id)?.label || moodHit.id;
    changes.push(`Lighting → ${ml}`);
  }

  // Camera motion
  const camHit = CAM_KEYWORDS.find((c) => hasWord(low, c.words));
  if (camHit) {
    studio.setCameraMode(camHit.id);
    if (studio.shots.length === 1) studio.shots[0].cameraMode = camHit.id;
    const cl = CAMERA_MODES.find((x) => x.id === camHit.id)?.label || camHit.id;
    changes.push(`Camera → ${cl}`);
  }

  // VFX add / remove
  VFX_MAP.forEach((v) => {
    if (hasWord(low, v.words)) {
      if (removing) {
        if (studio.vfx.remove(v.id)) changes.push(`− Removed ${v.label} VFX`);
      } else {
        if (studio.vfx.add(v.id)) changes.push(`+ Added ${v.label} VFX`);
      }
    }
  });

  // Bloom / Shadows / Fog
  if (hasWord(low, ['bloom', 'glow effect'])) {
    studio.setBloom(!removing, removing ? 0 : 0.48);
    changes.push(removing ? '− Bloom off' : '+ Bloom glow boost');
  }
  if (hasWord(low, ['fog', 'kohra', 'dhund'])) {
    studio.setFogMultiplier(removing ? 0.15 : 2.1);
    changes.push(removing ? 'Fog cleared' : 'Dense cinematic fog');
  }

  // Audio mood
  if (hasWord(low, ['music', 'audio', 'sound', 'song', 'gaana'])) {
    if (removing || hasWord(low, ['mute', 'silent'])) {
      studio.audio.setMood('none');
      changes.push('Audio muted');
    } else if (hasWord(low, ['epic', 'heroic'])) {
      studio.audio.setMood('epic');
      changes.push('Audio → Epic Cinema');
    } else if (hasWord(low, ['action', 'fast'])) {
      studio.audio.setMood('action');
      changes.push('Audio → Action Pulse');
    } else if (hasWord(low, ['calm', 'soft', 'relax'])) {
      studio.audio.setMood('ambient');
      changes.push('Audio → Calm Ambient');
    } else {
      studio.audio.setMood('cyber');
      changes.push('Audio → Cyber Synth');
    }
  }

  // Titles & Subtitles
  const newTitle = extractQuoted(text, ['title', 'heading', 'text', 'likho', 'name']);
  if (newTitle) {
    studio.titleText = newTitle;
    studio.currentTime = 0.2;
    changes.push(`Title → "${newTitle}"`);
  }
  const newSub = extractQuoted(text, ['subtitle', 'caption', 'dialogue', 'bol', 'line']);
  if (newSub) {
    studio.subtitleText = newSub;
    if (studio.shots.length === 1) studio.shots[0].subtitle = newSub;
    changes.push(`Subtitle → "${newSub}"`);
  }

  // Speed
  if (hasWord(low, ['slow motion', 'slow mo', 'slowmo', 'dheema', 'dheeme'])) {
    studio.speed = 0.5;
    changes.push('Speed → 0.5x Slow-Mo');
  } else if (hasWord(low, ['fast motion', 'tez', 'speed up', '2x'])) {
    studio.speed = 1.8;
    changes.push('Speed → 1.8x Fast');
  } else if (hasWord(low, ['normal speed'])) {
    studio.speed = 1.0;
    changes.push('Speed → 1.0x');
  }

  // Strip camera phrasing before matching 3D models (e.g. "camera drone shot" shouldn't spawn a drone!)
  const modelText = low.replace(/\b(?:camera\s+drone|drone\s+shot|drone\s+flyover|drone\s+view|drone\s+camera|drone\s+angle)\b/g, ' ');
  const matchedModels = MODEL_CATALOG.filter((m) => hasWord(modelText, m.tags));
  const animHit = ANIM_KEYWORDS.find((a) => hasWord(low, a.words));

  if (removing && matchedModels.length > 0) {
    matchedModels.forEach((m) => {
      const target = studio.items.find((it) => it.type === m.id);
      if (target) {
        studio.removeItem(target.id);
        changes.push(`− Removed ${target.name}`);
      }
    });
    return;
  }

  const wantsEditExisting = hasWord(low, ['make', 'banao', 'karo', 'change', 'badlo', 'turn', 'color', 'rang', 'bada', 'big', 'chota', 'small', 'move', 'shift', 'scale', 'bigger', 'smaller']);
  const wantsAdd = hasWord(low, ['add', 'lao', 'dalo', 'lagao', 'spawn', 'create', 'rakho', 'ek aur', 'another', 'put', 'bring']);

  if (matchedModels.length > 0) {
    matchedModels.forEach((m) => {
      const existing = studio.items.find((it) => it.type === m.id);
      // Edit existing model if user didn't explicitly ask for "another/add"
      if (existing && !wantsAdd && (colorObj || animHit || wantsEditExisting)) {
        const patch = {};
        if (colorObj) patch.color = colorObj.hex;
        if (animHit) patch.anim = animHit.id;
        if (hasWord(low, ['big', 'bigger', 'bada', 'huge', 'giant'])) patch.baseScale = Math.min(4, existing.baseScale * 1.45);
        if (hasWord(low, ['small', 'smaller', 'chota', 'tiny'])) patch.baseScale = Math.max(0.35, existing.baseScale * 0.72);
        if (hasWord(low, ['left', 'baaye'])) patch.pos = [existing.basePos.x - 2.4, existing.basePos.y, existing.basePos.z];
        if (hasWord(low, ['right', 'daaye'])) patch.pos = [existing.basePos.x + 2.4, existing.basePos.y, existing.basePos.z];
        if (hasWord(low, ['up', 'upar'])) patch.pos = [existing.basePos.x, existing.basePos.y + 1.8, existing.basePos.z];
        if (hasWord(low, ['down', 'neeche'])) patch.pos = [existing.basePos.x, Math.max(0, existing.basePos.y - 1.4), existing.basePos.z];
        studio.updateItem(existing.id, patch);
        changes.push(`↻ Updated ${existing.name}${colorObj ? ` (${colorObj.words[0]})` : ''}${animHit ? ` [${animHit.id}]` : ''}`);
      } else {
        // Spawn new articulated 3D model!
        const item = studio.addModel(m.id, {
          color: colorObj?.hex,
          anim: animHit?.id || m.defaultAnim,
          scale: hasWord(low, ['big', 'bada', 'giant', 'huge']) ? 1.5 : hasWord(low, ['small', 'chota']) ? 0.7 : 1.0,
          silent: true
        });
        changes.push(`+ Added ${item.name}${colorObj ? ` (${colorObj.words[0]})` : ''} [${item.anim}]`);
      }
    });
  } else if (studio.selectedId && (colorObj || animHit || hasWord(low, ['big', 'bada', 'small', 'chota', 'left', 'right', 'up', 'down']))) {
    // Apply edits to currently selected object!
    const sel = studio.getItem(studio.selectedId);
    if (sel) {
      const patch = {};
      if (colorObj) patch.color = colorObj.hex;
      if (animHit) patch.anim = animHit.id;
      if (hasWord(low, ['big', 'bigger', 'bada', 'huge'])) patch.baseScale = Math.min(4, sel.baseScale * 1.4);
      if (hasWord(low, ['small', 'smaller', 'chota', 'tiny'])) patch.baseScale = Math.max(0.35, sel.baseScale * 0.72);
      if (hasWord(low, ['left', 'baaye'])) patch.pos = [sel.basePos.x - 2.2, sel.basePos.y, sel.basePos.z];
      if (hasWord(low, ['right', 'daaye'])) patch.pos = [sel.basePos.x + 2.2, sel.basePos.y, sel.basePos.z];
      if (hasWord(low, ['up', 'upar'])) patch.pos = [sel.basePos.x, sel.basePos.y + 1.5, sel.basePos.z];
      if (hasWord(low, ['down', 'neeche'])) patch.pos = [sel.basePos.x, Math.max(0, sel.basePos.y - 1.2), sel.basePos.z];
      if (Object.keys(patch).length) {
        studio.updateItem(sel.id, patch);
        changes.push(`↻ Edited ${sel.name}${colorObj ? ` → ${colorObj.words[0]}` : ''}${animHit ? ` [${animHit.id}]` : ''}`);
      }
    }
  }
}

async function callGeminiPlanner(apiKey, userPrompt, snapshot) {
  const sys = `You are OG Animation AI Director. Output ONLY JSON:
{"reply":"short friendly Hinglish/English summary","actions":[...]}
Allowed actions:
- {"type":"env","envId":"cyber_city|forest|studio|mars|castle|ocean|space|concert"}
- {"type":"mood","moodId":"cyber_night|golden_hour|studio|sunny_day|dramatic_rim|mars_sunset|storm|sunset|deep_space|moonlight"}
- {"type":"camera","mode":"orbit|push_in|zoom_out|crane_up|low_angle|chase|handheld|drone|turntable|static"}
- {"type":"add","model":"hero|robot|astronaut|dragon|knight|car|rocket|jet|drone|bike|phone|trophy|tree|palm|portal|crystal|earth|saturn|house|campfire|sword|chest","color":"#hex","anim":"idle|walk|run|wave|jump|dance|drive|fly|launch|spin|float|sway|pulse|static","scale":1.0}
- {"type":"vfx","id":"rain|snow|fire|explosion|smoke|lightning|confetti|fireflies|speedlines","op":"add|remove"}
- {"type":"title","text":"..."}
- {"type":"subtitle","text":"..."}
- {"type":"duration","seconds":10}
Current scene: ${JSON.stringify({ env: snapshot.envId, mood: snapshot.moodId, cam: snapshot.cameraMode, objects: snapshot.items.map((i) => i.type), vfx: snapshot.vfx })}`;

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: `${sys}\n\nUser request: ${userPrompt}` }] }],
      generationConfig: { responseMimeType: 'application/json' }
    })
  });
  if (!res.ok) throw new Error('Gemini API error');
  const data = await res.json();
  const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  return JSON.parse(txt);
}

function applyStructuredActions(studio, actions) {
  const changes = [];
  actions.forEach((a) => {
    switch (a.type) {
      case 'env': studio.setEnvironment(a.envId, { silent: true }); changes.push(`Set → ${a.envId}`); break;
      case 'mood': studio.setMood(a.moodId, { silent: true }); changes.push(`Lighting → ${a.moodId}`); break;
      case 'camera': studio.setCameraMode(a.mode); changes.push(`Camera → ${a.mode}`); break;
      case 'add': {
        const it = studio.addModel(a.model, { color: a.color, anim: a.anim, scale: a.scale || 1, silent: true });
        changes.push(`+ Added ${it.name}`);
        break;
      }
      case 'vfx':
        if (a.op === 'remove') { studio.vfx.remove(a.id); changes.push(`− VFX ${a.id}`); }
        else { studio.vfx.add(a.id); changes.push(`+ VFX ${a.id}`); }
        break;
      case 'title': studio.titleText = a.text; changes.push(`Title → "${a.text}"`); break;
      case 'subtitle': studio.subtitleText = a.text; changes.push(`Subtitle → "${a.text}"`); break;
      case 'duration': studio.duration = Math.max(4, Math.min(60, Number(a.seconds) || 10)); changes.push(`Duration → ${studio.duration}s`); break;
    }
  });
  studio._notify();
  return changes;
}
