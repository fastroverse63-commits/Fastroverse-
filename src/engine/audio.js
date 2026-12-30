// Procedural Web Audio cinematic soundtrack & SFX synthesizer
// Attaches straight into MediaRecorder via MediaStreamAudioDestinationNode so exported videos include audio.

export const AUDIO_MOODS = [
  { id: 'epic', label: 'Epic Cinema' },
  { id: 'cyber', label: 'Cyber Synth' },
  { id: 'ambient', label: 'Calm Ambient' },
  { id: 'action', label: 'Action Pulse' },
  { id: 'none', label: 'Mute' }
];

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.dest = null;
    this.mood = 'cyber';
    this.running = false;
    this.nodes = [];
    this.pulseTimer = null;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.22;
      this.dest = this.ctx.createMediaStreamDestination();
      this.master.connect(this.ctx.destination);
      this.master.connect(this.dest);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  getStreamTrack() {
    if (!this._ensureContext() || !this.dest) return null;
    return this.dest.stream.getAudioTracks()[0] || null;
  }

  setMood(mood) {
    this.mood = mood;
    if (this.running) {
      this.stop();
      if (mood !== 'none') this.start();
    }
  }

  start({ vfxList = [] } = {}) {
    if (this.mood === 'none') return;
    if (!this._ensureContext()) return;
    this.stop();
    this.running = true;

    const now = this.ctx.currentTime;
    const baseFreqs = {
      epic: [55, 82.41, 110, 164.81],
      cyber: [65.41, 98.0, 130.81, 196.0],
      ambient: [110, 164.81, 220, 261.63],
      action: [49.0, 73.42, 98.0, 146.83]
    }[this.mood] || [65.41, 130.81];

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(this.mood === 'cyber' ? 520 : this.mood === 'action' ? 680 : 420, now);
    filter.Q.value = 2.4;
    filter.connect(this.master);
    this.nodes.push(filter);

    baseFreqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = this.mood === 'ambient' ? 'sine' : idx % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime((idx - 1.5) * 7, now);
      g.gain.setValueAtTime(0.08 / baseFreqs.length, now);
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      this.nodes.push(osc, g);
    });

    // Subtle rain noise bed if rain VFX active
    if (vfxList.includes('rain') || vfxList.includes('smoke')) {
      const bufSize = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 1800;
      hp.Q.value = 0.6;
      const g = this.ctx.createGain();
      g.gain.value = 0.04;
      src.connect(hp);
      hp.connect(g);
      g.connect(this.master);
      src.start(now);
      this.nodes.push(src, hp, g);
    }

    // Rhythmic cinematic pulse
    const tempoMs = this.mood === 'action' ? 375 : this.mood === 'cyber' ? 500 : 850;
    let step = 0;
    this.pulseTimer = setInterval(() => {
      if (!this.running || !this.ctx) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const notes = this.mood === 'cyber' ? [130.8, 196, 155.6, 233.1] : [110, 130.8, 146.8, 164.8];
      const freq = step % 4 === 0 ? notes[0] * 0.5 : notes[step % notes.length];
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(step % 4 === 0 ? 0.14 : 0.045, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + (tempoMs / 1000) * 0.85);
      osc.connect(g);
      g.connect(filter);
      osc.start(t);
      osc.stop(t + tempoMs / 1000);

      if (vfxList.includes('explosion') && step % 8 === 0) {
        this.playBoom();
      }
      step++;
    }, tempoMs);
  }

  playBoom() {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + 0.55);
    g.gain.setValueAtTime(0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.62);
  }

  playChime() {
    if (!this._ensureContext() || !this.master) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, t);
    osc.frequency.exponentialRampToValueAtTime(783.99, t + 0.16);
    g.gain.setValueAtTime(0.06, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.28);
  }

  stop() {
    this.running = false;
    if (this.pulseTimer) {
      clearInterval(this.pulseTimer);
      this.pulseTimer = null;
    }
    this.nodes.forEach((n) => {
      try { if (typeof n.stop === 'function') n.stop(); } catch {}
      try { n.disconnect(); } catch {}
    });
    this.nodes = [];
  }
}

export function speakNarration(text, enabled = true) {
  if (!enabled || !text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.0;
    u.pitch = 0.96;
    u.lang = /[\u0900-\u097F]/.test(text) ? 'hi-IN' : 'en-IN';
    window.speechSynthesis.speak(u);
  } catch {}
}
