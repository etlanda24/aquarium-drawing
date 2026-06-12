// Procedural underwater audio — pure Web Audio, no sample files.
// Layers:
//   ambience — looped brown noise through a slowly-swelling lowpass (water wash)
//              plus a faint deep drone
//   bubble() — short rising sine blip
//   bloop()  — friendly plop + bubble burst + chime sparkle (creature arrival)
// Browsers require a user gesture before audio can start; call enable() from
// a click/tap handler.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = false;
  }

  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.6;
    this.master.connect(this.ctx.destination);
    this.startAmbience();
  }

  async enable() {
    this.init();
    try { await this.ctx.resume(); } catch (_) { /* needs gesture */ }
    this.enabled = this.ctx.state === 'running';
    return this.enabled;
  }

  async disable() {
    this.enabled = false;
    if (this.ctx) try { await this.ctx.suspend(); } catch (_) {}
  }

  ready() {
    return this.ctx && this.enabled && this.ctx.state === 'running';
  }

  startAmbience() {
    const ctx = this.ctx;

    // brown noise loop
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      d[i] = last * 3.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 380;
    lp.Q.value = 0.7;

    const g = ctx.createGain();
    g.gain.value = 0.2;

    // slow swells: one LFO breathes the filter, another the volume
    const lfoF = ctx.createOscillator();
    lfoF.frequency.value = 0.06;
    const lfoFG = ctx.createGain();
    lfoFG.gain.value = 130;
    lfoF.connect(lfoFG).connect(lp.frequency);

    const lfoV = ctx.createOscillator();
    lfoV.frequency.value = 0.043;
    const lfoVG = ctx.createGain();
    lfoVG.gain.value = 0.06;
    lfoV.connect(lfoVG).connect(g.gain);

    src.connect(lp).connect(g).connect(this.master);
    src.start();
    lfoF.start();
    lfoV.start();

    // faint deep drone for body
    const drone = ctx.createOscillator();
    drone.type = 'sine';
    drone.frequency.value = 58;
    const dg = ctx.createGain();
    dg.gain.value = 0.022;
    drone.connect(dg).connect(this.master);
    drone.start();
  }

  // small rising blip; size > 1 = bigger, deeper bubble
  bubble(size = 1) {
    if (!this.ready()) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sine';
    const f0 = (380 + Math.random() * 420) / size;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f0 * (1.7 + Math.random() * 0.7), t + 0.1 + Math.random() * 0.1);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.04, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18 + Math.random() * 0.12);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.35);
  }

  // creature arrival: plop + bubble burst + sparkle
  bloop() {
    if (!this.ready()) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(95, t);
    o.frequency.exponentialRampToValueAtTime(260, t + 0.07);
    o.frequency.exponentialRampToValueAtTime(120, t + 0.28);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.6);

    for (let i = 0; i < 6; i++) {
      setTimeout(() => this.bubble(), 60 + i * 90 + Math.random() * 60);
    }
    this.sparkle(t + 0.15);
  }

  // quick pentatonic-ish arpeggio
  sparkle(t0) {
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    for (let i = 0; i < notes.length; i++) {
      const ctx = this.ctx;
      const t = t0 + i * 0.09;
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = notes[i];
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.04, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.connect(g).connect(this.master);
      o.start(t);
      o.stop(t + 0.8);
    }
  }
}

const sound = new SoundEngine();
