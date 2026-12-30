// OG Animation Studio — Main Application Controller
import { OGStudio, MOOD_PRESETS, CAMERA_MODES } from './engine/studio.js';
import { MODEL_CATALOG, ENV_CATALOG, ANIMATION_CLIPS } from './models/catalog.js';
import { VFX_CATALOG } from './engine/vfx.js';
import { AUDIO_MOODS } from './engine/audio.js';
import { runAIDirector } from './ai/director.js';
import { generateBlenderScript } from './export/blender.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function fmtTime(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const m = Math.floor(s / 60);
  const rem = (s % 60).toFixed(1).padStart(4, '0');
  return `${String(m).padStart(2, '0')}:${rem}`;
}

let toastTimer;
function showToast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

// Smart cross-platform download: works in Browsers AND natively inside OG Animation Android APK
async function triggerDownload(blobOrDataUrl, filename, mimeType = 'application/octet-stream') {
  try {
    let blob;
    if (typeof blobOrDataUrl === 'string' && blobOrDataUrl.startsWith('data:')) {
      const res = await fetch(blobOrDataUrl);
      blob = await res.blob();
    } else if (blobOrDataUrl instanceof Blob) {
      blob = blobOrDataUrl;
    } else {
      blob = new Blob([blobOrDataUrl], { type: mimeType });
    }

    if (window.OGAndroid && typeof window.OGAndroid.saveBase64 === 'function') {
      const reader = new FileReader();
      reader.onloadend = () => {
        const b64 = String(reader.result || '').split(',')[1] || '';
        window.OGAndroid.saveBase64(filename, blob.type || mimeType, b64);
      };
      reader.readAsDataURL(blob);
      showToast(`Saved ${filename} to Downloads`);
      return;
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1500);
    showToast(`Downloaded ${filename}`);
  } catch (err) {
    showToast(`Download error: ${err.message}`);
  }
}

function appendChat(role, text, changes = []) {
  const box = $('chat-messages');
  const div = document.createElement('div');
  div.className = `msg ${role}`;
  let html = `<div>${esc(text)}</div>`;
  if (changes.length) {
    html += `<div class="msg-chips">${changes.map((c) => `<span class="diff-chip">${esc(c)}</span>`).join('')}</div>`;
  }
  div.innerHTML = html;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

// Initialize Studio Engine
const stage = $('viewport-stage');
const studio = new OGStudio(stage, {
  onChange: (snap) => renderUI(snap),
  onTime: (t, dur, playing, info = {}) => {
    $('timecode').textContent = `${fmtTime(t)} / ${fmtTime(dur)}`;
    const scrub = $('tl-scrubber');
    if (document.activeElement !== scrub) {
      scrub.max = String(dur);
      scrub.value = String(t.toFixed(2));
    }
    const titleText = info.titleText ?? (studio ? studio.titleText : '');
    const subtitleText = info.subtitleText ?? (studio ? studio.subtitleText : '');
    const titleEl = $('live-title');
    if (titleEl) {
      titleEl.textContent = titleText || '';
      titleEl.style.opacity = titleText && t < 3.6 ? '1' : '0';
    }
    const subEl = $('live-subtitle');
    if (subEl) {
      subEl.textContent = subtitleText || '';
      subEl.style.display = subtitleText ? 'block' : 'none';
    }
    const icon = $('play-icon');
    if (icon) {
      icon.innerHTML = playing
        ? '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>'
        : '<polygon points="6 4 20 12 6 20 6 4"/>';
    }
    // Highlight active shot block
    const blocks = document.querySelectorAll('.shot-block');
    blocks.forEach((b) => {
      const s = Number(b.dataset.start);
      const e = Number(b.dataset.end);
      b.classList.toggle('active', t >= s && t < e);
    });
  },
  onStats: ({ fps, objects }) => {
    $('hud-fps').textContent = `${fps} FPS`;
    $('hud-objs').textContent = `${objects} OBJ`;
  }
});

// Build Static Catalogs Once
function populateStaticCatalogs() {
  // Model catalog grouped by category
  const mRoot = $('model-catalog-grid');
  const cats = ['Characters', 'Vehicles', 'Props'];
  mRoot.innerHTML = cats.map((cat) => {
    const items = MODEL_CATALOG.filter((m) => m.category === cat);
    return `
      <div class="section-label" style="margin-top:6px;">${esc(cat)}</div>
      <div class="preset-grid">
        ${items.map((m) => `
          <button class="preset-card" data-add-model="${esc(m.id)}">
            <strong style="display:flex;align-items:center;gap:6px;">
              <span class="swatch" style="background:${esc(m.defaultColor)}"></span>${esc(m.name)}
            </strong>
            <span>Default: ${esc(m.defaultAnim)}</span>
          </button>
        `).join('')}
      </div>
    `;
  }).join('');

  mRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add-model]');
    if (!btn) return;
    studio.pushUndo();
    const item = studio.addModel(btn.dataset.addModel);
    showToast(`Added ${item.name}`);
  });

  // Environments
  const eRoot = $('env-grid');
  eRoot.innerHTML = ENV_CATALOG.map((en) => `
    <button class="preset-card" data-env="${esc(en.id)}">
      <strong>${esc(en.name)}</strong>
      <span>${esc(en.desc.slice(0, 38))}</span>
    </button>
  `).join('');
  eRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-env]');
    if (!btn) return;
    studio.pushUndo();
    const env = ENV_CATALOG.find((x) => x.id === btn.dataset.env);
    studio.setEnvironment(env.id);
    studio.setMood(env.mood);
    showToast(`Set → ${env.name}`);
  });

  // Moods
  const mdRoot = $('mood-grid');
  mdRoot.innerHTML = MOOD_PRESETS.map((md) => `
    <button class="preset-card" data-mood="${esc(md.id)}">
      <strong>${esc(md.label)}</strong>
      <span style="display:flex;align-items:center;gap:4px;">
        <span class="swatch" style="background:${esc(md.key)};width:8px;height:8px;"></span>
        <span class="swatch" style="background:${esc(md.rim)};width:8px;height:8px;"></span>
        Lighting
      </span>
    </button>
  `).join('');
  mdRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mood]');
    if (!btn) return;
    studio.pushUndo();
    studio.setMood(btn.dataset.mood);
  });

  // Camera modes
  $('camera-mode-select').innerHTML = CAMERA_MODES.map((c) => `<option value="${esc(c.id)}">${esc(c.label)}</option>`).join('');
  $('camera-mode-select').addEventListener('change', (e) => {
    studio.pushUndo();
    studio.setCameraMode(e.target.value);
  });

  // Audio moods
  $('audio-mood-select').innerHTML = AUDIO_MOODS.map((a) => `<option value="${esc(a.id)}">${esc(a.label)}</option>`).join('');
  $('audio-mood-select').addEventListener('change', (e) => {
    studio.audio.setMood(e.target.value);
    if (e.target.value !== 'none') studio.audio.playChime();
  });

  // VFX List
  const vRoot = $('vfx-list');
  vRoot.innerHTML = VFX_CATALOG.map((v) => `
    <div class="vfx-row" data-vfx-row="${esc(v.id)}">
      <div class="vfx-info">
        <strong>${esc(v.label)}</strong>
        <small>${esc(v.desc)}</small>
      </div>
      <button class="icon-btn" data-toggle-vfx="${esc(v.id)}">Add</button>
    </div>
  `).join('');
  vRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-toggle-vfx]');
    if (!btn) return;
    const id = btn.dataset.toggleVfx;
    studio.pushUndo();
    if (studio.vfx.has(id)) {
      studio.vfx.remove(id);
      showToast(`Removed ${id} VFX`);
    } else {
      studio.vfx.add(id);
      showToast(`Added ${id} VFX`);
    }
    studio._notify();
  });
}

function renderUI(snap) {
  if (document.activeElement !== $('project-title')) $('project-title').value = snap.projectTitle;
  if (document.activeElement !== $('inp-title')) $('inp-title').value = snap.titleText;
  if (document.activeElement !== $('inp-subtitle')) $('inp-subtitle').value = snap.subtitleText;
  $('aspect-select').value = snap.aspect;
  $('dur-select').value = String(snap.duration);
  $('spd-select').value = String(snap.speed);
  $('camera-mode-select').value = snap.cameraMode;
  $('audio-mood-select').value = snap.audioMood;
  $('chk-bloom').checked = snap.bloomEnabled;
  $('chk-shadows').checked = snap.shadowsEnabled;
  $('rng-fog').value = String(snap.fogMultiplier);
  $('chk-voice').checked = snap.voiceEnabled;
  $('btn-undo').disabled = !snap.canUndo;
  $('btn-redo').disabled = !snap.canRedo;

  // Env & Mood active highlight
  document.querySelectorAll('[data-env]').forEach((el) => el.classList.toggle('active', el.dataset.env === snap.envId));
  document.querySelectorAll('[data-mood]').forEach((el) => el.classList.toggle('active', el.dataset.mood === snap.moodId));
  document.querySelectorAll('[data-vfx-row]').forEach((el) => {
    const on = snap.vfx.includes(el.dataset.vfxRow);
    el.classList.toggle('active', on);
    const btn = el.querySelector('button');
    if (btn) btn.textContent = on ? 'On' : 'Add';
  });

  // Outliner
  const ol = $('outliner-list');
  if (!snap.items.length) {
    ol.innerHTML = '<div style="font-size:11px;color:var(--text-muted);padding:6px;">Scene empty. Add a model or ask AI Director!</div>';
  } else {
    ol.innerHTML = snap.items.map((it) => `
      <div class="outliner-item ${it.id === snap.selectedId ? 'selected' : ''}" data-sel="${esc(it.id)}">
        <div class="outliner-meta">
          <span class="swatch" style="background:${esc(it.color)}"></span>
          <span class="outliner-name">${esc(it.name)}</span>
          <span class="outliner-tag">${esc(it.anim)}</span>
        </div>
        <div class="outliner-acts">
          <button class="mini-btn" title="Duplicate" data-dup="${esc(it.id)}">＋</button>
          <button class="mini-btn danger" title="Delete" data-del="${esc(it.id)}">✕</button>
        </div>
      </div>
    `).join('');
  }

  // Inspector
  const ins = $('inspector-panel');
  const sel = snap.items.find((x) => x.id === snap.selectedId);
  if (!sel) {
    ins.innerHTML = '<div style="font-size:11px;color:var(--text-muted);">Select an object in the 3D viewport or Outliner to edit its material, animation, and transform.</div>';
  } else {
    ins.innerHTML = `
      <div class="field-row">
        <label>Name</label>
        <input id="ins-name" type="text" value="${esc(sel.name)}" />
      </div>
      <div class="field-row">
        <label>Color</label>
        <input id="ins-color" type="color" value="${esc(sel.color)}" style="width:44px;height:26px;border:none;background:transparent;cursor:pointer;" />
        <label style="margin-left:auto;">Scale</label>
        <input id="ins-scale" type="range" min="0.25" max="3.5" step="0.05" value="${sel.baseScale}" />
      </div>
      <div class="field-row">
        <label>Action</label>
        <select id="ins-anim">
          ${ANIMATION_CLIPS.map((c) => `<option value="${esc(c.id)}" ${c.id === sel.anim ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
        </select>
      </div>
      <div class="field-row">
        <label>Speed</label>
        <input id="ins-speed" type="range" min="0.2" max="3" step="0.1" value="${sel.animSpeed}" />
      </div>
      <div class="xyz-grid">
        <div class="xyz-cell"><span>POS X</span><input id="ins-px" type="number" step="0.2" value="${sel.basePos[0].toFixed(1)}" /></div>
        <div class="xyz-cell"><span>POS Y</span><input id="ins-py" type="number" step="0.2" value="${sel.basePos[1].toFixed(1)}" /></div>
        <div class="xyz-cell"><span>POS Z</span><input id="ins-pz" type="number" step="0.2" value="${sel.basePos[2].toFixed(1)}" /></div>
      </div>
    `;
    $('ins-name').onchange = (e) => studio.updateItem(sel.id, { name: e.target.value });
    $('ins-color').oninput = (e) => studio.updateItem(sel.id, { color: e.target.value });
    $('ins-scale').oninput = (e) => studio.updateItem(sel.id, { baseScale: Number(e.target.value) });
    $('ins-anim').onchange = (e) => studio.updateItem(sel.id, { anim: e.target.value });
    $('ins-speed').oninput = (e) => studio.updateItem(sel.id, { animSpeed: Number(e.target.value) });
    const updateXYZ = () => studio.updateItem(sel.id, {
      pos: [Number($('ins-px').value), Number($('ins-py').value), Number($('ins-pz').value)]
    });
    $('ins-px').onchange = updateXYZ;
    $('ins-py').onchange = updateXYZ;
    $('ins-pz').onchange = updateXYZ;
  }

  // Timeline shots
  const strip = $('shot-strip');
  const total = Math.max(1, snap.duration);
  strip.innerHTML = (snap.shots || []).map((s) => {
    const pct = Math.max(12, ((s.end - s.start) / total) * 100);
    return `<div class="shot-block" style="flex:${pct} 0 auto;" data-start="${s.start}" data-end="${s.end}">${esc(s.label)}<span>${esc(s.cameraMode)}</span></div>`;
  }).join('');
}

// Event Wiring
populateStaticCatalogs();
renderUI(studio.getSnapshot());

// Welcome message in AI Director Chat
appendChat(
  'ai',
  'Namaste! Main hoon OG Animation AI Director. Niche koi bhi script, Hinglish ya English command likho — main seedha isi 3D video me add & edit kar dunga. Example: "Red sports car ko blue karo, baarish aur bijli add karo, camera drone flyover karo".',
  ['Cyberpunk Set Active', '22+ 3D Models Ready', 'Blender & Video Export']
);

// Desktop Left panel tabs
document.querySelectorAll('[data-ltab]').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('[data-ltab]').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    ['scene', 'models', 'sets'].forEach((k) => {
      $(`ltab-${k}`).style.display = tab.dataset.ltab === k ? 'flex' : 'none';
    });
  });
});

// Mobile tabs
document.querySelectorAll('[data-mtab]').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('[data-mtab]').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    const target = tab.dataset.mtab;
    const lp = $('left-panel');
    const rp = $('right-panel');
    if (target === 'chat') {
      lp.classList.remove('mob-open');
      rp.classList.add('mob-open');
    } else {
      rp.classList.remove('mob-open');
      lp.classList.add('mob-open');
      ['scene', 'models', 'sets'].forEach((k) => {
        $(`ltab-${k}`).style.display = target === k ? 'flex' : 'none';
      });
      document.querySelectorAll('[data-ltab]').forEach((t) => t.classList.toggle('active', t.dataset.ltab === target));
    }
  });
});

// Outliner click actions
$('outliner-list').addEventListener('click', (e) => {
  const dup = e.target.closest('[data-dup]');
  if (dup) { e.stopPropagation(); studio.duplicateItem(dup.dataset.dup); return; }
  const del = e.target.closest('[data-del]');
  if (del) { e.stopPropagation(); studio.pushUndo(); studio.removeItem(del.dataset.del); return; }
  const row = e.target.closest('[data-sel]');
  if (row) studio.selectObject(row.dataset.sel);
});

// Viewport gizmo tools
document.querySelectorAll('[data-gizmo]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-gizmo]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    studio.setTransformMode(btn.dataset.gizmo);
  });
});
$('btn-reset-cam').addEventListener('click', () => studio.resetCamera());

// Header & Controls
$('project-title').addEventListener('input', (e) => { studio.projectTitle = e.target.value; });
$('inp-title').addEventListener('input', (e) => { studio.titleText = e.target.value; });
$('inp-subtitle').addEventListener('input', (e) => { studio.subtitleText = e.target.value; });
$('aspect-select').addEventListener('change', (e) => { studio.aspect = e.target.value; showToast(`Aspect set to ${e.target.value}`); });
$('preset-select').addEventListener('change', (e) => {
  if (!e.target.value) return;
  studio.loadPresetScene(e.target.value);
  appendChat('ai', `Template "${e.target.options[e.target.selectedIndex].text}" load ho gaya! Ab chat me bolo kya edit ya add karna hai.`, [`Template Loaded`]);
  e.target.value = '';
});
$('btn-undo').addEventListener('click', () => { if (studio.undo()) showToast('Undid last change'); });
$('btn-redo').addEventListener('click', () => { if (studio.redo()) showToast('Redid change'); });
$('chk-bloom').addEventListener('change', (e) => studio.setBloom(e.target.checked));
$('chk-shadows').addEventListener('change', (e) => studio.setShadows(e.target.checked));
$('rng-fog').addEventListener('input', (e) => studio.setFogMultiplier(Number(e.target.value)));
$('chk-voice').addEventListener('change', (e) => { studio.voiceEnabled = e.target.checked; showToast(e.target.checked ? 'Voiceover On' : 'Voiceover Off'); });

// Timeline controls
$('btn-play').addEventListener('click', () => { studio.playing = !studio.playing; studio._notify(); });
$('btn-restart').addEventListener('click', () => { studio.currentTime = 0; studio.activeShotIndex = -1; studio.playing = true; });
$('tl-scrubber').addEventListener('input', (e) => { studio.currentTime = Number(e.target.value); });
$('dur-select').addEventListener('change', (e) => {
  studio.duration = Number(e.target.value);
  if (studio.shots.length === 1) studio.shots[0].end = studio.duration;
  studio._notify();
});
$('spd-select').addEventListener('change', (e) => { studio.speed = Number(e.target.value); });
$('shot-strip').addEventListener('click', (e) => {
  const b = e.target.closest('.shot-block');
  if (b) studio.currentTime = Number(b.dataset.start);
});

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
    e.preventDefault();
    if (studio.undo()) showToast('Undid last change');
  }
});

// External 3D model import (.glb / .gltf / .obj)
$('model-file-input').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    showToast(`Loading ${file.name}…`);
    const item = await studio.importModelFile(file);
    appendChat('ai', `External 3D model "${item.name}" scene me import ho gaya!`, ['+ Imported GLB/OBJ']);
    showToast(`Imported ${item.name}`);
  } catch (err) {
    showToast(`Import failed: ${err.message}`);
  }
  e.target.value = '';
});

// AI Director Chat Send
async function submitChat() {
  const input = $('chat-input');
  const txt = input.value.trim();
  if (!txt) return;
  input.value = '';
  appendChat('user', txt);
  const geminiKey = localStorage.getItem('og_gemini_key') || '';
  const res = await runAIDirector(studio, txt, { geminiKey });
  appendChat('ai', res.reply, res.changes);
  studio.audio.playChime();
}
$('btn-send').addEventListener('click', submitChat);
$('chat-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitChat(); }
});
document.querySelectorAll('[data-prompt]').forEach((chip) => {
  chip.addEventListener('click', () => {
    $('chat-input').value = chip.dataset.prompt;
    submitChat();
  });
});

// Voice Input (Web Speech API)
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SR) {
  const rec = new SR();
  rec.lang = 'hi-IN';
  rec.interimResults = false;
  let active = false;
  rec.onresult = (e) => {
    const t = e.results?.[0]?.[0]?.transcript || '';
    if (t) { $('chat-input').value = t; submitChat(); }
  };
  rec.onend = () => { active = false; $('btn-mic').classList.remove('listening'); };
  $('btn-mic').addEventListener('click', () => {
    if (active) { rec.stop(); return; }
    active = true;
    $('btn-mic').classList.add('listening');
    try { rec.start(); } catch {}
  });
} else {
  $('btn-mic').style.display = 'none';
}

// Export Modal & Actions
const openExport = () => $('export-modal').classList.add('open');
const closeExport = () => $('export-modal').classList.remove('open');
$('btn-export-open').addEventListener('click', openExport);
$('btn-export-close').addEventListener('click', closeExport);
$('export-modal').addEventListener('click', (e) => { if (e.target === $('export-modal')) closeExport(); });

async function runVideoExport() {
  if (studio.recording) return;
  const wrap = $('export-progress-wrap');
  const fill = $('export-progress-fill');
  const pctEl = $('export-pct');
  const banner = $('rec-banner');
  const recTxt = $('rec-text');
  wrap.style.display = 'flex';
  banner.classList.add('show');
  $('btn-record-video').disabled = true;

  try {
    const { blob, ext } = await studio.recordVideo({
      onProgress: (pct) => {
        fill.style.width = `${pct}%`;
        pctEl.textContent = `${pct}%`;
        recTxt.textContent = `Recording ${pct}%`;
      }
    });
    const safeName = (studio.projectTitle || 'og_animation').toLowerCase().replace(/[^a-z0-9]+/g, '_');
    await triggerDownload(blob, `${safeName}.${ext}`, blob.type);
    appendChat('ai', `Video successfully render ho gayi: ${safeName}.${ext}`, ['🎬 Video Exported']);
  } catch (err) {
    showToast(`Export error: ${err.message}`);
  } finally {
    wrap.style.display = 'none';
    banner.classList.remove('show');
    fill.style.width = '0%';
    $('btn-record-video').disabled = false;
  }
}

$('btn-record-video').addEventListener('click', runVideoExport);
$('exp-video').addEventListener('click', runVideoExport);

$('exp-png').addEventListener('click', () => {
  const safeName = (studio.projectTitle || 'og_frame').toLowerCase().replace(/[^a-z0-9]+/g, '_');
  triggerDownload(studio.capturePNG(), `${safeName}.png`, 'image/png');
});

$('exp-blender').addEventListener('click', () => {
  const py = generateBlenderScript(studio.serializeState());
  const safeName = (studio.projectTitle || 'og_scene').toLowerCase().replace(/[^a-z0-9]+/g, '_');
  triggerDownload(new Blob([py], { type: 'text/x-python' }), `${safeName}_blender.py`, 'text/x-python');
});

$('exp-glb').addEventListener('click', async () => {
  try {
    showToast('Packing 3D .GLB scene…');
    const blob = await studio.exportGLB();
    const safeName = (studio.projectTitle || 'og_scene').toLowerCase().replace(/[^a-z0-9]+/g, '_');
    await triggerDownload(blob, `${safeName}.glb`, 'model/gltf-binary');
  } catch (err) {
    showToast(`GLB export error: ${err.message}`);
  }
});

$('exp-obj').addEventListener('click', () => {
  const blob = studio.exportOBJ();
  const safeName = (studio.projectTitle || 'og_scene').toLowerCase().replace(/[^a-z0-9]+/g, '_');
  triggerDownload(blob, `${safeName}.obj`, 'text/plain');
});

$('exp-proj').addEventListener('click', () => {
  const json = JSON.stringify(studio.serializeState(), null, 2);
  const safeName = (studio.projectTitle || 'og_project').toLowerCase().replace(/[^a-z0-9]+/g, '_');
  triggerDownload(new Blob([json], { type: 'application/json' }), `${safeName}.oganim.json`, 'application/json');
});

$('proj-load-input').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const txt = await file.text();
    const data = JSON.parse(txt);
    studio.pushUndo();
    studio.restoreState(data);
    closeExport();
    showToast(`Loaded ${data.projectTitle || file.name}`);
  } catch (err) {
    showToast(`Load error: ${err.message}`);
  }
  e.target.value = '';
});

// Settings modal
$('btn-settings').addEventListener('click', () => {
  $('inp-gemini-key').value = localStorage.getItem('og_gemini_key') || '';
  $('settings-modal').classList.add('open');
});
$('btn-settings-close').addEventListener('click', () => $('settings-modal').classList.remove('open'));
$('btn-save-key').addEventListener('click', () => {
  localStorage.setItem('og_gemini_key', $('inp-gemini-key').value.trim());
  $('settings-modal').classList.remove('open');
  showToast('Settings saved locally');
});

// Register PWA Service Worker (when served over HTTP/HTTPS)
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
