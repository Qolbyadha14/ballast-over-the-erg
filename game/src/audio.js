// Tiny WebAudio engine: a puttering rotary hum whose pitch
// follows throttle, plus ring/landing chimes. Created lazily on
// first user gesture; silent (and safe) in headless screenshots.
export function makeAudio() {
  let ctx = null, osc = null, gain = null, muted = false;
  function ensure() {
    if (ctx || typeof AudioContext === 'undefined') return;
    try {
      ctx = new AudioContext();
      osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      gain = ctx.createGain();
      gain.gain.value = 0.0;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start();
    } catch { ctx = null; }
  }
  return {
    start() { ensure(); if (ctx && ctx.state === 'suspended') ctx.resume(); },
    engine(throttle, speed) {
      if (!ctx || !osc) return;
      osc.frequency.value = 55 + throttle * 85 + speed * 0.35;
      gain.gain.value = muted ? 0 : 0.015 + throttle * 0.03;
    },
    chime(freq = 880, dur = 0.18) {
      if (!ctx || muted) return;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.12, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      o.connect(g).connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + dur);
    },
    toggleMute() { muted = !muted; return muted; },
  };
}
