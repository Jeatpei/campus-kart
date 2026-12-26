// 8-bit 復古街機賽車 Web Audio 音效與動態引擎聲合成器（零外部音檔、離線秒響！）

class KartAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmEnabled = true;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.engineOsc = null;
    this.engineGain = null;
  }

  ensure() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(flag) {
    this.muted = flag;
    if (flag) {
      this.stopBgm();
      this.stopEngine();
    }
  }

  setBgmEnabled(flag) {
    this.bgmEnabled = flag;
    if (!flag) this.stopBgm();
  }

  _tone(freq, dur, type = 'square', vol = 0.08, delay = 0, slideTo = null) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  // 連續賽車引擎嗡嗡聲（隨車速即時變高變低！）
  updateEngine(speedRatio, drifting = false) {
    if (this.muted) {
      this.stopEngine();
      return;
    }
    const ctx = this.ensure();
    if (!ctx) return;
    if (!this.engineOsc) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 65;
      g.gain.value = 0.018;
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      this.engineOsc = osc;
      this.engineGain = g;
    }
    const clamped = Math.max(0, Math.min(1.5, speedRatio));
    const targetFreq = 62 + clamped * 115 + (drifting ? 22 : 0);
    const targetVol = 0.012 + Math.min(1, clamped) * 0.018;
    this.engineOsc.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.05);
    this.engineGain.gain.setTargetAtTime(targetVol, ctx.currentTime, 0.06);
  }

  stopEngine() {
    if (this.engineOsc) {
      try { this.engineOsc.stop(); } catch {}
      try { this.engineOsc.disconnect(); } catch {}
      this.engineOsc = null;
      this.engineGain = null;
    }
  }

  play(name) {
    if (this.muted) return;
    switch (name) {
      case 'count':
        this._tone(440, 0.14, 'square', 0.09);
        break;
      case 'go':
        this._tone(880, 0.28, 'square', 0.11, 0, 1046);
        break;
      case 'boost':
        this._tone(240, 0.28, 'sawtooth', 0.08, 0, 860);
        this._tone(520, 0.22, 'triangle', 0.07, 0.04, 1200);
        break;
      case 'drift_spark':
        this._tone(620, 0.08, 'triangle', 0.06, 0, 920);
        break;
      case 'jump':
        this._tone(260, 0.22, 'square', 0.08, 0, 740);
        break;
      case 'item_box':
        this._tone(660, 0.07, 'square', 0.08, 0);
        this._tone(880, 0.07, 'square', 0.08, 0.06);
        this._tone(1174, 0.11, 'triangle', 0.09, 0.12);
        break;
      case 'shell':
        this._tone(540, 0.14, 'sawtooth', 0.09, 0, 190);
        break;
      case 'banana':
        this._tone(420, 0.1, 'triangle', 0.08, 0, 260);
        break;
      case 'spinout':
        this._tone(640, 0.12, 'sawtooth', 0.09, 0, 160);
        this._tone(480, 0.14, 'square', 0.08, 0.1, 130);
        break;
      case 'horn':
        this._tone(784, 0.14, 'square', 0.1, 0, 1046);
        this._tone(1174, 0.18, 'square', 0.09, 0.07);
        break;
      case 'thunder':
        this._tone(180, 0.32, 'sawtooth', 0.12, 0, 48);
        this._tone(960, 0.14, 'square', 0.08, 0.02, 220);
        break;
      case 'lap':
        [523, 659, 784, 1046].forEach((f, i) => this._tone(f, 0.11, 'square', 0.08, i * 0.07));
        break;
      case 'win':
        [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => this._tone(f, 0.14, 'square', 0.09, i * 0.09));
        break;
      case 'finish':
        [440, 523, 659, 587].forEach((f, i) => this._tone(f, 0.13, 'triangle', 0.08, i * 0.09));
        break;
      case 'gacha':
        [392, 494, 587, 784, 988, 1174].forEach((f, i) => this._tone(f, 0.09, 'square', 0.07, i * 0.055));
        break;
      case 'upgrade':
        this._tone(523, 0.08, 'square', 0.08, 0);
        this._tone(784, 0.14, 'square', 0.09, 0.07);
        break;
      default:
        break;
    }
  }

  // 超熱血瑪利歐賽車風 8-bit 循環配樂！
  startBgm(fast = false) {
    this.stopBgm();
    if (this.muted || !this.bgmEnabled) return;
    const melody = [
      523, 659, 784, 659, 880, 784, 659, 523,
      587, 698, 880, 698, 784, 659, 587, 494,
      523, 659, 784, 1046, 988, 880, 784, 659,
      698, 880, 784, 659, 587, 659, 523, 0
    ];
    const bass = [131, 131, 165, 165, 175, 175, 196, 196];
    this.bgmStep = 0;
    const interval = fast ? 128 : 152;
    this.bgmTimer = setInterval(() => {
      if (this.muted || !this.bgmEnabled) return;
      const n = melody[this.bgmStep % melody.length];
      const b = bass[Math.floor(this.bgmStep / 2) % bass.length];
      if (n > 0) this._tone(n, 0.095, 'square', 0.032);
      if (this.bgmStep % 2 === 0) this._tone(b, 0.11, 'triangle', 0.038);
      this.bgmStep += 1;
    }, interval);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const kartAudio = new KartAudioEngine();
