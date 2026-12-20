// Synthesised sound, no audio files: burner roar, vent hiss, wind
// over the envelope, crate thud and the mooring clank. Starts on
// the first pilot input, as browsers require.

export function makeAudio() {
  let ctx = null, master = null, burnerGain = null, windGain = null;
  let muted = false;

  function noiseBuffer() {
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i += 1) {
      // Pinkish noise from a one-pole filter over a deterministic
      // congruential sequence — no random source needed.
      last = last * 0.94 + (((i * 1103515245 + 12345) >>> 9) % 2000 / 1000 - 1) * 0.06;
      data[i] = last * 3.2;
    }
    return buf;
  }

  function start() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    const noise = noiseBuffer();
    // Burner: low roar
    const bSrc = ctx.createBufferSource(); bSrc.buffer = noise; bSrc.loop = true;
    const bFilter = ctx.createBiquadFilter();
    bFilter.type = 'lowpass'; bFilter.frequency.value = 420;
    burnerGain = ctx.createGain(); burnerGain.gain.value = 0;
    bSrc.connect(bFilter).connect(burnerGain).connect(master);
    bSrc.start();
    // Wind: band-passed wash that follows airspeed
    const wSrc = ctx.createBufferSource(); wSrc.buffer = noise; wSrc.loop = true;
    wSrc.playbackRate.value = 0.7;
    const wFilter = ctx.createBiquadFilter();
    wFilter.type = 'bandpass'; wFilter.frequency.value = 900; wFilter.Q.value = 0.6;
    windGain = ctx.createGain(); windGain.gain.value = 0.015;
    wSrc.connect(wFilter).connect(windGain).connect(master);
    wSrc.start();
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain).connect(master);
    osc.start(); osc.stop(ctx.currentTime + dur);
  }

  return {
    start,
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    update(state) {
      if (!ctx) return;
      const s = state.ship;
      const t = ctx.currentTime;
      burnerGain.gain.setTargetAtTime(s.burnerOn ? 0.34 : 0, t, 0.08);
      windGain.gain.setTargetAtTime(0.012 + Math.abs(s.vx) * 0.006
        + Math.abs(s.windNow || 0) * 0.004, t, 0.2);
    },
    crateAway() { tone(520, 0.35, 'sine', 0.12, 240); },
    ballastAway() { tone(300, 0.3, 'sine', 0.1, 170); },
    moored() { tone(196, 0.5, 'triangle', 0.2); tone(294, 0.6, 'triangle', 0.16); tone(392, 0.8, 'triangle', 0.14); },
    scrape() { tone(90, 0.4, 'sawtooth', 0.16, 55); },
  };
}
