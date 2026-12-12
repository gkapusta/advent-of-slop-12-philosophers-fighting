// A crowd, a whistle, a boot on a ball. All of it is filtered noise and plain waves.
let ac: AudioContext | null = null;
let out: GainNode | null = null;
let noise: AudioBuffer | null = null;
let crowd: GainNode | null = null;
let on = false;

export function wake(): void {
  if (ac !== null) {
    if (ac.state === 'suspended') void ac.resume();
    return;
  }
  const c = new AudioContext();
  ac = c;
  out = c.createGain();
  out.gain.value = on ? 1 : 0;
  out.connect(c.destination);
  noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

  // The stands: a murmur that swells on a goal.
  crowd = c.createGain();
  crowd.gain.value = 0.035;
  crowd.connect(out);
  const s = c.createBufferSource();
  s.buffer = noise;
  s.loop = true;
  const band = c.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 700;
  band.Q.value = 0.6;
  s.connect(band).connect(crowd);
  s.start();
}

export function setOn(v: boolean): void {
  on = v;
  if (ac !== null && out !== null) out.gain.setTargetAtTime(v ? 1 : 0, ac.currentTime, 0.03);
}

function burst(type: BiquadFilterType, freq: number, q: number, peak: number, len: number): void {
  if (ac === null || out === null) return;
  const t = ac.currentTime;
  const s = ac.createBufferSource();
  s.buffer = noise;
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const e = ac.createGain();
  e.gain.setValueAtTime(peak, t);
  e.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f).connect(e).connect(out);
  s.start(t, Math.random() * 1.5);
  s.stop(t + len + 0.02);
}

function tone(type: OscillatorType, from: number, to: number, peak: number, len: number, at = 0): void {
  if (ac === null || out === null) return;
  const t = ac.currentTime + at;
  const o = ac.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + len);
  const e = ac.createGain();
  e.gain.setValueAtTime(0.0001, t);
  e.gain.exponentialRampToValueAtTime(peak, t + 0.01);
  e.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(e).connect(out);
  o.start(t);
  o.stop(t + len + 0.02);
}

function whistle(at: number, len: number): void {
  tone('sine', 2750, 2700, 0.06, len, at);
  tone('sine', 2905, 2850, 0.05, len, at);
}

export function play(what: string): void {
  if (ac === null || crowd === null) return;
  const t = ac.currentTime;
  if (what === 'kick') {
    tone('sine', 190, 60, 0.3, 0.09);
    burst('lowpass', 900, 0.7, 0.12, 0.05);
  } else if (what === 'save') burst('lowpass', 500, 0.7, 0.25, 0.1);
  else if (what === 'pow') {
    burst('bandpass', 1400, 0.8, 0.3, 0.12);
    tone('square', 420, 90, 0.07, 0.22);
  } else if (what === 'whistle') whistle(0, 0.35);
  else if (what === 'full') {
    whistle(0, 0.25);
    whistle(0.35, 0.25);
    whistle(0.7, 0.7);
  } else if (what === 'goal') {
    crowd.gain.cancelScheduledValues(t);
    crowd.gain.setValueAtTime(crowd.gain.value, t);
    crowd.gain.linearRampToValueAtTime(0.3, t + 0.25);
    crowd.gain.setTargetAtTime(0.035, t + 1.6, 0.7);
    whistle(0.1, 0.5);
  }
}
