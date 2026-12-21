/* Prisma Shell, landing. Sem dependências. */
(function () {
  'use strict';

  /* ---------- base ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const root = document.documentElement;
  const body = document.body;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const noop = function () {};
  const S = window.Sound || { on: false, set: noop, onChange: noop, unlock: noop, tick: noop, hover: noop, click: noop, type: noop, open: noop, close: noop, pop: noop, chime: noop, ask: noop, success: noop, deny: noop, toggle: noop, accent: noop, boot: noop, down: noop, up: noop, whoosh: noop, tock: noop, copy: noop };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* modo privado */ } }
  };
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const icon = (name) => {
    const ns = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(ns, 'svg');
    const u = document.createElementNS(ns, 'use');
    u.setAttribute('href', '#i-' + name);
    s.appendChild(u);
    s.setAttribute('aria-hidden', 'true');
    return s;
  };
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const fmtNum = (v, max) => Number(v).toLocaleString('pt-BR', { maximumFractionDigits: max == null ? 8 : max });
  let revealReady = false, revealWanted = false;

  /* ---------- toast da página ---------- */
  const toastEl = $('#toast');
  let toastT = 0;
  function toast(t) {
    toastEl.textContent = t;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('on'), 2400);
  }

  /* ---------- cor de destaque ---------- */
  const PRESETS = [
    ['Violeta', '7C4DFF'], ['Azul', '3D7BFF'], ['Ciano', '1FB6C9'], ['Verde', '2FBF71'],
    ['Âmbar', 'F5A524'], ['Laranja', 'FF6A3D'], ['Rosa', 'FF4D8D'], ['Grafite', 'C9C4D6']
  ];
  const parseHex = (h) => {
    h = String(h || '').replace(/[^0-9a-f]/gi, '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    return h.length === 6 ? parseInt(h, 16) : -1;
  };
  const rgb = (n) => [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const toHex = (c) => '#' + c.map((v) => ('0' + Math.round(clamp(v, 0, 255)).toString(16)).slice(-2)).join('').toUpperCase();
  const mix = (c, t, k) => c.map((v, i) => v + (t[i] - v) * k);
  function hsl(c) {
    const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    let h = 0, s = 0;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  }
  function fromHsl(h, s, l) {
    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return [f(0) * 255, f(8) * 255, f(4) * 255];
  }
  const lum = (c) => {
    const ch = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  };

  const swWrap = $('#swatches');
  const hexIn = $('#hex');
  let accentHex = '7C4DFF';

  function setAccent(hex, opt) {
    opt = opt || {};
    const n = parseHex(hex);
    if (n < 0) return;
    const c = rgb(n), W = [255, 255, 255], K = [0, 0, 0];
    const a = toHex(c);
    root.style.setProperty('--accent', a);
    root.style.setProperty('--accent-light', toHex(mix(c, W, 0.22)));
    root.style.setProperty('--accent-soft', toHex(mix(c, W, 0.45)));
    root.style.setProperty('--accent-deep', toHex(mix(c, K, 0.53)));
    root.style.setProperty('--accent-ink', lum(c) > 0.5 ? '#0E0D14' : '#FFFFFF');
    const hs = hsl(c);
    root.style.setProperty('--wall-filter', hs[1] < 0.22 ? 'saturate(.08) brightness(.95)' : 'hue-rotate(' + Math.round(hs[0] - 256) + 'deg)');
    accentHex = a.slice(1);
    $$('.swatch', swWrap).forEach((s) => s.setAttribute('aria-checked', s.dataset.hex === accentHex ? 'true' : 'false'));
    if (hexIn && document.activeElement !== hexIn) hexIn.value = accentHex;
    const ramp = { accent: a, light: toHex(mix(c, W, 0.22)), soft: toHex(mix(c, W, 0.45)) };
    $$('[data-hex]').forEach((d) => { d.textContent = ramp[d.dataset.hex]; });
    if (opt.save !== false) store.set('prisma-accent', accentHex);
    if (opt.sound) S.accent(hs[0]);
  }

  PRESETS.forEach((p) => {
    const b = el('button', 'swatch');
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-label', p[0]);
    b.dataset.hex = p[1];
    b.dataset.quiet = '1';
    b.style.setProperty('--c', '#' + p[1]);
    b.appendChild(el('span', 'tipx', p[0]));
    b.addEventListener('click', () => setAccent(p[1], { sound: true }));
    swWrap.appendChild(b);
  });

  const saved = parseHex(store.get('prisma-accent')) >= 0 ? store.get('prisma-accent') : '7C4DFF';
  setAccent(saved, { save: false });

  let hexT = 0;
  hexIn.addEventListener('input', () => {
    clearTimeout(hexT);
    hexT = setTimeout(() => {
      const v = hexIn.value.replace(/[^0-9a-f]/gi, '');
      if (v.length === 6) setAccent(v, { sound: true });
    }, 160);
  });
  hexIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') hexIn.blur(); else if (e.key.length === 1) S.type(); });
  hexIn.addEventListener('blur', () => { hexIn.value = accentHex; });

  $('#dice').addEventListener('click', () => {
    const c = fromHsl(Math.random() * 360, 0.62 + Math.random() * 0.3, 0.52 + Math.random() * 0.12);
    setAccent(toHex(c), { sound: true });
  });
  $('#dice').dataset.quiet = '1';

  function nextPreset() {
    let i = PRESETS.findIndex((p) => p[1] === accentHex);
    i = (i + 1) % PRESETS.length;
    setAccent(PRESETS[i][1], { sound: true });
    return PRESETS[i][0];
  }

  /* ---------- som: botão, atalhos e sons gerais ---------- */
  const snd = $('#snd');
  function syncSnd(v) {
    snd.setAttribute('aria-pressed', v ? 'true' : 'false');
    snd.title = v ? 'Som ligado (M)' : 'Som desligado (M)';
  }
  syncSnd(S.on);
  S.onChange(syncSnd);
  snd.dataset.quiet = '1';
  snd.addEventListener('click', () => {
    const v = !S.on;
    S.set(v);
    if (v) setTimeout(() => S.toggle(true), 60);
    toast(v ? 'Som ligado. Aperte M para desligar.' : 'Som desligado.');
  });

  document.addEventListener('pointerdown', () => S.unlock(), { passive: true });
  document.addEventListener('keydown', () => S.unlock());

  let lastHover = null;
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const t = e.target.closest('a, button, [role="button"], .swatch');
    if (t === lastHover) return;
    lastHover = t;
    if (t && !t.closest('#dock')) S.hover();
  });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('a, button');
    if (!t || t.closest('[data-quiet]')) return;
    S.click();
  }, true);

  /* ---------- ligar ---------- */
  const gateEl = $('#gate');
  const screen = $('#screen');
  const desk = $('#desk');
  let deskStarted = false;

  function introDone() {
    const was = body.classList.contains('booting');
    body.classList.remove('booting');
    if (was && typeof startReveal === 'function') startReveal();
  }
  function powerOn(withSound) {
    if (withSound) { S.set(true); S.boot(); } else S.set(false);
    store.set('prisma-seen', '1');
    gateEl.classList.add('off');
    setTimeout(() => { screen.classList.remove('off'); screen.classList.add('boot'); }, 520);
    setTimeout(() => { introDone(); window.scrollTo(0, 0); }, 900);
    setTimeout(startDesk, 1500);
    setTimeout(() => { gateEl.remove(); screen.classList.remove('boot'); }, 2200);
  }
  $('#power').dataset.quiet = '1';
  $('#gate-skip').dataset.quiet = '1';
  if (store.get('prisma-seen') === '1' || reduced) {
    body.classList.add('pre');
    introDone();
    requestAnimationFrame(() => requestAnimationFrame(() => body.classList.remove('pre')));
    setTimeout(startDesk, 400);
  } else {
    screen.classList.add('off');
    $('#power').addEventListener('click', () => powerOn(true));
    $('#gate-skip').addEventListener('click', () => powerOn(false));
    setTimeout(() => { try { $('#power').focus({ preventScroll: true }); } catch (e) { /* ok */ } }, 50);
  }

  /* ---------- topo: progresso, fundo e seção atual ---------- */
  const top = $('#top');
  const prog = $('#progress');
  const stage = $('.stage3d');
  let scrollQueued = false;
  function onScroll() {
    scrollQueued = false;
    const y = window.scrollY;
    const max = root.scrollHeight - innerHeight;
    top.classList.toggle('solid', y > 16);
    prog.style.setProperty('--sp', max > 0 ? (y / max).toFixed(4) : '0');
    if (!reduced) {
      const r = stage.getBoundingClientRect();
      let p = clamp((innerHeight - r.top) / (innerHeight * 0.8) - 0.3, 0, 1);
      p = 1 - (1 - p) * (1 - p);
      screen.style.setProperty('--p', p.toFixed(3));
    }
  }
  window.addEventListener('scroll', () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  const navLinks = $$('.top-nav a');
  const navIO = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navLinks.forEach((a) => { const s = $(a.getAttribute('href')); if (s) navIO.observe(s); });

  /* ---------- desktop em escala ---------- */
  function fit() { desk.style.setProperty('--k', (screen.clientWidth / 1440).toFixed(5)); }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(screen);
  else window.addEventListener('resize', fit);
  fit();

  let heroVisible = true;
  new IntersectionObserver((es) => { heroVisible = es[es.length - 1].isIntersecting; }, { threshold: 0.25 }).observe(screen);

  let lastDeskAct = 0;
  desk.addEventListener('pointermove', () => { lastDeskAct = Date.now(); }, { passive: true });

  /* ---------- relógios ---------- */
  const F = {
    time: new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    wkS: new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }),
    wkL: new Intl.DateTimeFormat('pt-BR', { weekday: 'long' }),
    monY: new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }),
    monS: new Intl.DateTimeFormat('pt-BR', { month: 'short' }),
    full: new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
  };
  const tzF = {};
  const tzTime = (tz, d) => {
    try {
      if (!tzF[tz]) tzF[tz] = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: tz });
      return tzF[tz].format(d);
    } catch (e) { return '--:--'; }
  };
  const pad = (n) => (n < 10 ? '0' : '') + n;
  const txt = (sel, v) => { const n = $(sel); if (n && n.textContent !== v) n.textContent = v; };
  let cdDays = 0;

  function clocks() {
    const d = new Date();
    const h = d.getHours();
    txt('#h-greet', h >= 5 && h < 12 ? 'Bom dia' : h >= 12 && h < 18 ? 'Boa tarde' : 'Boa noite');
    const wkS = F.wkS.format(d);
    txt('#h-day', d.getDate() + ' ' + wkS.toUpperCase());
    txt('#h-time', F.time.format(d));
    txt('#h-month', F.monY.format(d));
    txt('#d-wm', F.wkL.format(d).split('-')[0]);
    txt('#dk-time', F.time.format(d));
    txt('#dk-date', wkS + ', ' + d.getDate() + ' ' + F.monS.format(d));
    const wc = $('#wg-clock');
    if (wc) wc.innerHTML = F.time.format(d) + '<small>:' + pad(d.getSeconds()) + '</small>';
    const full = F.full.format(d);
    txt('#wg-date', full.charAt(0).toUpperCase() + full.slice(1));
    $$('[data-tz]').forEach((n) => { const v = tzTime(n.dataset.tz, d); if (n.textContent !== v) n.textContent = v; });
    const ny = new Date(d.getFullYear() + 1, 0, 1);
    let diff = Math.max(0, Math.floor((ny - d) / 1000));
    cdDays = Math.floor(diff / 86400); diff -= cdDays * 86400;
    const cd = $('#cd-days');
    if (cd) cd.innerHTML = cdDays + '<small> ' + (cdDays === 1 ? 'dia' : 'dias') + '</small>';
    txt('#cd-rest', pad(Math.floor(diff / 3600)) + ':' + pad(Math.floor((diff % 3600) / 60)) + ':' + pad(diff % 60));
  }

  /* ---------- números do sistema ---------- */
  const sys = { cpu: 12, ram: 58, gpu: 8 };
  const net = { down: [], up: [], d: 2.4, u: 180 };
  for (let i = 0; i < 48; i++) { net.down.push(1 + Math.random() * 3); }
  function sysStep() {
    sys.cpu = clamp(sys.cpu + (Math.random() - 0.48) * 12, 4, 46);
    sys.ram = clamp(sys.ram + (Math.random() - 0.5) * 2.4, 52, 66);
    sys.gpu = clamp(sys.gpu + (Math.random() - 0.5) * 8, 3, 28);
    ['cpu', 'ram', 'gpu'].forEach((k) => {
      const v = Math.round(sys[k]);
      $$('[data-bar="' + k + '"]').forEach((b) => b.style.setProperty('--v', v + '%'));
      $$('[data-sys="' + k + '"]').forEach((t) => { t.textContent = k.toUpperCase() + ' ' + v + '%'; });
      $$('[data-sys="' + k + '2"]').forEach((t) => { t.textContent = v + '%'; });
    });
    net.d = clamp(net.d + (Math.random() - 0.5) * 2.2, 0.3, 9.5);
    net.u = clamp(net.u + (Math.random() - 0.5) * 140, 18, 900);
    net.down.push(net.d); net.down.shift();
    txt('#net-down', fmtNum(net.d, 1));
    txt('#net-up', String(Math.round(net.u)));
    const sp = $('#spark');
    if (sp) {
      const n = net.down.length, mx = 10;
      let dl = '';
      net.down.forEach((v, i) => {
        const x = (i / (n - 1)) * 300, y = 58 - (v / mx) * 50;
        dl += (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1);
      });
      $('.spark-l', sp).setAttribute('d', dl);
      $('.spark-a', sp).setAttribute('d', dl + 'L300,60L0,60Z');
    }
  }

  /* ---------- Ilha ---------- */
  function makeIsland(node) {
    const q = (s) => node.querySelector(s);
    const api = {
      node,
      base: 'idle',
      timer: 0,
      get mode() { return node.dataset.mode; },
      set(m) {
        node.dataset.mode = m;
        if (m !== 'toast') node.classList.remove('has-btns');
      },
      back() { clearTimeout(api.timer); api.set(api.base); },
      agent(name, detail) {
        clearTimeout(api.timer);
        q('[data-ag="name"]').textContent = name;
        q('[data-ag="detail"]').textContent = detail || 'trabalhando…';
        api.set('agent');
      },
      toast(o) {
        clearTimeout(api.timer);
        q('[data-t="title"]').textContent = o.title;
        q('[data-t="sub"]').textContent = o.sub || '';
        const ic = q('.t-ic');
        ic.classList.toggle('warn', !!o.warn);
        ic.textContent = '';
        ic.appendChild(icon(o.icon || 'check'));
        const bt = q('[data-t="btns"]');
        bt.textContent = '';
        (o.btns || []).forEach((b) => {
          const x = el('button', b.go ? 'go' : '', b.t);
          x.type = 'button';
          x.dataset.quiet = '1';
          x.addEventListener('click', (e) => { e.stopPropagation(); if (b.fn) b.fn(); });
          bt.appendChild(x);
        });
        node.classList.toggle('has-btns', !!(o.btns && o.btns.length));
        api.set('toast');
        if (o.sound !== false) { if (o.warn) S.ask(); else S.chime(); }
        if (o.ms) api.timer = setTimeout(() => api.back(), o.ms);
      }
    };
    return api;
  }

  const isl = makeIsland($('#island'));
  const islNode = isl.node;
  let playing = true;
  const TRACKS = [['Noite em Kyoto', 'Lo-fi para codar'], ['Chuva no terminal', 'Foco profundo'], ['Ondas de 8 bits', 'Trilha para jogar']];
  let track = 0, trackPos = 0.3;

  function setTrack(i) {
    track = (i + TRACKS.length) % TRACKS.length;
    trackPos = 0;
    $$('.live-t b, .np-t b', islNode).forEach((b) => { b.textContent = TRACKS[track][0]; });
    $$('.live-t em, .np-t em', islNode).forEach((b) => { b.textContent = TRACKS[track][1]; });
    $$('[data-media="t"]').forEach((b) => { b.textContent = TRACKS[track][0]; });
    $$('[data-media="a"]').forEach((b) => { b.textContent = TRACKS[track][1]; });
  }
  function setPlaying(v) {
    playing = v;
    isl.base = v ? 'live' : 'idle';
    $$('[data-np="play"], [data-mw="play"]').forEach((play) => {
      play.textContent = '';
      play.appendChild(icon(v ? 'pause' : 'play'));
    });
    $('.dock [data-act="music"]').classList.toggle('run', v);
    if (isl.mode === 'live' || isl.mode === 'idle') isl.back();
  }

  function expand() {
    if (isl.mode === 'exp') return;
    clearTimeout(isl.timer);
    isl.set('exp');
    S.open();
  }
  function collapse() {
    if (isl.mode !== 'exp') return;
    isl.back();
    S.close();
  }
  islNode.addEventListener('click', (e) => {
    if (isl.mode === 'exp') return;
    if (e.target.closest('.t-btns')) return;
    expand();
  });
  islNode.addEventListener('keydown', (e) => {
    if (e.target !== islNode) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (isl.mode === 'exp') collapse(); else expand(); }
  });
  $('.ex-close', islNode).dataset.quiet = '1';
  $('.ex-close', islNode).addEventListener('click', (e) => { e.stopPropagation(); collapse(); });
  $$('.ex-tab', islNode).forEach((t) => t.addEventListener('click', () => {
    $$('.ex-tab', islNode).forEach((x) => x.classList.toggle('on', x === t));
    $$('.ex-pane', islNode).forEach((p) => p.classList.toggle('on', p.dataset.pane === t.dataset.tab));
  }));
  $('[data-np="play"]', islNode).dataset.quiet = '1';
  $$('[data-np]', islNode).forEach((b) => b.addEventListener('click', () => {
    const a = b.dataset.np;
    if (a === 'play') { setPlaying(!playing); S.toggle(playing); }
    else { setTrack(track + (a === 'next' ? 1 : -1)); if (!playing) setPlaying(true); }
  }));
  $$('[data-mw]').forEach((b) => b.addEventListener('click', () => {
    const a = b.dataset.mw;
    if (a === 'play') { setPlaying(!playing); S.toggle(playing); }
    else { setTrack(track + (a === 'next' ? 1 : -1)); if (!playing) setPlaying(true); S.tick(a === 'next' ? 3 : 1); }
  }));
  $('[data-mw="play"]').dataset.quiet = '1';
  $$('[data-q]', islNode).forEach((b) => b.addEventListener('click', () => {
    const a = b.dataset.q;
    collapse();
    if (a === 'search') setTimeout(() => openSearch(''), 250);
    else if (a === 'game') setTimeout(() => goGame(), 250);
    else if (a === 'term') setTimeout(() => $('#agentes').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }), 250);
  }));
  desk.addEventListener('pointerdown', (e) => {
    if (isl.mode === 'exp' && !e.target.closest('#island')) collapse();
  });

  function claudeDone(sub) {
    isl.toast({ title: 'Claude terminou', sub: sub, ms: 4600, sound: false });
    S.success();
  }
  const NOTES = [
    () => isl.toast({ title: 'Build terminou', sub: 'npm run build · 1 min 34 s', ms: 4800 }),
    () => isl.toast({
      warn: true, icon: 'prompt', title: 'Claude quer rodar npm test', sub: 'orbit-api · responda aqui mesmo', ms: 12000,
      btns: [
        { t: 'Negar', fn: () => { S.deny(); isl.toast({ icon: 'x', warn: true, title: 'Pedido negado', sub: 'O Claude espera a sua próxima instrução', ms: 3400, sound: false }); } },
        { t: 'Permitir', go: true, fn: () => { isl.agent('Claude Code · orbit-api', 'rodando testes…'); S.pop(); isl.timer = setTimeout(() => claudeDone('12 testes passando · 38 s'), 2600); } }
      ]
    }),
    () => isl.toast({ title: 'Codex terminou', sub: 'game-jam · sistema de inventário pronto', ms: 4800 }),
    () => { isl.agent('Gemini CLI', 'rodando no terminal'); isl.timer = setTimeout(() => isl.back(), 4400); }
  ];
  let noteI = 0;
  function cycle() {
    if (!deskStarted || !heroVisible || document.hidden || searchOpen) return;
    if (isl.mode !== isl.base) return;
    if (Date.now() - lastDeskAct < 3500) return;
    NOTES[noteI++ % NOTES.length]();
  }

  /* ---------- Home ---------- */
  const nameEl = $('#h-name');
  const savedName = store.get('prisma-name');
  if (savedName) nameEl.textContent = savedName;
  function editName() {
    if (nameEl.isContentEditable) return;
    nameEl.contentEditable = 'true';
    nameEl.focus();
    const r = document.createRange();
    r.selectNodeContents(nameEl);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
  }
  nameEl.addEventListener('click', editName);
  nameEl.addEventListener('keydown', (e) => {
    if (!nameEl.isContentEditable) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); editName(); }
      return;
    }
    if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); nameEl.blur(); return; }
    if (e.key.length === 1) {
      S.type();
      if (nameEl.textContent.length >= 18) e.preventDefault();
    }
  });
  nameEl.addEventListener('blur', () => {
    nameEl.contentEditable = 'false';
    const v = nameEl.textContent.replace(/\s+/g, ' ').trim().slice(0, 18);
    nameEl.textContent = v || 'você';
    if (v && v !== 'você') { store.set('prisma-name', v); S.pop(); }
  });

  function countUp() {
    $$('[data-count]', desk).forEach((n) => {
      const to = parseFloat(n.dataset.count);
      const dec = String(n.dataset.count).indexOf('.') >= 0 ? 1 : 0;
      const t0 = performance.now(), dur = 1400;
      const step = (t) => {
        const k = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3);
        n.textContent = fmtNum(to * e, dec).replace(/^(\d+)$/, '$1');
        if (dec && k < 1) n.textContent = (to * e).toFixed(1).replace('.', ',');
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  // calculadora segura, sem eval
  function calc(src) {
    const s = String(src).replace(/\s+/g, '').replace(/,/g, '.').replace(/[x×]/g, '*').replace(/÷/g, '/');
    if (!/^[\d.+\-*/%^()]+$/.test(s) || !/\d/.test(s) || !/[+\-*/%^]/.test(s) || s.length > 80) return null;
    let i = 0;
    const factor = () => {
      if (s[i] === '(') { i++; const v = expr(); if (s[i] !== ')') throw 0; i++; return post(v); }
      if (s[i] === '-') { i++; return -factor(); }
      if (s[i] === '+') { i++; return factor(); }
      const m = /^\d*\.?\d+/.exec(s.slice(i));
      if (!m) throw 0;
      i += m[0].length;
      return post(parseFloat(m[0]));
    };
    const post = (v) => { while (s[i] === '%') { i++; v /= 100; } return v; };
    const power = () => { const b = factor(); if (s[i] === '^') { i++; return Math.pow(b, power()); } return b; };
    const term = () => {
      let v = power();
      while (s[i] === '*' || s[i] === '/') { const op = s[i++]; const r = power(); v = op === '*' ? v * r : v / r; }
      return v;
    };
    function expr() {
      let v = term();
      while (s[i] === '+' || s[i] === '-') { const op = s[i++]; const r = term(); v = op === '+' ? v + r : v - r; }
      return v;
    }
    try {
      const v = expr();
      if (i !== s.length || !isFinite(v)) return null;
      return Number(v.toFixed(10));
    } catch (e) { return null; }
  }

  const APPS = [
    { n: 'VS Code', ic: 'code', k: 'App', dock: 3 },
    { n: 'Terminal', ic: 'term', k: 'App', dock: 4 },
    { n: 'Explorador de Arquivos', ic: 'folder', k: 'App', dock: 1 },
    { n: 'Navegador', ic: 'globe', k: 'App', dock: 2 },
    { n: 'Biblioteca de jogos', ic: 'pad', k: 'Jogos', dock: 5 },
    { n: 'Chat', ic: 'chat', k: 'App', dock: 6 },
    { n: 'Música', ic: 'music', k: 'App', dock: 7 },
    { n: 'Ajustes do Prisma', ic: 'gear', k: 'Prisma', dock: 8 },
    { n: 'orbit-api', ic: 'folder', k: 'Pasta em D:\\dev' },
    { n: 'notas-da-sprint.md', ic: 'note', k: 'Arquivo' },
    { n: 'build.cmd', ic: 'term', k: 'Arquivo' }
  ];
  const findApps = (q) => { const n = norm(q); return n ? APPS.filter((a) => norm(a.n).indexOf(n) >= 0) : []; };

  const hForm = $('#h-form'), hq = $('#h-q'), hAct = $('#h-act');
  function preview() {
    const v = hq.value.trim();
    let t = '';
    if (v) {
      const c = calc(v);
      if (c !== null) t = '= ' + fmtNum(c);
      else if (v[0] === '>') t = '↵ rodar comando';
      else if (findApps(v).length) t = '↵ abrir ' + findApps(v)[0].n;
      else t = '↵ perguntar ao Claude';
    }
    hAct.textContent = t;
  }
  hq.addEventListener('input', preview);
  hq.addEventListener('keydown', (e) => { if (e.key.length === 1 || e.key === 'Backspace') S.type(); });
  hForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = hq.value.trim();
    if (!v) { hq.focus(); return; }
    const c = calc(v);
    if (c !== null) { hAct.textContent = '= ' + fmtNum(c); S.pop(); return; }
    hq.value = '';
    hAct.textContent = '';
    if (v[0] === '>') {
      const cmd = v.slice(1).trim() || 'npm run build';
      isl.agent('Terminal', cmd.length > 26 ? cmd.slice(0, 25) + '…' : cmd);
      S.open();
      isl.timer = setTimeout(() => isl.toast({ title: 'Comando terminou', sub: cmd + ' · 1,6 s', ms: 3800 }), 1700);
      return;
    }
    const apps = findApps(v);
    if (apps.length) { launch(apps[0]); return; }
    openSearch(v, true);
  });
  $('.h-send').dataset.quiet = '1';

  /* ---------- Dock ---------- */
  const dock = $('#dock');
  const tip = $('#dtip');
  const dItems = $$('.di', dock);
  dItems.forEach((it) => { it.dataset.quiet = '1'; it.setAttribute('aria-label', it.dataset.label); });

  function restCenters() {
    const GAP = 6, PAD = 9;
    let x = PAD, first = true;
    const map = new Map();
    Array.prototype.forEach.call(dock.children, (ch) => {
      if (ch === tip) return;
      if (!first) x += GAP;
      first = false;
      let w = 9;
      if (ch.classList.contains('di')) w = ch.classList.contains('wide') ? 96 : 52;
      if (ch.classList.contains('di')) map.set(ch, x + w / 2);
      x += w;
    });
    const total = x + PAD, left = 720 - total / 2;
    map.forEach((v, k) => map.set(k, v + left));
    return map;
  }
  const centers = restCenters();
  let near = null;

  function magnify(e) {
    if (e.pointerType !== 'mouse' || reduced) return;
    const r = screen.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 1440;
    let best = null, bd = 1e9;
    dItems.forEach((it) => {
      const d = x - centers.get(it);
      const s = 1 + 0.6 * Math.exp(-(d * d) / (2 * 64 * 64));
      it.style.setProperty('--s', s.toFixed(3));
      if (Math.abs(d) < bd) { bd = Math.abs(d); best = it; }
    });
    if (best !== near) {
      near = best;
      if (near) S.tick(+near.dataset.n);
    }
    showTip(near);
  }
  function showTip(it) {
    if (!it) { tip.classList.remove('on'); return; }
    requestAnimationFrame(() => {
      const dr = dock.getBoundingClientRect(), ir = it.getBoundingClientRect();
      const k = dock.offsetWidth / dr.width;
      tip.textContent = it.dataset.label;
      tip.style.setProperty('--tx', ((ir.left + ir.width / 2 - dr.left) * k).toFixed(1) + 'px');
      tip.classList.add('on');
    });
  }
  dock.addEventListener('pointermove', magnify);
  dock.addEventListener('pointerleave', () => {
    dItems.forEach((it) => it.style.setProperty('--s', '1'));
    near = null;
    tip.classList.remove('on');
  });
  dItems.forEach((it) => {
    it.addEventListener('focus', () => showTip(it));
    it.addEventListener('blur', () => tip.classList.remove('on'));
    it.addEventListener('click', () => dockAct(it));
  });

  function bounce(it) {
    it.classList.remove('bounce');
    void it.offsetWidth;
    it.classList.add('bounce');
    setTimeout(() => it.classList.remove('bounce'), 800);
  }
  function launch(app) {
    const it = app.dock != null ? $('.di[data-n="' + app.dock + '"]', dock) : null;
    if (it) { dockAct(it); return; }
    S.open();
    isl.toast({ title: app.n, sub: 'Aberto · ' + app.k, icon: app.ic, ms: 2600, sound: false });
  }
  function dockAct(it) {
    const a = it.dataset.act;
    S.tick(+it.dataset.n);
    switch (a) {
      case 'hub':
        bounce(it);
        isl.toast({ title: 'Prisma Hub', sub: 'Ferramentas de dev e de jogos em um clique', icon: 'download', ms: 3400 });
        break;
      case 'open':
        bounce(it);
        setTimeout(() => { it.classList.add('run'); S.pop(); }, 700);
        break;
      case 'agents':
        bounce(it);
        it.classList.add('run');
        isl.agent('Claude Code · orbit-api', 'trabalhando…');
        isl.timer = setTimeout(() => claudeDone('Adicionei testes ao módulo de sessão'), 3400);
        break;
      case 'game':
        bounce(it);
        setTimeout(goGame, 300);
        break;
      case 'music':
        setPlaying(!playing);
        if (playing) isl.toast({ title: 'Tocando agora', sub: TRACKS[track][0] + ' · ' + TRACKS[track][1], icon: 'music', ms: 2600, sound: false });
        S.toggle(playing);
        break;
      case 'color': {
        const name = nextPreset();
        isl.toast({ title: 'Cor de destaque', sub: name + '. O shell inteiro muda junto.', icon: 'eye', ms: 2600, sound: false });
        break;
      }
      case 'clock':
        $$('.ex-tab', islNode)[0].click();
        expand();
        break;
      case 'search':
        if (searchOpen) closeSearch(); else openSearch('');
        break;
      case 'trash':
        S.whoosh();
        isl.toast({ title: 'Lixeira vazia', sub: 'Nada para jogar fora hoje', icon: 'trash', ms: 2400, sound: false });
        break;
    }
  }

  /* ---------- busca ---------- */
  const search = $('#search'), sIn = $('#s-q'), sBody = $('#s-body'), sFoot = $('#s-foot');
  const FOOT = '↵ abrir      Ctrl+↵ continuar no terminal      esc fechar';
  let searchOpen = false, results = [], sel = 0, streamTok = 0;

  function openSearch(q, ask) {
    const go = () => {
      searchOpen = true;
      search.classList.add('on');
      search.setAttribute('aria-hidden', 'false');
      desk.classList.add('searching');
      sIn.value = q || '';
      try { sIn.focus({ preventScroll: true }); } catch (e) { sIn.focus(); }
      S.open();
      if (ask && q) answer(q); else render();
    };
    const r = screen.getBoundingClientRect();
    if (r.top < -r.height * 0.3 || r.bottom > innerHeight + r.height * 0.3) {
      screen.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      setTimeout(go, reduced ? 0 : 520);
    } else go();
  }
  function closeSearch() {
    if (!searchOpen) return;
    searchOpen = false;
    streamTok++;
    search.classList.remove('on');
    search.setAttribute('aria-hidden', 'true');
    desk.classList.remove('searching');
    sIn.blur();
    S.close();
  }

  function render() {
    streamTok++;
    sFoot.textContent = FOOT;
    const q = sIn.value.trim();
    results = [];
    const c = q ? calc(q) : null;
    if (c !== null) results.push({ lab: '= ' + fmtNum(c), kind: 'Calculadora', ic: 'plus', run: () => { navigator.clipboard && navigator.clipboard.writeText(String(c)).catch(noop); S.copy(); toast('Resultado copiado: ' + fmtNum(c)); } });
    const apps = q ? findApps(q).slice(0, 6) : APPS.slice(0, 5);
    apps.forEach((a) => results.push({ lab: a.n, kind: a.k, ic: a.ic, run: () => { closeSearch(); setTimeout(() => launch(a), 200); } }));
    if (q && c === null) results.push({ lab: 'Perguntar ao Claude: ' + q, kind: '↵', ic: 'chat', run: () => answer(q) });
    sel = 0;
    sBody.textContent = '';
    if (!q) sBody.appendChild(el('p', 's-sec', 'Sugestões'));
    results.forEach((r, i) => {
      const b = el('button', 's-res' + (i === sel ? ' sel' : ''));
      b.type = 'button';
      b.dataset.quiet = '1';
      const t = el('span', 'tile');
      t.appendChild(icon(r.ic));
      b.appendChild(t);
      b.appendChild(el('span', 's-lab', r.lab));
      b.appendChild(el('span', 's-kind', r.kind));
      b.addEventListener('pointerenter', () => setSel(i));
      b.addEventListener('click', () => { S.click(); r.run(); });
      sBody.appendChild(b);
    });
  }
  function setSel(i) {
    sel = clamp(i, 0, results.length - 1);
    $$('.s-res', sBody).forEach((b, j) => b.classList.toggle('sel', j === sel));
  }

  sIn.addEventListener('input', render);
  sIn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setSel(sel + (e.key === 'ArrowDown' ? 1 : -1));
      S.tick(sel);
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSearch(); return; }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) { toast('No Prisma, Ctrl+Enter abre a conversa no terminal.'); S.pop(); return; }
      const r = results[sel];
      if (r) { S.click(); r.run(); }
      return;
    }
    if (e.key.length === 1 || e.key === 'Backspace') S.type();
  });
  desk.addEventListener('pointerdown', (e) => {
    if (!searchOpen) return;
    if (e.target.closest('#search') || e.target.closest('[data-act="search"]') || e.target.closest('#h-form')) return;
    closeSearch();
  });

  function answerFor(q) {
    const n = norm(q);
    if (/prisma|o que e|shell|dock|ilha/.test(n)) return [
      { p: [['t', 'O Prisma Shell troca a barra de tarefas do Windows 10 por um Dock, põe a busca no centro da tela e coloca uma Ilha no topo que acompanha música, avisos e os seus agentes de IA.']] },
      { p: [['t', 'É grátis, de código aberto e desfaz tudo ao desinstalar. Para testar sem trocar a barra, rode '], ['c', 'PrismaShell.exe --preview'], ['t', '.']] }
    ];
    if (/git|commit|desfaz/.test(n)) return [
      { p: [['t', 'Para desfazer o último commit e manter as mudanças nos arquivos:']] },
      { pre: 'git reset --soft HEAD~1' },
      { p: [['t', 'Se o commit já foi para o remoto, prefira '], ['c', 'git revert HEAD'], ['t', '. Ele cria um commit novo e não reescreve o histórico.']] }
    ];
    if (/porta|port|3000|localhost/.test(n)) return [
      { p: [['t', 'Para ver o que está usando a porta 3000 no Windows:']] },
      { pre: 'netstat -ano | findstr :3000\ntaskkill /PID <pid> /F' },
      { p: [['t', 'O último número da linha do '], ['c', 'netstat'], ['t', ' é o PID do processo.']] }
    ];
    if (/python|lista|ordena|sort/.test(n)) return [
      { p: [['t', 'Para ordenar uma lista de dicionários por um campo em Python:']] },
      { pre: 'jogos.sort(key=lambda j: j["nota"], reverse=True)' },
      { p: [['t', 'Use '], ['c', 'sorted(jogos, key=...)'], ['t', ' se quiser uma lista nova e manter a original.']] }
    ];
    return [
      { p: [['t', 'Esta resposta é de exemplo, para você ver como fica. No Prisma Shell, a busca manda a pergunta para a IA que você escolher: Claude Code, Codex, Gemini, Copilot, Qwen ou Ollama.']] },
      { p: [['t', 'A resposta chega aqui, com Markdown e código. Para seguir a conversa no terminal, aperte '], ['c', 'Ctrl+Enter'], ['t', '.']] }
    ];
  }

  async function answer(q) {
    const tok = ++streamTok;
    sBody.textContent = '';
    sFoot.textContent = 'Resposta de exemplo. No Prisma, quem responde é a IA que você escolher.';
    const box = el('div', 's-ans');
    const who = el('div', 's-who');
    who.appendChild(icon('cube'));
    who.appendChild(el('span', '', 'Claude'));
    box.appendChild(who);
    sBody.appendChild(box);
    const caret = el('span', 'caret');
    box.appendChild(caret);
    S.ask();
    try {
      await wait(520);
      for (const b of answerFor(q)) {
        if (tok !== streamTok) return;
        box.appendChild(caret);
        if (b.pre) {
          const pre = el('pre'), code = el('code');
          pre.appendChild(code);
          box.insertBefore(pre, caret);
          await typeInto(code, b.pre, tok, caret);
        } else {
          const p = el('p');
          box.insertBefore(p, caret);
          for (const part of b.p) {
            const node = part[0] === 'c' ? el('code') : document.createTextNode('');
            p.appendChild(node);
            await typeInto(node, part[1], tok, caret);
          }
        }
      }
      if (tok === streamTok) { caret.remove(); S.tock(); }
    } catch (e) { /* cancelado */ }
  }
  async function typeInto(node, text, tok, caret) {
    let i = 0;
    const host = node.nodeType === 3 ? node.parentNode : node;
    while (i < text.length) {
      if (tok !== streamTok) throw 0;
      i += 2 + ((Math.random() * 4) | 0);
      node.textContent = text.slice(0, i);
      if (node.nodeType === 3) host.appendChild(caret); else node.parentNode.insertBefore(caret, node.nextSibling);
      if (Math.random() < 0.3) S.tock();
      sBody.scrollTop = sBody.scrollHeight;
      await wait(18);
    }
  }

  /* ---------- atalhos ---------- */
  document.addEventListener('keydown', (e) => {
    if (body.classList.contains('booting')) return;
    const t = e.target;
    const typing = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
    if (e.key === 'Escape') {
      if (game) setGame(false);
      else if (searchOpen) closeSearch();
      else if (isl.mode === 'exp') collapse();
      return;
    }
    if (typing) return;
    if (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      openSearch('');
    } else if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      snd.click();
    }
  });

  /* ---------- agentes ---------- */
  const term = $('#term');
  const agIsl = makeIsland($('#ag-island'));
  const agGo = $('#ag-go');
  const agNote = $('#ag-note');
  const PROMPT = 'PS D:\\dev\\orbit-api> ';
  const TOOLS = {
    claude: {
      name: 'Claude Code', who: 'Claude', hooks: true,
      cmd: 'claude "escreva testes para o módulo de sessão"',
      steps: [['t-tool', 'Read src/auth/session.ts'], ['t-tool', 'Read src/auth/token.ts'], ['t-dim', '  A sessão expira pelo relógio do servidor. Falta cobrir o refresh.'], ['t-tool', 'Write src/auth/session.test.ts  (+64 linhas)']],
      perm: 'npm test',
      pass: ['PASS  src/auth/session.test.ts', 'Tests:  12 passed, 12 total'],
      done: '12 testes passando · 41 s'
    },
    codex: {
      name: 'Codex', who: 'Codex', hooks: true,
      cmd: 'codex "o login expira cedo demais, corrija"',
      steps: [['t-dim', 'pensando…'], ['t-tool', 'rg "expiresAt" src/auth'], ['t-tool', 'Editou src/auth/token.ts  (+3 −1)'], ['t-dim', '  O TTL estava em segundos, mas era lido como minutos.']],
      perm: 'npm run test:auth',
      pass: ['PASS  src/auth/token.test.ts', 'Tests:  8 passed, 8 total'],
      done: '8 testes passando · 27 s'
    },
    gemini: {
      name: 'Gemini CLI', cmd: 'gemini "resuma o que mudou nesta semana"',
      out: [['t-dim', 'Lendo 14 commits…'], ['t-b', 'Nesta semana:'], ['', '  • Login com refresh de sessão'], ['', '  • Testes do módulo de auth'], ['', '  • Limite de requisições por IP']]
    },
    copilot: {
      name: 'Copilot CLI', cmd: 'copilot -p "explique o regex da validação de e-mail"',
      out: [['t-b', 'O padrão tem três partes:'], ['', '  1. o usuário, antes do @'], ['', '  2. o domínio, com pelo menos um ponto'], ['', '  3. a extensão, com 2 letras ou mais']]
    },
    qwen: {
      name: 'Qwen Code', cmd: 'qwen "otimize a consulta de pedidos"',
      out: [['t-tool', 'Read src/db/orders.sql'], ['t-dim', '  Falta um índice em (cliente_id, criado_em).'], ['t-b', 'Sugestão:'], ['', '  CREATE INDEX idx_pedidos ON pedidos (cliente_id, criado_em);']]
    },
    opencode: {
      name: 'OpenCode', cmd: 'opencode run "crie um Dockerfile para a API"',
      out: [['t-tool', 'Write Dockerfile  (+18 linhas)'], ['t-tool', 'Write .dockerignore  (+6 linhas)'], ['t-b', 'Pronto. Para testar: docker build -t orbit-api .']]
    }
  };
  let tool = 'claude', runId = 0, pending = null, running = false;

  function line(cls, text) {
    const p = el('p', cls || '', text);
    term.appendChild(p);
    while (term.children.length > 60) term.removeChild(term.firstChild);
    term.scrollTop = term.scrollHeight;
    return p;
  }
  function promptLine() {
    const p = line('', '');
    p.appendChild(el('span', 't-dim', PROMPT));
    return p;
  }
  function idleTerm() {
    term.textContent = '';
    line('t-dim', 'PowerShell 7 · ' + TOOLS[tool].name + ' instalado');
    const p = promptLine();
    p.appendChild(el('span', 'caret'));
  }
  function noteFor(t) {
    agNote.textContent = TOOLS[t].hooks
      ? TOOLS[t].name + ' manda tarefa, pedido de permissão e fim para a Ilha. Rode e responda lá em cima.'
      : TOOLS[t].name + ' aparece na Ilha enquanto roda. Pedidos de permissão e avisos de fim vêm do Claude Code e do Codex.';
  }
  function setGoLabel(t) { $('span', agGo).textContent = t; }

  $$('[data-tool]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.tool === tool && !running) return;
    tool = b.dataset.tool;
    $$('[data-tool]').forEach((x) => x.setAttribute('aria-checked', x === b ? 'true' : 'false'));
    cancelRun();
    noteFor(tool);
    idleTerm();
    setGoLabel('Rodar tarefa');
  }));
  function cancelRun() {
    runId++;
    running = false;
    agGo.disabled = false;
    if (pending) { pending(null); pending = null; }
    clearTimeout(agIsl.timer);
    agIsl.set('idle');
  }

  agGo.addEventListener('click', () => run());
  async function run() {
    const id = ++runId;
    const T = TOOLS[tool];
    const live = () => id === runId;
    const step = async (ms) => { await wait(ms); if (!live()) throw 0; };
    running = true;
    agGo.disabled = true;
    term.textContent = '';
    try {
      line('t-dim', 'PowerShell 7 · ' + T.name);
      const p = promptLine();
      const cmd = el('span', 't-b', '');
      p.appendChild(cmd);
      const caret = el('span', 'caret');
      p.appendChild(caret);
      await step(350);
      for (let i = 0; i < T.cmd.length; i++) {
        cmd.textContent = T.cmd.slice(0, i + 1);
        S.type();
        await step(22 + Math.random() * 38);
      }
      caret.remove();
      await step(260);
      S.click();
      agIsl.agent(T.name + ' · orbit-api', T.hooks ? 'trabalhando…' : 'rodando no terminal');
      S.open();

      if (!T.hooks) {
        for (const o of T.out) { await step(520 + Math.random() * 300); line(o[0], o[1]); S.tock(); }
        await step(900);
        agIsl.back();
        line('t-dim', '');
        const end = promptLine();
        end.appendChild(el('span', 'caret'));
        S.pop(false);
        return;
      }

      for (const o of T.steps) { await step(560 + Math.random() * 360); line(o[0], o[1]); S.tock(); }
      await step(500);
      line('t-acc', '? Permitir rodar: ' + T.perm + '   (aguardando resposta na Ilha)');
      const ok = await new Promise((res) => {
        pending = res;
        agIsl.toast({
          warn: true, icon: 'prompt', title: T.who + ' quer rodar ' + T.perm, sub: 'orbit-api · responda aqui',
          btns: [{ t: 'Negar', fn: () => res(false) }, { t: 'Permitir', go: true, fn: () => res(true) }]
        });
      });
      pending = null;
      if (ok === null || !live()) throw 0;
      if (!ok) {
        S.deny();
        line('t-err', '✕ Permissão negada. ' + T.who + ' parou e espera você.');
        agIsl.toast({ warn: true, icon: 'x', title: 'Pedido negado', sub: T.who + ' espera a próxima instrução', ms: 3600, sound: false });
        await step(600);
        promptLine().appendChild(el('span', 'caret'));
        return;
      }
      S.pop();
      agIsl.agent(T.name + ' · orbit-api', 'rodando ' + T.perm + '…');
      line('t-dim', '> ' + T.perm);
      await step(900);
      line('t-ok', T.pass[0]);
      S.tock();
      await step(420);
      line('t-b', T.pass[1]);
      await step(500);
      line('t-acc', T.who + ' terminou.');
      agIsl.toast({ title: T.who + ' terminou', sub: T.done, ms: 5200, sound: false });
      S.success();
      await step(400);
      promptLine().appendChild(el('span', 'caret'));
    } catch (e) {
      /* cancelado */
    } finally {
      if (id === runId) { running = false; agGo.disabled = false; setGoLabel('Rodar de novo'); }
    }
  }
  noteFor(tool);
  idleTerm();

  /* ---------- cubo ---------- */
  const cube = $('#cube');
  const cStage = $('#cube-stage');
  const ISO_X = -35.26, ISO_Y = 45;
  let rx = ISO_X, ry = ISO_Y, vx = 0, vy = 0, sx = 0, sy = 0, dragging = false, moved = 0, px = 0, py = 0, lt = 0, raf = 0;
  const applyCube = () => {
    cube.style.setProperty('--rx', rx.toFixed(2) + 'deg');
    cube.style.setProperty('--ry', ry.toFixed(2) + 'deg');
  };
  function cubeLoop() {
    if (!dragging) {
      if (Math.abs(vx) + Math.abs(vy) > 0.06) {
        ry += vy; rx = clamp(rx + vx, -88, 88);
        vy *= 0.955; vx *= 0.955; sx = sy = 0;
      } else {
        vx = vy = 0;
        const ty = ISO_Y + 360 * Math.round((ry - ISO_Y) / 360);
        sy = (sy + (ty - ry) * 0.05) * 0.8; ry += sy;
        sx = (sx + (ISO_X - rx) * 0.05) * 0.8; rx += sx;
        if (Math.abs(ty - ry) < 0.03 && Math.abs(ISO_X - rx) < 0.03 && Math.abs(sx) + Math.abs(sy) < 0.01) {
          rx = ISO_X; ry = ISO_Y; applyCube(); raf = 0; return;
        }
      }
    }
    applyCube();
    raf = requestAnimationFrame(cubeLoop);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(cubeLoop); };
  cStage.addEventListener('pointerdown', (e) => {
    dragging = true; moved = 0; px = e.clientX; py = e.clientY; lt = performance.now(); vx = vy = 0;
    try { cStage.setPointerCapture(e.pointerId); } catch (er) { /* ok */ }
    kick();
  });
  cStage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - px, dy = e.clientY - py, now = performance.now();
    const dt = Math.max(8, now - lt);
    px = e.clientX; py = e.clientY; lt = now;
    moved += Math.abs(dx) + Math.abs(dy);
    ry += dx * 0.5; rx = clamp(rx - dy * 0.5, -88, 88);
    vy = (dx * 0.5 * 16) / dt; vx = (-dy * 0.5 * 16) / dt;
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    if (moved < 5) { vx = vy = 0; nextPreset(); }
    else if (Math.abs(vx) + Math.abs(vy) > 4) S.whoosh();
    kick();
  };
  cStage.addEventListener('pointerup', endDrag);
  cStage.addEventListener('pointercancel', endDrag);
  cStage.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextPreset(); } });
  cStage.tabIndex = 0;

  /* ---------- widgets ---------- */
  const T_TOTAL = 25 * 60;
  let tLeft = T_TOTAL, tRun = false;
  const timerBtn = $('#timer-btn');
  timerBtn.dataset.quiet = '1';
  const timerStr = () => pad(Math.floor(tLeft / 60)) + ':' + pad(tLeft % 60);
  function renderTimer() {
    txt('#timer', timerStr());
    txt('#timer-st', tRun ? 'focando' : tLeft === T_TOTAL ? 'toque para focar' : 'pausado · duplo clique zera');
    $('#ring').style.strokeDashoffset = (276.46 * (1 - tLeft / T_TOTAL)).toFixed(2);
    timerBtn.setAttribute('aria-label', tRun ? 'Pausar o timer' : 'Iniciar o timer');
  }
  timerBtn.addEventListener('click', () => { tRun = !tRun; S.toggle(tRun); renderTimer(); });
  timerBtn.addEventListener('dblclick', () => { tRun = false; tLeft = T_TOTAL; S.pop(false); renderTimer(); });
  function timerTick() {
    if (!tRun) return;
    tLeft--;
    if (tLeft <= 0) {
      tRun = false; tLeft = T_TOTAL;
      isl.toast({ title: 'Foco concluído', sub: '25 minutos. Hora de uma pausa.', icon: 'timer', ms: 5200 });
      toast('Foco concluído. Hora de uma pausa.');
    }
    renderTimer();
  }

  const noteEl = $('#note');
  noteEl.value = store.get('prisma-note') || '';
  let noteT = 0;
  noteEl.addEventListener('input', () => { clearTimeout(noteT); noteT = setTimeout(() => store.set('prisma-note', noteEl.value.slice(0, 2000)), 300); });
  noteEl.addEventListener('keydown', (e) => { if (e.key.length === 1 || e.key === 'Enter' || e.key === 'Backspace') S.type(); });

  const MINI = {
    clock: ['clock', () => F.time.format(new Date())],
    world: ['globe', () => 'Tóquio ' + tzTime('Asia/Tokyo', new Date())],
    weather: ['cloud', () => '24°'],
    timer: ['timer', timerStr],
    count: ['flag', () => cdDays + ' d'],
    system: ['cpu', () => 'CPU ' + Math.round(sys.cpu) + '%'],
    network: ['net', () => fmtNum(net.d, 1) + ' MB/s'],
    git: ['branch', () => 'main · 3'],
    note: ['note', () => 'Nota'],
    agents: ['prompt', () => '2,5 mi'],
    disk: ['disk', () => 'C: 72%'],
    media: ['music', () => (playing ? '' : 'Pausado · ') + TRACKS[track][0]]
  };
  const slot = $('#md-slot'), mdCount = $('#md-count'), myDock = $('#mydock');
  function countMini() {
    const n = $$('.md-w:not(.out)', slot).length;
    mdCount.textContent = n ? (n === 1 ? '1 widget no Dock' : n + ' widgets no Dock') : 'Toque no + de um widget';
    myDock.classList.add('bump');
    setTimeout(() => myDock.classList.remove('bump'), 250);
  }
  function renderMini() {
    $$('.md-w', slot).forEach((m) => { const f = MINI[m.dataset.w]; if (f) { const v = f[1](); const b = $('b', m); if (b.textContent !== v) b.textContent = v; } });
  }
  $$('.wg').forEach((card) => {
    const add = $('.wg-add', card);
    add.dataset.quiet = '1';
    add.addEventListener('click', () => {
      const w = card.dataset.w;
      const on = !card.classList.contains('on');
      card.classList.toggle('on', on);
      add.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on) {
        const m = el('span', 'md-w');
        m.dataset.w = w;
        m.appendChild(icon(MINI[w][0]));
        m.appendChild(el('b', '', MINI[w][1]()));
        slot.appendChild(m);
        slot.scrollLeft = slot.scrollWidth;
        S.pop(true);
      } else {
        const m = $('.md-w[data-w="' + w + '"]:not(.out)', slot);
        if (m) { m.classList.add('out'); setTimeout(() => m.remove(), 320); }
        S.pop(false);
      }
      countMini();
    });
    if (fine) card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- modo jogo ---------- */
  let game = false, hudT = 0;
  const gameBtn = $('#game-btn');
  const hud = $('#hud');
  gameBtn.dataset.quiet = '1';
  $('#hud-exit').dataset.quiet = '1';
  function hudStep() {
    txt('#hud-fps', String(138 + Math.round(Math.random() * 26)));
    txt('#hud-gpu', (56 + Math.round(Math.random() * 18)) + '%');
    txt('#hud-temp', (61 + Math.round(Math.random() * 6)) + '°');
    txt('#hud-cpu', (27 + Math.round(Math.random() * 16)) + '%');
    txt('#hud-ram', fmtNum(9.4 + Math.random() * 0.9, 1) + ' GB');
  }
  function setGame(v) {
    if (v === game) return;
    game = v;
    body.classList.toggle('gaming', v);
    hud.setAttribute('aria-hidden', v ? 'false' : 'true');
    gameBtn.querySelector('span').firstChild.textContent = v ? 'Sair do modo jogo' : 'Ativar modo jogo';
    if (v) { S.down(); hudStep(); hudT = setInterval(hudStep, 480); }
    else { S.up(); clearInterval(hudT); }
  }
  function goGame() {
    $('#jogo').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => setGame(true), reduced ? 0 : 750);
  }
  gameBtn.addEventListener('click', () => setGame(!game));
  $('#hud-exit').addEventListener('click', () => setGame(false));
  new IntersectionObserver((es) => { if (!es[es.length - 1].isIntersecting && game) setGame(false); }, { threshold: 0 }).observe($("#jogo"));

  /* ---------- instalar ---------- */
  const pkRows = $$('.pk-row[data-g]');
  const pkN = $('#pk-n');
  const cmdEl = $('#cmd');
  let cmdText = '';
  function renderCmd(bump) {
    const g = pkRows.filter((r) => r.getAttribute('aria-checked') === 'true').map((r) => r.dataset.g);
    pkN.textContent = String(1 + g.length);
    const groups = g.join(',') || 'none';
    cmdText = '"Prisma Shell Setup.exe" --dry-run --headless --groups ' + groups + ' --out plano.txt';
    cmdEl.textContent = '';
    cmdEl.appendChild(el('span', 'k', '"Prisma Shell Setup.exe"'));
    cmdEl.appendChild(document.createTextNode(' --dry-run --headless --groups '));
    cmdEl.appendChild(el('span', 'g', groups));
    cmdEl.appendChild(document.createTextNode(' --out plano.txt'));
    if (bump) { pkN.classList.add('bump'); setTimeout(() => pkN.classList.remove('bump'), 220); }
  }
  pkRows.forEach((r) => {
    r.dataset.quiet = '1';
    r.addEventListener('click', () => {
      const on = r.getAttribute('aria-checked') !== 'true';
      r.setAttribute('aria-checked', on ? 'true' : 'false');
      S.toggle(on);
      renderCmd(true);
    });
  });
  renderCmd(false);
  const copyBtn = $('#cmd-copy');
  copyBtn.dataset.quiet = '1';
  copyBtn.addEventListener('click', () => {
    const done = () => {
      S.copy();
      copyBtn.classList.add('ok');
      $('span', copyBtn).textContent = 'Copiado';
      setTimeout(() => { copyBtn.classList.remove('ok'); $('span', copyBtn).textContent = 'Copiar'; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(cmdText).then(done, () => toast('Não deu para copiar. Selecione o texto.'));
    else toast('Selecione o texto para copiar.');
  });

  /* ---------- capturas ---------- */
  const shots = $('#shots');
  let sDown = false, sX = 0, sL = 0, sMoved = 0;
  shots.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    sDown = true; sX = e.clientX; sL = shots.scrollLeft; sMoved = 0;
  });
  window.addEventListener('pointermove', (e) => {
    if (!sDown) return;
    const dx = e.clientX - sX;
    sMoved = Math.max(sMoved, Math.abs(dx));
    if (sMoved > 4) { shots.classList.add('drag'); shots.scrollLeft = sL - dx; }
  });
  window.addEventListener('pointerup', () => {
    if (!sDown) return;
    sDown = false;
    if (!shots.classList.contains('drag')) return;
    const figs = $$('figure', shots);
    const pl = parseFloat(getComputedStyle(shots).paddingLeft) || 0;
    let best = 0, bd = 1e9;
    figs.forEach((f, i) => { const d = Math.abs(f.offsetLeft - pl - shots.scrollLeft); if (d < bd) { bd = d; best = i; } });
    shots.classList.remove('drag');
    shots.scrollTo({ left: figs[best].offsetLeft - pl, behavior: 'smooth' });
    S.whoosh();
  });
  shots.addEventListener('click', (e) => { if (sMoved > 4) { e.preventDefault(); e.stopPropagation(); } }, true);
  const shotStep = (dir) => {
    const f = $('figure', shots);
    shots.scrollBy({ left: dir * (f.offsetWidth + 18), behavior: reduced ? 'auto' : 'smooth' });
  };
  $('#sh-prev').addEventListener('click', () => shotStep(-1));
  $('#sh-next').addEventListener('click', () => shotStep(1));

  /* ---------- reveal e títulos palavra por palavra ---------- */
  function split(node) {
    let i = 0;
    (function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach((ch) => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = el('span', 'sw-w'), s = el('span', '', part);
            s.style.setProperty('--i', i++);
            w.appendChild(s);
            frag.appendChild(w);
          });
          n.replaceChild(frag, ch);
        } else if (ch.nodeType === 1) walk(ch);
      });
    })(node);
  }
  $$('[data-split]').forEach(split);
  function startReveal() {
    if (!revealReady) { revealWanted = true; return; }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => {
        es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
      $$('[data-reveal], [data-split]').forEach((n) => io.observe(n));
    } else {
      $$('[data-reveal], [data-split]').forEach((n) => n.classList.add('in'));
    }
  }
  revealReady = true;
  if (revealWanted || !body.classList.contains('booting')) startReveal();

  /* ---------- botões magnéticos ---------- */
  if (fine && !reduced) {
    $$('[data-magnet]').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = 'translate(' + (x * 0.12).toFixed(1) + 'px,' + (y * 0.2).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- relógio central ---------- */
  function tick() {
    clocks();
    timerTick();
    renderMini();
    if (playing) {
      trackPos = (trackPos + 1 / 200) % 1;
      $('#np-fill').style.width = (trackPos * 100).toFixed(1) + '%';
    }
  }
  clocks();
  renderTimer();
  sysStep();
  setInterval(sysStep, 1500);
  setTimeout(() => { tick(); setInterval(tick, 1000); }, 1000 - (Date.now() % 1000));

  function startDesk() {
    if (deskStarted) return;
    deskStarted = true;
    countUp();
    setTimeout(() => { if (isl.mode === 'idle') setPlaying(true); }, 900);
    setTimeout(() => {
      if (isl.mode !== 'live' && isl.mode !== 'idle') return;
      isl.agent('Claude Code · orbit-api', 'trabalhando…');
      isl.timer = setTimeout(() => isl.toast({ title: 'Claude terminou', sub: 'Refatorei o módulo de autenticação · 4 arquivos', ms: 5000 }), 3600);
    }, 3200);
    setInterval(cycle, 14000);
  }
  isl.base = 'idle';
  isl.set('idle');
})();
