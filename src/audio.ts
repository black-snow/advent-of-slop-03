// Shaker sound: a short filtered noise burst, like a real snow globe being shaken.

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;

function ensure(): AudioContext | null {
  if (ctx !== null) return ctx;
  const Ctor = window.AudioContext ?? undefined;
  if (Ctor === undefined) return null;
  ctx = new Ctor();
  const len = Math.floor(ctx.sampleRate * 0.5);
  noise = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return ctx;
}

// Call from a user gesture so mobile browsers allow audio.
export function unlock(): void {
  const c = ensure();
  if (c !== null && c.state === 'suspended') void c.resume();
}

export function playShake(strength: number): void {
  const c = ensure();
  if (c === null || noise === null || c.state !== 'running') return;
  const src = c.createBufferSource();
  src.buffer = noise;
  src.playbackRate.value = 0.9 + strength * 0.5;

  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.8;
  const t = c.currentTime;
  filter.frequency.setValueAtTime(500 + strength * 400, t);
  filter.frequency.exponentialRampToValueAtTime(1400 + strength * 800, t + 0.18);

  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.12 + strength * 0.2, t + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);

  src.connect(filter).connect(gain).connect(c.destination);
  src.start(t);
  src.stop(t + 0.4);
}