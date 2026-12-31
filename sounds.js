// Every sound is made in code, so there are no audio files. A sound is built from two things:
// note(): a tone that can slide up or down, and hiss(): filtered noise, for clicks and whooshes.

export function makeSounds(ctx, out) {
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), data = noise.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  function shape(volume, start, length, attack = .004) {              // quick fade in, smooth fade out
    const g = ctx.createGain(), t = ctx.currentTime + start; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + length); g.connect(out); return [g, t];
  }
  function note(from, to, length, volume, { start = 0, type = 'triangle', attack } = {}) {
    const [g, t] = shape(volume, start, length, attack), o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + length); o.connect(g); o.start(t); o.stop(t + length + .02);
  }
  function hiss(from, to, length, volume, { start = 0, q = 1.2, attack } = {}) {
    const [g, t] = shape(volume, start, length, attack), n = ctx.createBufferSource(), f = ctx.createBiquadFilter(); n.buffer = noise; n.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + length); n.connect(f).connect(g); n.start(t, Math.random() * .5); n.stop(t + length + .02);
  }
  const CHORD = [196, 233, 262, 311, 349, 392, 466, 523, 622];         // one note per page, all from the same dark scale

  return {
    key(n = 0) { const pitch = 180 + n * 17; note(pitch, pitch * .97, .06, .2, { type: 'square' }); hiss(2600, 1800, .03, .35); },      // one per place on the ruler: higher keys sound higher
    letter() { note(900 + Math.random() * 900, 800, .025, .045, { type: 'square' }); },
    crack() {                                                            // a held breath, then the lock gives way
      note(110, 34, 1.3, .8, { type: 'sine', start: .1 }); hiss(300, 90, .5, .7, { start: .1 }); hiss(3000, 1500, .05, .6); note(660, 640, .5, .12, { type: 'square', start: .02 });
      [196, 294, 392, 587, 784].forEach((f, i) => note(f, f, 1.1 - i * .1, .11, { start: .38 + i * .085, type: 'sawtooth', attack: .02 })); hiss(400, 5200, .9, .16, { start: .3, attack: .5 });
    },
    move(i = 0) { const f = CHORD[i % 9]; hiss(240, 2600, .7, .3, { attack: .28 }); note(f / 2, f / 2, .7, .22, { start: .1, attack: .06 }); note(f, f, .6, .1, { type: 'sawtooth', start: .5, attack: .03 }); note(70, 38, .4, .5, { type: 'sine', start: .5 }); },
    tick() { hiss(3400, 2600, .02, .15); },
    press() { hiss(1500, 700, .04, .4); note(240, 160, .06, .2, { type: 'square' }); },
    paper(opening = true) { opening ? hiss(300, 3000, .3, .28, { attack: .1 }) : hiss(2600, 350, .25, .26, { attack: .03 }); },
  };
}

let ctx, sounds, main, on = localStorage.getItem('cipher-sound') !== 'off'; const lastTime = {};
// Browsers only allow sound after a click or a key press, so everything starts there.
function wake() { if (!on) return; if (!ctx) { ctx = new AudioContext(); main = ctx.createGain(); main.gain.value = .5; const soft = ctx.createDynamicsCompressor(); main.connect(soft).connect(ctx.destination); sounds = makeSounds(ctx, main); } if (ctx.state === 'suspended') ctx.resume(); }
for (const kind of ['pointerdown', 'keydown']) addEventListener(kind, wake, true);

export function play(name, value) {
  if (!on || !sounds || document.hidden || ctx.state === 'closed') return; const now = performance.now(); if (now - (lastTime[name] ?? -999) < 55) return; lastTime[name] = now;   // never a machine gun
  if (ctx.state === 'running') sounds[name](value); else if (navigator.userActivation?.isActive) ctx.resume().then(() => sounds[name](value));
}
export const soundOn = () => on;
export function setSound(value) { on = value; localStorage.setItem('cipher-sound', on ? 'on' : 'off'); if (on) wake(); else ctx?.suspend(); }
