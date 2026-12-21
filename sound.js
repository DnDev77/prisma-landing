/* Prisma Shell, sons da página. Tudo sintetizado com Web Audio, sem arquivos. */
(function () {
  'use strict';

  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, out = null, verb = null, noiseBuf = null;
  var on = false, listeners = [], last = {};
  try { on = localStorage.getItem('prisma-sound') === '1'; } catch (e) {}

  function init() {
    if (ctx || !AC) return;
    try { ctx = new AC(); } catch (e) { ctx = null; return; }
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 14; comp.ratio.value = 3.5;
    comp.attack.value = 0.004; comp.release.value = 0.25;
    out = ctx.createGain(); out.gain.value = 0.6;
    out.connect(comp); comp.connect(ctx.destination);

    verb = ctx.createConvolver();
    verb.buffer = impulse(2.2, 3.2);
    var wet = ctx.createGain(); wet.gain.value = 0.28;
    var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 280;
    verb.connect(hp); hp.connect(wet); wet.connect(out);

    var len = ctx.sampleRate;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  function impulse(sec, decay) {
    var rate = ctx.sampleRate, len = Math.floor(rate * sec), b = ctx.createBuffer(2, len, rate);
    for (var c = 0; c < 2; c++) {
      var ch = b.getChannelData(c);
      for (var i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return b;
  }

  function ready() {
    if (!on || !ctx) return false;
    if (ctx.state === 'suspended') { ctx.resume(); return false; }
    return ctx.state === 'running';
  }

  // evita metralhadora do mesmo som
  function gate(name, ms) {
    var now = performance.now();
    if (last[name] && now - last[name] < ms) return false;
    last[name] = now; return true;
  }

  function env(g, t, v, a, d) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  }

  /* o: f, to, glide, type, v, a, dur, at, lp, q, wet, detune, pan */
  function tone(o) {
    var t = ctx.currentTime + (o.at || 0), dur = o.dur || 0.2;
    var osc = ctx.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
    if (o.detune) osc.detune.value = o.detune;
    var node = osc;
    if (o.lp) {
      var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = o.q || 0.8;
      f.frequency.setValueAtTime(o.lp, t);
      if (o.lpTo) f.frequency.exponentialRampToValueAtTime(o.lpTo, t + (o.lpTime || dur));
      node.connect(f); node = f;
    }
    var g = ctx.createGain();
    env(g, t, o.v || 0.15, o.a || 0.005, dur);
    node.connect(g);
    var dest = g;
    if (o.pan && ctx.createStereoPanner) {
      var p = ctx.createStereoPanner(); p.pan.value = o.pan; g.connect(p); dest = p;
    }
    dest.connect(out);
    if (o.wet) { var s = ctx.createGain(); s.gain.value = o.wet; dest.connect(s); s.connect(verb); }
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  /* o: f, to, q, type, v, a, dur, at, wet */
  function noise(o) {
    var t = ctx.currentTime + (o.at || 0), dur = o.dur || 0.1;
    var src = ctx.createBufferSource(); src.buffer = noiseBuf;
    var f = ctx.createBiquadFilter(); f.type = o.type || 'bandpass'; f.Q.value = o.q || 1;
    f.frequency.setValueAtTime(o.f || 2000, t);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    var g = ctx.createGain();
    env(g, t, o.v || 0.1, o.a || 0.002, dur);
    src.connect(f); f.connect(g); g.connect(out);
    if (o.wet) { var s = ctx.createGain(); s.gain.value = o.wet; g.connect(s); s.connect(verb); }
    src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  }

  // sino: fundamental + parciais inarmônicos
  function bell(f, at, v, dur, wet) {
    tone({ f: f, v: v, dur: dur, at: at, a: 0.004, wet: wet });
    tone({ f: f * 2.01, v: v * 0.35, dur: dur * 0.6, at: at, a: 0.003, wet: wet });
    tone({ f: f * 3.03, v: v * 0.12, dur: dur * 0.35, at: at, a: 0.002, wet: wet });
  }

  var PENTA = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3];
  function penta(i, base) {
    var oct = Math.floor(i / 5), k = ((i % 5) + 5) % 5;
    return (base || 659.25) * PENTA[k] * Math.pow(2, oct);
  }

  var S = {
    get on() { return on; },
    supported: !!AC,

    set: function (v) {
      on = !!v;
      try { localStorage.setItem('prisma-sound', on ? '1' : '0'); } catch (e) {}
      if (on) { init(); if (ctx && ctx.state === 'suspended') ctx.resume(); }
      for (var i = 0; i < listeners.length; i++) listeners[i](on);
    },
    onChange: function (fn) { listeners.push(fn); },
    unlock: function () {
      if (!on) return;
      init();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    },

    // Dock: cada ícone é uma nota
    tick: function (i) {
      if (!ready() || !gate('tick' + i, 60)) return;
      var f = penta(i, 523.25);
      tone({ f: f, type: 'sine', v: 0.07, dur: 0.5, a: 0.004, wet: 0.5 });
      tone({ f: f * 2, type: 'triangle', v: 0.018, dur: 0.18, a: 0.002 });
    },
    hover: function () {
      if (!ready() || !gate('hover', 45)) return;
      tone({ f: 2400, to: 2100, type: 'sine', v: 0.018, dur: 0.05, a: 0.002 });
    },
    click: function () {
      if (!ready() || !gate('click', 30)) return;
      noise({ f: 3200, q: 1.4, v: 0.06, dur: 0.035 });
      tone({ f: 220, to: 120, glide: 0.06, type: 'sine', v: 0.12, dur: 0.09, a: 0.002 });
    },
    type: function () {
      if (!ready() || !gate('type', 25)) return;
      noise({ f: 1800 + Math.random() * 2600, q: 2.2, v: 0.045, dur: 0.028 });
      tone({ f: 140 + Math.random() * 40, type: 'sine', v: 0.03, dur: 0.03, a: 0.001 });
    },
    open: function () {
      if (!ready() || !gate('open', 80)) return;
      noise({ f: 600, to: 4200, q: 0.9, v: 0.035, dur: 0.22, a: 0.05 });
      tone({ f: 392, to: 587.33, glide: 0.12, type: 'sine', v: 0.08, dur: 0.32, a: 0.01, wet: 0.35 });
      tone({ f: 784, type: 'sine', v: 0.03, dur: 0.4, at: 0.07, wet: 0.5 });
    },
    close: function () {
      if (!ready() || !gate('close', 80)) return;
      noise({ f: 3800, to: 500, q: 0.9, v: 0.03, dur: 0.2, a: 0.02 });
      tone({ f: 587.33, to: 349.23, glide: 0.14, type: 'sine', v: 0.07, dur: 0.26, a: 0.008 });
    },
    pop: function (up) {
      if (!ready() || !gate('pop', 40)) return;
      if (up === false) tone({ f: 900, to: 300, glide: 0.08, type: 'sine', v: 0.1, dur: 0.12, a: 0.002 });
      else tone({ f: 320, to: 1100, glide: 0.07, type: 'sine', v: 0.11, dur: 0.13, a: 0.002, wet: 0.2 });
    },
    chime: function () {
      if (!ready() || !gate('chime', 200)) return;
      bell(1318.5, 0, 0.07, 1.1, 0.5);
      bell(1975.5, 0.11, 0.055, 1.3, 0.6);
    },
    ask: function () {
      if (!ready() || !gate('ask', 300)) return;
      tone({ f: 880, type: 'triangle', v: 0.06, dur: 0.16, a: 0.006, lp: 3000, wet: 0.3 });
      tone({ f: 659.25, type: 'triangle', v: 0.06, dur: 0.26, at: 0.14, a: 0.006, lp: 3000, wet: 0.3 });
      tone({ f: 880, type: 'triangle', v: 0.05, dur: 0.3, at: 0.32, a: 0.006, lp: 3000, wet: 0.4 });
    },
    success: function () {
      if (!ready() || !gate('success', 300)) return;
      var n = [1046.5, 1318.5, 1568, 2093];
      for (var i = 0; i < n.length; i++) bell(n[i], i * 0.075, 0.055, 0.9 + i * 0.2, 0.45);
    },
    deny: function () {
      if (!ready() || !gate('deny', 300)) return;
      tone({ f: 330, type: 'square', v: 0.05, dur: 0.14, a: 0.004, lp: 900 });
      tone({ f: 247, type: 'square', v: 0.05, dur: 0.26, at: 0.13, a: 0.004, lp: 700 });
    },
    toggle: function (state) {
      if (!ready() || !gate('toggle', 40)) return;
      if (state) { tone({ f: 660, to: 990, glide: 0.05, v: 0.07, dur: 0.1, a: 0.002 }); noise({ f: 5000, v: 0.025, dur: 0.02 }); }
      else { tone({ f: 660, to: 440, glide: 0.05, v: 0.06, dur: 0.1, a: 0.002 }); noise({ f: 3000, v: 0.02, dur: 0.02 }); }
    },
    // acorde que acompanha o matiz da cor
    accent: function (hue) {
      if (!ready() || !gate('accent', 90)) return;
      var root = 196 * Math.pow(2, (Math.round(((hue % 360) + 360) % 360 / 30)) / 12);
      var ch = [1, 1.5, 2, 2.5198, 3];
      for (var i = 0; i < ch.length; i++) {
        tone({ f: root * ch[i], type: i ? 'triangle' : 'sine', v: i ? 0.026 : 0.05, dur: 1.6, a: 0.03 + i * 0.015, lp: 2600, wet: 0.55, pan: (i - 2) * 0.25, at: i * 0.028 });
      }
      bell(root * 4, 0.08, 0.025, 1.2, 0.7);
    },
    // ligar: graves que sobem, acorde abre e um brilho no fim
    boot: function () {
      init();
      if (!ctx) return;
      var go = function () {
        tone({ f: 41.2, to: 82.4, glide: 1.4, type: 'sine', v: 0.32, dur: 2.4, a: 0.25 });
        noise({ type: 'bandpass', f: 180, to: 5200, q: 0.7, v: 0.05, dur: 1.3, a: 0.6 });
        var chord = [110, 164.81, 220, 277.18, 329.63, 440];
        for (var i = 0; i < chord.length; i++) {
          tone({ f: chord[i], type: 'sawtooth', v: 0.028, dur: 3.2, a: 0.7, lp: 180, lpTo: 2600, lpTime: 1.5, q: 2, detune: (i % 2 ? 7 : -7), wet: 0.5, at: 0.15, pan: (i - 2.5) * 0.2 });
        }
        bell(1760, 1.25, 0.05, 2.2, 0.8);
        bell(2637, 1.42, 0.04, 2.4, 0.8);
        bell(3520, 1.6, 0.025, 2.6, 0.9);
      };
      if (ctx.state === 'suspended') ctx.resume().then(go); else go();
    },
    down: function () {
      if (!ready()) return;
      tone({ f: 880, to: 110, glide: 0.45, type: 'sawtooth', v: 0.05, dur: 0.55, a: 0.01, lp: 2400, lpTo: 300, lpTime: 0.5 });
      tone({ f: 70, to: 40, glide: 0.4, type: 'sine', v: 0.28, dur: 0.6, at: 0.32, a: 0.01 });
      noise({ f: 900, to: 120, q: 0.8, v: 0.05, dur: 0.5, at: 0.3 });
    },
    up: function () {
      if (!ready()) return;
      tone({ f: 110, to: 880, glide: 0.4, type: 'sawtooth', v: 0.045, dur: 0.5, a: 0.02, lp: 300, lpTo: 3000, lpTime: 0.45 });
      bell(1318.5, 0.36, 0.04, 0.9, 0.6);
    },
    whoosh: function () {
      if (!ready() || !gate('whoosh', 250)) return;
      noise({ f: 400, to: 2600, q: 0.6, v: 0.04, dur: 0.35, a: 0.12, wet: 0.3 });
    },
    tock: function () {
      if (!ready()) return;
      tone({ f: 1567.98, type: 'sine', v: 0.03, dur: 0.06, a: 0.001 });
    },
    copy: function () {
      if (!ready() || !gate('copy', 120)) return;
      tone({ f: 1046.5, type: 'sine', v: 0.06, dur: 0.12, a: 0.002 });
      tone({ f: 1568, type: 'sine', v: 0.05, dur: 0.2, at: 0.06, a: 0.002, wet: 0.3 });
    }
  };

  window.Sound = S;
})();
