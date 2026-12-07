// Sound made on the spot with WebAudio: no files. A sea-wash bed under each place (waves on the
// quay, a stove's murmur in the keeper's room, wind round the lamp), and short effects for each
// action. It starts on the first click, as browsers require, and M mutes it.

export function createSound() {
  let ctx = null;
  let master = null;
  let bed = null;
  let muted = false;
  let place = 'quay';

  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.6;
    master.connect(ctx.destination);
    ambience(place);
    return true;
  }

  function noiseBuffer(seconds) {
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i += 1) {
      last = last * 0.97 + (Math.random() * 2 - 1) * 0.03;
      d[i] = last * 6;
    }
    return buf;
  }

  /** The looping bed for a place: filtered noise swelling like waves or wind. */
  function ambience(name) {
    place = name;
    if (!ctx) return;
    if (bed) {
      const old = bed;
      old.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
      setTimeout(() => old.src.stop(), 1500);
    }
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(4);
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = name === 'study' ? 380 : name === 'lamp' ? 900 : 620;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = name === 'lamp' ? 0.23 : 0.12;
    const depth = ctx.createGain();
    depth.gain.value = name === 'study' ? 0.04 : 0.16;
    lfo.connect(depth).connect(gain.gain);
    src.connect(filter).connect(gain).connect(master);
    gain.gain.setTargetAtTime(name === 'study' ? 0.12 : 0.22, ctx.currentTime, 0.6);
    src.start();
    lfo.start();
    bed = { src, gain };
  }

  function tone(freq, start, dur, type = 'sine', vol = 0.2, slide = 0) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, ctx.currentTime + start);
    if (slide) o.frequency.linearRampToValueAtTime(freq + slide, ctx.currentTime + start + dur);
    g.gain.setValueAtTime(0, ctx.currentTime + start);
    g.gain.linearRampToValueAtTime(vol, ctx.currentTime + start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
    o.connect(g).connect(master);
    o.start(ctx.currentTime + start);
    o.stop(ctx.currentTime + start + dur + 0.05);
  }

  function burst(dur, freq, vol = 0.3) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(dur);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(f).connect(g).connect(master);
    src.start();
  }

  const EFFECTS = {
    pickup: () => { tone(660, 0, 0.12, 'triangle', 0.18); tone(990, 0.08, 0.18, 'triangle', 0.16); },
    door: () => { burst(0.6, 220, 0.4); tone(90, 0, 0.5, 'sawtooth', 0.05, -30); },
    steps: () => { for (let i = 0; i < 4; i += 1) tone(120, i * 0.12, 0.08, 'square', 0.05); },
    splash: () => burst(0.8, 900, 0.45),
    click: () => { tone(1400, 0, 0.04, 'square', 0.12); tone(900, 0.07, 0.05, 'square', 0.1); },
    pour: () => burst(0.9, 500, 0.25),
    polish: () => { burst(0.3, 2400, 0.12); burst(0.3, 2600, 0.12); },
    whoosh: () => { burst(0.8, 300, 0.5); tone(220, 0, 1.2, 'sine', 0.15, 220); },
    crank: () => { for (let i = 0; i < 6; i += 1) tone(500 + i * 40, i * 0.09, 0.05, 'square', 0.07); },
    echo: () => { tone(523, 0, 1.4, 'sine', 0.12); tone(784, 0.15, 1.4, 'sine', 0.1); tone(1046, 0.3, 1.6, 'sine', 0.08); },
    lanternOn: () => tone(440, 0, 0.5, 'sine', 0.12, 220),
    lanternOff: () => tone(660, 0, 0.3, 'sine', 0.08, -220),
  };

  return {
    ensure,
    ambience,
    play(name) {
      if (!ctx || muted) return;
      EFFECTS[name]?.();
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.6;
      return muted;
    },
  };
}
