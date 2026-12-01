// Tiny sounds, synthesised with WebAudio: no audio files, nothing to load.
// Everything is guarded, so a browser without audio still plays silently.
export function createGardenSound() {
  let audio = null;
  let muted = false;

  function ensure() {
    if (audio) return audio;
    try {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      if (!Ctor) return null;
      audio = new Ctor();
    } catch {
      return null;
    }
    return audio;
  }

  function tone(frequency, duration, type, volume, slideTo) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  }

  return {
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
    unlock() { ensure(); },
    click() { tone(660, 0.06, 'sine', 0.08); },
    plant() { tone(420, 0.12, 'triangle', 0.12, 640); },
    water() { tone(900, 0.25, 'sine', 0.06, 300); tone(1200, 0.18, 'sine', 0.04, 500); },
    harvest() { tone(523, 0.1, 'triangle', 0.12); setTimeout(() => tone(784, 0.14, 'triangle', 0.12), 90); },
    coin() { tone(988, 0.09, 'square', 0.05); setTimeout(() => tone(1319, 0.16, 'square', 0.05), 80); },
    endDay() { tone(392, 0.16, 'triangle', 0.1, 330); },
    error() { tone(180, 0.15, 'sawtooth', 0.06, 140); },
  };
}
