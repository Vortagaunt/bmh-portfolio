/* The clicker. A real iPod ticks a tiny piezo speaker for every notch of the
 * wheel; this is a 4 ms burst through a band-pass, built once and replayed. */
let ctx: AudioContext | null = null;
let tickBuf: AudioBuffer | null = null;

/** Browsers only allow sound after a gesture, so this runs on pointer/key down. */
export function wakeClicker() {
  if (typeof window === "undefined" || !("AudioContext" in window)) return;
  if (!ctx) {
    ctx = new AudioContext();
    const n = Math.round(ctx.sampleRate * 0.004);
    tickBuf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = tickBuf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (i % 9 < 4 ? 1 : -1) * Math.exp((-6 * i) / n);
  }
  if (ctx.state === "suspended") void ctx.resume();
}

export function tick() {
  if (!ctx || !tickBuf || ctx.state !== "running") return;
  const src = ctx.createBufferSource();
  src.buffer = tickBuf;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 2600;
  band.Q.value = 0.9;
  const gain = ctx.createGain();
  gain.gain.value = 0.11;
  src.connect(band).connect(gain).connect(ctx.destination);
  src.start();
}
