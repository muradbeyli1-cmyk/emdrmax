// Web Audio mühərriki: bilateral tonlar (sol–sağ), binaural vurğular, təbiət səsləri.
// Yalnız brauzerdə (client komponentlərində) istifadə olunur.
import type { SoundId } from "./program";

export type TickKind = "soft" | "bell" | "click" | "drum" | "off";

let ctx: AudioContext | null = null;

export function getCtx(): AudioContext {
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function blip(
  c: AudioContext,
  dest: AudioNode,
  type: OscillatorType,
  f0: number,
  f1: number,
  dur: number,
  vol: number,
  t: number,
) {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(dest);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

/** pan: -1 (sol qulaq) … +1 (sağ qulaq) */
export function tick(kind: TickKind, pan: number, volume = 0.5) {
  if (kind === "off") return;
  const c = getCtx();
  const t = c.currentTime;
  const panner = c.createStereoPanner();
  panner.pan.value = Math.max(-1, Math.min(1, pan));
  panner.connect(c.destination);
  if (kind === "soft") blip(c, panner, "sine", 392, 392, 0.35, volume, t);
  if (kind === "bell") {
    blip(c, panner, "sine", 660, 660, 0.6, volume * 0.8, t);
    blip(c, panner, "sine", 1320, 1320, 0.4, volume * 0.3, t);
  }
  if (kind === "click") blip(c, panner, "triangle", 900, 700, 0.07, volume * 0.8, t);
  if (kind === "drum") blip(c, panner, "sine", 170, 55, 0.25, volume * 1.2, t);
  setTimeout(() => panner.disconnect(), 900);
}

export function chime() {
  const c = getCtx();
  const t = c.currentTime;
  blip(c, c.destination, "sine", 528, 528, 1.2, 0.18, t);
  blip(c, c.destination, "sine", 792, 792, 1.0, 0.1, t + 0.15);
}

export interface SoundHandle {
  stop: () => void;
  setVolume: (v: number) => void;
}

function noiseBuffer(c: AudioContext, brown: boolean): AudioBuffer {
  const len = c.sampleRate * 4;
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.5;
      } else {
        data[i] = white * 0.5;
      }
    }
  }
  return buf;
}

const BINAURAL: Record<string, { carrier: number; beat: number }> = {
  theta: { carrier: 180, beat: 6 },
  alpha: { carrier: 200, beat: 10 },
  delta: { carrier: 140, beat: 2.5 },
};

export function startSound(id: SoundId, volume = 0.5): SoundHandle {
  if (id === "none") return { stop: () => {}, setVolume: () => {} };
  const c = getCtx();
  const master = c.createGain();
  master.gain.value = 0.0001;
  master.gain.linearRampToValueAtTime(volume, c.currentTime + 1.5);
  master.connect(c.destination);
  const sources: (AudioScheduledSourceNode)[] = [];

  const addOcean = (level: number) => {
    const src = c.createBufferSource();
    src.buffer = noiseBuffer(c, true);
    src.loop = true;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 500;
    const wave = c.createGain();
    wave.gain.value = level * 0.55;
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.09;
    const depth = c.createGain();
    depth.gain.value = level * 0.45;
    lfo.connect(depth).connect(wave.gain);
    src.connect(lp).connect(wave).connect(master);
    src.start();
    lfo.start();
    sources.push(src, lfo);
  };

  if (id === "ocean") addOcean(1.3);
  if (id === "rain") {
    const src = c.createBufferSource();
    src.buffer = noiseBuffer(c, false);
    src.loop = true;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 900;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 7000;
    const g = c.createGain();
    g.gain.value = 0.35;
    src.connect(hp).connect(lp).connect(g).connect(master);
    src.start();
    sources.push(src);
  }
  const bin = BINAURAL[id];
  if (bin) {
    const mk = (freq: number, pan: number) => {
      const o = c.createOscillator();
      o.type = "sine";
      o.frequency.value = freq;
      const p = c.createStereoPanner();
      p.pan.value = pan;
      const g = c.createGain();
      g.gain.value = 0.22;
      o.connect(g).connect(p).connect(master);
      o.start();
      sources.push(o);
    };
    mk(bin.carrier, -1);
    mk(bin.carrier + bin.beat, 1);
    addOcean(0.5); // tonun yorğunluğunu azaltmaq üçün yumşaq fon
  }

  return {
    setVolume: (v: number) => master.gain.linearRampToValueAtTime(Math.max(0.0001, v), c.currentTime + 0.3),
    stop: () => {
      master.gain.cancelScheduledValues(c.currentTime);
      master.gain.setValueAtTime(master.gain.value, c.currentTime);
      master.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.6);
      setTimeout(() => {
        sources.forEach((s) => {
          try {
            s.stop();
          } catch {
            /* artıq dayanıb */
          }
        });
        master.disconnect();
      }, 700);
    },
  };
}

export const SOUND_LABELS: Record<SoundId, { name: string; desc: string }> = {
  none: { name: "Səssiz", desc: "Yalnız bilateral stimulyasiya" },
  alpha: { name: "Alfa dalğaları (10 Hz)", desc: "Sakit, oyaq rahatlama · qulaqcıq tələb olunur" },
  theta: { name: "Teta dalğaları (6 Hz)", desc: "Dərin rahatlama, təxəyyül · qulaqcıq tələb olunur" },
  delta: { name: "Delta dalğaları (2.5 Hz)", desc: "Çox dərin sakitləşmə, yuxuya hazırlıq · qulaqcıq tələb olunur" },
  ocean: { name: "Dəniz dalğaları", desc: "Sintez olunmuş yumşaq dalğa səsi" },
  rain: { name: "Yağış", desc: "Sakit yağış səsi" },
};
