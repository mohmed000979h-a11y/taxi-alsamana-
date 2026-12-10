import { egyptianRadio } from './radio';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

interface EngineSoundRefs {
  o1: OscillatorNode;
  o2: OscillatorNode;
  lp: BiquadFilterNode;
  eg: GainNode;
  lfo: OscillatorNode;
  lg: GainNode;
}

interface HornSoundRefs {
  o1: OscillatorNode;
  o2: OscillatorNode;
  o3: OscillatorNode;
  g: GainNode;
}

export class GameAudio {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  sfxBus: GainNode | null = null;
  limiter: DynamicsCompressorNode | null = null;
  analyser: AnalyserNode | null = null;
  eng: EngineSoundRefs | null = null;
  horn: HornSoundRefs | null = null;
  muted = false;
  vol = 0.6;

  private marketTimer = 0;

  constructor() {
    try {
      const savedVol = localStorage.getItem('samaana_sfx_vol');
      if (savedVol !== null) {
        const v = parseFloat(savedVol);
        if (Number.isFinite(v)) this.vol = clamp(v, 0, 1);
      }
    } catch {
      // ignore
    }
  }

  start() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;

    try {
      const ctx = new AC();
      this.ctx = ctx;

      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -12;
      limiter.knee.value = 12;
      limiter.ratio.value = 8;
      limiter.connect(ctx.destination);
      this.limiter = limiter;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      limiter.connect(analyser);
      this.analyser = analyser;

      // Master SFX bus (controlled by mute & master SFX slider)
      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : this.vol;
      master.connect(limiter);
      this.master = master;
      this.sfxBus = master;

      // Attach Egyptian classic radio directly to limiter so user controls song volume independently!
      egyptianRadio.attach(ctx, limiter);

      // Engine synth
      const o1 = ctx.createOscillator();
      o1.type = 'triangle';
      const harmonics = new Float32Array(16);
      const imag = new Float32Array(16);
      [1, 0.45, 0.28, 0.15, 0.1, 0.07, 0.04].forEach((a, i) => {
        imag[i + 1] = a;
      });
      o1.setPeriodicWave(ctx.createPeriodicWave(harmonics, imag));

      const o2 = ctx.createOscillator();
      o2.type = 'sine';

      const g1 = ctx.createGain();
      const g2 = ctx.createGain();
      g1.gain.value = 0.42;
      g2.gain.value = 0.28;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 600;
      lp.Q.value = 0.55;

      const eg = ctx.createGain();
      eg.gain.value = 0;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 12;

      const lg = ctx.createGain();
      lg.gain.value = 0.01;

      o1.connect(g1);
      g1.connect(lp);
      o2.connect(g2);
      g2.connect(lp);
      lp.connect(eg);
      eg.connect(master);
      lfo.connect(lg);
      lg.connect(eg.gain);

      o1.start();
      o2.start();
      lfo.start();
      this.eng = { o1, o2, lp, eg, lfo, lg };

      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    } catch (e) {
      console.warn('Audio init failed', e);
    }
  }

  setSfxVolume(v: number) {
    this.vol = clamp(v, 0, 1);
    try {
      localStorage.setItem('samaana_sfx_vol', String(this.vol));
    } catch {
      // ignore
    }
    if (this.master) {
      this.master.gain.value = this.muted ? 0 : this.vol;
    }
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.master) {
      this.master.gain.value = this.muted ? 0 : this.vol;
    }
    if (this.rainActive) {
      this.setRain(true);
    }
    if (this.muted && this.seaGain && this.ctx) {
      this.seaGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
    }
    return this.muted;
  }

  bump(vol: number) {
    const ctx = this.ctx;
    if (!ctx || this.muted || !this.master) return;
    const len = Math.floor(ctx.sampleRate * 0.28);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
    }
    const s = ctx.createBufferSource();
    s.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 700;
    const g = ctx.createGain();
    g.gain.value = 0.9 * vol;
    s.connect(f);
    f.connect(g);
    g.connect(this.master);
    s.start();
  }

  beep(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.25, delay = 0) {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  chimePickup() {
    this.beep(660, 0.18, 'triangle', 0.25, 0);
    this.beep(880, 0.28, 'triangle', 0.25, 0.12);
  }

  chimeCash() {
    [988, 1318, 1568, 1976].forEach((f, i) => this.beep(f, 0.22, 'square', 0.12, i * 0.08));
    this.beep(2637, 0.5, 'sine', 0.18, 0.34);
  }

  greetSound() {
    this.beep(587, 0.14, 'triangle', 0.22, 0);
    this.beep(784, 0.18, 'triangle', 0.25, 0.12);
    this.beep(880, 0.3, 'sine', 0.28, 0.26);
  }

  hornOn(freqs: [number, number]) {
    const ctx = this.ctx;
    if (!ctx || this.horn || !this.master) return;
    const t = ctx.currentTime;

    // Realistic dual-tone automotive Fiamm/Bosch diaphragm horn ("طواطة")
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const o3 = ctx.createOscillator();
    o1.type = 'sawtooth';
    o2.type = 'sawtooth';
    o3.type = 'triangle'; // warm fundamental reinforcement

    // Authentic air/diaphragm spin-up scoop on initial press
    o1.frequency.setValueAtTime(freqs[0] * 0.93, t);
    o1.frequency.exponentialRampToValueAtTime(freqs[0], t + 0.028);

    o2.frequency.setValueAtTime(freqs[1] * 0.93, t);
    o2.frequency.exponentialRampToValueAtTime(freqs[1], t + 0.028);

    o3.frequency.setValueAtTime(freqs[0] * 0.996, t);
    o3.frequency.exponentialRampToValueAtTime(freqs[0] * 1.003, t + 0.03);

    // Dual-stage automotive horn bell resonance filter
    const peak = ctx.createBiquadFilter();
    peak.type = 'peaking';
    peak.frequency.value = (freqs[0] + freqs[1]) * 1.15;
    peak.Q.value = 1.9;
    peak.gain.value = 5.5;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = Math.min(2600, freqs[1] * 3.8);
    lp.Q.value = 0.85;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 190;

    const g1 = ctx.createGain();
    g1.gain.value = 0.34;
    const g2 = ctx.createGain();
    g2.gain.value = 0.32;
    const g3 = ctx.createGain();
    g3.gain.value = 0.24;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    // Crisp Egyptian street double-tap ("تييت.. تييت" then sustained hold!)
    g.gain.linearRampToValueAtTime(0.32, t + 0.015);
    g.gain.setValueAtTime(0.32, t + 0.14);
    g.gain.linearRampToValueAtTime(0.015, t + 0.165);
    g.gain.setValueAtTime(0.015, t + 0.205);
    g.gain.linearRampToValueAtTime(0.34, t + 0.225);

    o1.connect(g1);
    o2.connect(g2);
    o3.connect(g3);
    g1.connect(hp);
    g2.connect(hp);
    g3.connect(hp);
    hp.connect(peak);
    peak.connect(lp);
    lp.connect(g);
    g.connect(this.master);

    o1.start(t);
    o2.start(t);
    o3.start(t);
    this.horn = { o1, o2, o3, g };
  }

  hornOff() {
    const ctx = this.ctx;
    const h = this.horn;
    if (!ctx || !h) return;
    this.horn = null;
    const t = ctx.currentTime;
    try {
      h.g.gain.cancelScheduledValues(t);
      h.g.gain.setValueAtTime(Math.max(h.g.gain.value, 0.0001), t);
      h.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
    } catch {
      // ignore
    }
    try {
      h.o1.stop(t + 0.1);
      h.o2.stop(t + 0.1);
      h.o3.stop(t + 0.1);
    } catch {
      // ignore
    }
  }

  // Subtle procedural market bustle chime/murmur when driving near markets (zero 404 external mp3s)
  updateMarketAmbiance(nearMarketDist: number, isPlaying: boolean) {
    const ctx = this.ctx;
    if (!ctx || !this.master || this.muted || !isPlaying || nearMarketDist > 68) return;
    const now = performance.now();
    if (now < this.marketTimer) return;
    this.marketTimer = now + 2600 + Math.random() * 2400;

    const prox = clamp(1 - nearMarketDist / 68, 0, 1);
    const t = ctx.currentTime;
    // Soft metallic scale/tea-glass clink or gentle crowd buzz
    const len = Math.floor(ctx.sampleRate * 0.45);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((Math.PI * i) / len);
      data[i] = (Math.random() * 2 - 1) * env * 0.25;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 650 + Math.random() * 350;
    bp.Q.value = 2.0;
    const g = ctx.createGain();
    g.gain.value = 0.09 * prox;
    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(t);
  }

  private driftGain: GainNode | null = null;
  private driftFilter: BiquadFilterNode | null = null;
  private driftNoise: AudioBufferSourceNode | null = null;
  private driftSquealGain: GainNode | null = null;
  private driftSquealFilter: BiquadFilterNode | null = null;
  private driftSquealOsc: OscillatorNode | null = null;

  setDrift(intensity: number) {
    const ctx = this.ctx;
    if (!ctx || this.muted || !this.master) return;
    const t = ctx.currentTime;
    const clamped = clamp(intensity, 0, 1);

    if (clamped > 0.05) {
      if (!this.driftGain) {
        const len = ctx.sampleRate * 2;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1150;
        bp.Q.value = 4.2;

        const g = ctx.createGain();
        g.gain.value = 0.0001;

        src.connect(bp);
        bp.connect(g);
        g.connect(this.master);
        src.start(t);

        // Resonant rubber squeal harmonic layer
        const squealOsc = ctx.createOscillator();
        squealOsc.type = 'sawtooth';
        squealOsc.frequency.value = 760;

        const squealBp = ctx.createBiquadFilter();
        squealBp.type = 'bandpass';
        squealBp.frequency.value = 1520;
        squealBp.Q.value = 6.5;

        const squealGain = ctx.createGain();
        squealGain.gain.value = 0.0001;

        squealOsc.connect(squealBp);
        squealBp.connect(squealGain);
        squealGain.connect(this.master);
        squealOsc.start(t);

        this.driftGain = g;
        this.driftFilter = bp;
        this.driftNoise = src;
        this.driftSquealGain = squealGain;
        this.driftSquealFilter = squealBp;
        this.driftSquealOsc = squealOsc;
      }
      this.driftGain.gain.setTargetAtTime(clamped * 0.34, t, 0.035);
      if (this.driftFilter) {
        this.driftFilter.frequency.setTargetAtTime(980 + clamped * 520, t, 0.04);
      }
      if (this.driftSquealGain && this.driftSquealOsc && this.driftSquealFilter) {
        this.driftSquealGain.gain.setTargetAtTime(clamped * 0.085, t, 0.04);
        this.driftSquealOsc.frequency.setTargetAtTime(680 + clamped * 220, t, 0.05);
        this.driftSquealFilter.frequency.setTargetAtTime(1350 + clamped * 440, t, 0.05);
      }
    } else {
      if (this.driftGain) this.driftGain.gain.setTargetAtTime(0.0001, t, 0.07);
      if (this.driftSquealGain) this.driftSquealGain.gain.setTargetAtTime(0.0001, t, 0.07);
    }
  }

  private rainGain: GainNode | null = null;
  private rainNoise: AudioBufferSourceNode | null = null;
  private rainActive = false;

  setRain(active: boolean) {
    this.rainActive = active;
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const t = ctx.currentTime;
    const shouldPlay = active && !this.muted;

    if (shouldPlay) {
      if (!this.rainGain) {
        const len = ctx.sampleRate * 3;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        // Smooth pink-tinted noise so rain sounds natural and calm
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.950 * b2 + white * 0.048;
          data[i] = (b0 + b1 + b2 + white * 0.14) * 0.45;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;

        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 260;

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2200;
        lp.Q.value = 0.6;

        const g = ctx.createGain();
        g.gain.value = 0.0001;

        src.connect(hp);
        hp.connect(lp);
        lp.connect(g);
        g.connect(this.master);
        src.start(t);

        this.rainGain = g;
        this.rainNoise = src;
      }
      this.rainGain.gain.setTargetAtTime(0.18, t, 0.35);
    } else if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(0.0001, t, 0.25);
    }
  }

  micBeep(active: boolean) {
    if (active) {
      this.beep(880, 0.08, 'sine', 0.14, 0);
      this.beep(1174, 0.1, 'sine', 0.16, 0.07);
    } else {
      this.beep(784, 0.08, 'sine', 0.12, 0);
      this.beep(523, 0.1, 'sine', 0.1, 0.06);
    }
  }

  private seaGain: GainNode | null = null;
  private seaFilter: BiquadFilterNode | null = null;
  private seaNoise: AudioBufferSourceNode | null = null;

  setSeaAmbiance(distFromShore: number, isPlaying: boolean) {
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    const t = ctx.currentTime;
    const shouldPlay = isPlaying && !this.muted && distFromShore < 155;

    if (shouldPlay) {
      if (!this.seaGain) {
        const len = ctx.sampleRate * 4;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        // Deep smooth ocean surf pink-brown noise
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555;
          b1 = 0.99332 * b1 + white * 0.0751;
          b2 = 0.96900 * b2 + white * 0.1538;
          b3 = 0.86650 * b3 + white * 0.3104;
          data[i] = (b0 + b1 + b2 + b3 + white * 0.08) * 0.16;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 460;
        lp.Q.value = 0.7;

        const g = ctx.createGain();
        g.gain.value = 0.0001;

        src.connect(lp);
        lp.connect(g);
        g.connect(this.master);
        src.start(t);

        this.seaGain = g;
        this.seaFilter = lp;
        this.seaNoise = src;
      }
      const prox = clamp(1 - Math.max(0, distFromShore) / 155, 0, 1);
      // Natural ocean swell rise and ebb every ~6.5 seconds
      const waveSwell = 0.52 + 0.48 * Math.sin(t * 0.95);
      const targetVol = prox * (0.09 + 0.15 * waveSwell);
      this.seaGain.gain.setTargetAtTime(targetVol, t, 0.25);
      if (this.seaFilter) {
        this.seaFilter.frequency.setTargetAtTime(320 + 480 * waveSwell * prox, t, 0.25);
      }
    } else if (this.seaGain) {
      this.seaGain.gain.setTargetAtTime(0.0001, t, 0.25);
    }
  }

  silenceEngine() {
    if (this.ctx && this.eng) {
      this.eng.eg.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
      this.eng.lg.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
    }
    if (this.driftGain && this.ctx) {
      this.driftGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
    }
    if (this.driftSquealGain && this.ctx) {
      this.driftSquealGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
    }
    if (this.rainGain && this.ctx) {
      this.rainGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
    }
    if (this.seaGain && this.ctx) {
      this.seaGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
    }
  }

  suspend() {
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.rainActive) {
      this.setRain(true);
    }
  }
}

export const gameAudio = new GameAudio();
