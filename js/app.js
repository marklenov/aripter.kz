/* aripter.kz — конструктор бабл-букв */
(() => {
  'use strict';

  /* ================= Настройки ================= */
  const WA_PHONE = '77755386696';            // +7 775 538 66 96
  const PRICES = { 10: 2000, 15: 2500 };     // ₸ за одну букву
  const MAX_LETTERS = 15;
  const STORE_KEY = 'aripter:v1';

  const COLORS = [
    { id: 'white',     hex: '#F7F4EE', ru: 'Белый',        kz: 'Ақ' },
    { id: 'vanilla',   hex: '#F5E6C8', ru: 'Ваниль',       kz: 'Ваниль' },
    { id: 'biscuit',   hex: '#E2C499', ru: 'Бисквит',      kz: 'Бисквит' },
    { id: 'caramel',   hex: '#C98A4B', ru: 'Карамель',     kz: 'Карамель' },
    { id: 'cocoa',     hex: '#7B5136', ru: 'Какао',        kz: 'Какао' },
    { id: 'black',     hex: '#2A2630', ru: 'Чёрный',       kz: 'Қара' },
    { id: 'grey',      hex: '#9AA3AE', ru: 'Серый',        kz: 'Сұр' },
    { id: 'lemon',     hex: '#FFE45C', ru: 'Лимон',        kz: 'Лимон' },
    { id: 'sunflower', hex: '#FFBE2E', ru: 'Подсолнух',    kz: 'Күнбағыс' },
    { id: 'orange',    hex: '#FF8A3D', ru: 'Апельсин',     kz: 'Апельсин' },
    { id: 'peach',     hex: '#FFB59A', ru: 'Персик',       kz: 'Шабдалы' },
    { id: 'coral',     hex: '#FF6F61', ru: 'Коралл',       kz: 'Маржан' },
    { id: 'red',       hex: '#E63946', ru: 'Красный',      kz: 'Қызыл' },
    { id: 'raspberry', hex: '#FF4FA0', ru: 'Малиновый',    kz: 'Таңқурай' },
    { id: 'pink',      hex: '#FF9FC6', ru: 'Розовый',      kz: 'Қызғылт' },
    { id: 'powder',    hex: '#F8CAD6', ru: 'Пудра',        kz: 'Пудра' },
    { id: 'lavender',  hex: '#C9B6F2', ru: 'Лаванда',      kz: 'Лаванда' },
    { id: 'violet',    hex: '#8B5CF6', ru: 'Фиолетовый',   kz: 'Күлгін' },
    { id: 'navy',      hex: '#22407A', ru: 'Тёмно-синий',  kz: 'Қою көк' },
    { id: 'blue',      hex: '#3B82F6', ru: 'Синий',        kz: 'Көк' },
    { id: 'sky',       hex: '#8FD3FF', ru: 'Голубой',      kz: 'Көгілдір' },
    { id: 'mint',      hex: '#A8E6CF', ru: 'Мятный',       kz: 'Жалбыз' },
    { id: 'pistachio', hex: '#C5D99A', ru: 'Фисташка',     kz: 'Пісте' },
    { id: 'green',     hex: '#34B26B', ru: 'Зелёный',      kz: 'Жасыл' }
  ];
  const TEXTURES = [
    { id: 'plain',  ru: 'Гладкий',  kz: 'Біркелкі' },
    { id: 'stars',  ru: 'Звёзды',   kz: 'Жұлдыз' },
    { id: 'hearts', ru: 'Сердечки', kz: 'Жүрек' },
    { id: 'polka',  ru: 'Горошек',  kz: 'Нүкте' },
    { id: 'daisy',  ru: 'Ромашки',  kz: 'Түймедақ' },
    { id: 'knit',   ru: 'Вязка',    kz: 'Тоқыма' },
    { id: 'teddy',  ru: 'Плюш',     kz: 'Плюш' }
  ];
  const RAINBOW = ['red', 'orange', 'sunflower', 'green', 'sky', 'blue', 'violet', 'raspberry'];
  const PASTEL = ['pink', 'peach', 'lemon', 'mint', 'sky', 'lavender', 'powder'];

  const EXAMPLES = [
    { text: 'АЙША',   size: 15, bg: '#FFE7F1', styles: ['pink', 'lavender', 'sky', 'mint'].map(c => ({ c, t: 'plain' })) },
    { text: 'ӘЛИХАН', size: 15, bg: '#E3EEFF', styles: [['navy','stars'],['blue','plain'],['sky','stars'],['navy','plain'],['blue','stars'],['sky','plain']].map(([c, t]) => ({ c, t })) },
    { text: 'MIA',    size: 10, bg: '#FFF1D6', styles: [['raspberry','daisy'],['sunflower','daisy'],['raspberry','daisy']].map(([c, t]) => ({ c, t })) },
    { text: 'АЙҒЕРІМ', size: 10, bg: '#F1E9FF', styles: 'violet lavender powder pink powder lavender violet'.split(' ').map(c => ({ c, t: 'hearts' })) },
    { text: 'LOVE',   size: 15, bg: '#FFE4E1', styles: [['red','plain'],['pink','hearts'],['red','plain'],['pink','hearts']].map(([c, t]) => ({ c, t })) },
    { text: 'ТИМУР',  size: 10, bg: '#E2F7EC', styles: [['green','teddy'],['caramel','knit'],['green','teddy'],['caramel','knit'],['green','teddy']].map(([c, t]) => ({ c, t })) }
  ];

  /* Геометрия букв (в единицах SVG при font-size 100) */
  const FS = 100, SW = 22, DEPTH = 10, GAP = 3, WORD_GAP = 46;
  const FONT_STACK = "Nunito, 'Arial Rounded MT Bold', 'Segoe UI', system-ui, sans-serif";
  const NS = 'http://www.w3.org/2000/svg';
  const ALLOWED = /[\p{Script=Latin}\p{Script=Cyrillic}\p{Nd}&!?.\- ]/u;

  const C = Object.fromEntries(COLORS.map(c => [c.id, c]));
  const T = Object.fromEntries(TEXTURES.map(t => [t.id, t]));
  const DICT = window.ARIPTER_I18N;

  /* ================= Состояние ================= */
  const state = {
    lang: 'ru',
    size: 10,
    text: '',
    styles: [],
    def: { c: 'sky', t: 'plain' },
    sel: new Set(),
    note: '',
    tab: 'color'
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const t = (key, vars) => {
    let s = (DICT[state.lang] && DICT[state.lang][key]) ?? DICT.ru[key] ?? key;
    if (vars) for (const k in vars) s = s.replaceAll(`{${k}}`, vars[k]);
    return s;
  };
  const money = n => n.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₸';
  const plural = (n, forms) => {
    const a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return forms[0];
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return forms[1];
    return forms[2];
  };
  const letters = () => [...state.text].filter(ch => ch !== ' ');
  const colorName = id => (C[id] || C.sky)[state.lang] || C[id].ru;
  const texName = id => (T[id] || T.plain)[state.lang];

  /* ================= Цвет ================= */
  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function shade(hex, k) { // k<0 темнее
    const [r, g, b] = hexToRgb(hex);
    const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
  }
  function luminance(hex) {
    const [r, g, b] = hexToRgb(hex).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
    return .2126 * r + .7152 * g + .0722 * b;
  }
  const isLight = hex => luminance(hex) > .45;

  /* ================= SVG-заготовки ================= */
  function svg(tag, attrs = {}, kids = []) {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) el.setAttribute(k, attrs[k]);
    kids.forEach(k => el.append(k));
    return el;
  }

  function starPath(cx, cy, R, r) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R;
      d += (i ? 'L' : 'M') + (cx + rad * Math.cos(a)).toFixed(2) + ' ' + (cy + rad * Math.sin(a)).toFixed(2);
    }
    return d + 'Z';
  }
  const heart = (x, y, s) =>
    `M${x} ${y + 3.2 * s}C${x - 7 * s} ${y - 2 * s} ${x - 3.6 * s} ${y - 7.4 * s} ${x} ${y - 3.6 * s}C${x + 3.6 * s} ${y - 7.4 * s} ${x + 7 * s} ${y - 2 * s} ${x} ${y + 3.2 * s}Z`;
  function daisy(x, y, petal, center) {
    let s = '';
    for (let i = 0; i < 6; i++) s += `<ellipse cx="${x}" cy="${y - 4.6}" rx="2.5" ry="4.2" fill="${petal}" transform="rotate(${i * 60} ${x} ${y})"/>`;
    return s + `<circle cx="${x}" cy="${y}" r="2.6" fill="${center}"/>`;
  }
  function seeded(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

  function buildDefs() {
    const v = {
      l: { ink: '#FFFFFF', op: .92, soft: .5, star: '#FFFFFF', heart: '#FFFFFF', petal: '#FFFFFF', center: '#FFC53D' },
      d: { ink: '#2A1F3D', op: .22, soft: .16, star: '#F5B400', heart: '#FF4FA0', petal: '#FFFFFF', center: '#F59E0B' }
    };
    let out = `
      <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".62"/>
        <stop offset=".26" stop-color="#fff" stop-opacity=".2"/>
        <stop offset=".46" stop-color="#fff" stop-opacity="0"/>
        <stop offset=".78" stop-color="#000" stop-opacity="0"/>
        <stop offset="1" stop-color="#000" stop-opacity=".16"/>
      </linearGradient>
      <radialGradient id="shine" cx=".3" cy=".22" r=".32">
        <stop offset="0" stop-color="#fff" stop-opacity=".75"/>
        <stop offset=".45" stop-color="#fff" stop-opacity=".18"/>
        <stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </radialGradient>`;
    for (const k of ['l', 'd']) {
      const p = v[k];
      const outline = k === 'd' ? ` stroke="#2A1F3D" stroke-opacity=".28" stroke-width=".7"` : '';
      out += `
      <pattern id="tx-stars-${k}" patternUnits="userSpaceOnUse" width="30" height="30" patternTransform="rotate(-8)">
        <path d="${starPath(8, 8, 5.6, 2.5)}" fill="${p.star}" fill-opacity="${k === 'l' ? p.op : .95}" stroke-linejoin="round"/>
        <path d="${starPath(23, 23, 4.2, 1.9)}" fill="${p.star}" fill-opacity="${k === 'l' ? p.op : .95}"/>
      </pattern>
      <pattern id="tx-hearts-${k}" patternUnits="userSpaceOnUse" width="28" height="28" patternTransform="rotate(-12)">
        <path d="${heart(7, 8, .95)}" fill="${p.heart}" fill-opacity="${k === 'l' ? p.op : .9}"/>
        <path d="${heart(21, 22, .8)}" fill="${p.heart}" fill-opacity="${k === 'l' ? p.op : .9}"/>
      </pattern>
      <pattern id="tx-polka-${k}" patternUnits="userSpaceOnUse" width="24" height="24">
        <circle cx="6" cy="6" r="4.2" fill="${p.ink}" fill-opacity="${p.op}"/>
        <circle cx="18" cy="18" r="4.2" fill="${p.ink}" fill-opacity="${p.op}"/>
      </pattern>
      <pattern id="tx-daisy-${k}" patternUnits="userSpaceOnUse" width="34" height="34" patternTransform="rotate(10)">
        <g${outline}>${daisy(9, 9, p.petal, p.center)}${daisy(26, 26, p.petal, p.center)}</g>
      </pattern>
      <pattern id="tx-knit-${k}" patternUnits="userSpaceOnUse" width="12" height="9">
        <path d="M-1 0.5 L6 7.5 L13 0.5" fill="none" stroke="${p.ink}" stroke-opacity="${p.soft}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      </pattern>`;
      const rnd = seeded(k === 'l' ? 7 : 11);
      let fuzz = '';
      for (let i = 0; i < 46; i++) {
        const x = (rnd() * 26).toFixed(1), y = (rnd() * 26).toFixed(1), r = (0.8 + rnd() * 1.5).toFixed(2);
        const ink = rnd() > .45 ? (k === 'l' ? '#fff' : '#2A1F3D') : (k === 'l' ? '#000' : '#fff');
        fuzz += `<circle cx="${x}" cy="${y}" r="${r}" fill="${ink}" fill-opacity="${(.12 + rnd() * .22).toFixed(2)}"/>`;
      }
      out += `<pattern id="tx-teddy-${k}" patternUnits="userSpaceOnUse" width="26" height="26">${fuzz}</pattern>`;
    }
    $('#fx defs').innerHTML = out;
  }

  /* ================= Замеры шрифта ================= */
  const metrics = new Map();
  const mText = $('#measure text');
  function metric(ch) {
    let m = metrics.get(ch);
    if (m) return m;
    mText.textContent = ch;
    let bb;
    try { bb = mText.getBBox(); } catch { bb = { x: 0, y: -72, width: 60, height: 72 }; }
    if (!bb.width) bb = { x: 0, y: -72, width: 40, height: 72 };
    m = { x: bb.x, y: bb.y, w: bb.width, h: bb.height };
    metrics.set(ch, m);
    return m;
  }
  async function ensureFont(text) {
    if (!document.fonts || !document.fonts.load) return;
    try {
      await Promise.race([
        document.fonts.load(`900 ${FS}px Nunito`, text || 'A'),
        new Promise(r => setTimeout(r, 2500))
      ]);
    } catch { /* без шрифта — запасной */ }
  }
  if (document.fonts) document.fonts.addEventListener?.('loadingdone', () => { metrics.clear(); renderPreview(false); renderExamples(); });

  /* ================= Рисование букв ================= */
  let uid = 0;
  const textAttrs = (ch, extra) => Object.assign({
    x: 0, y: 0, 'font-family': FONT_STACK, 'font-weight': 900, 'font-size': FS,
    'stroke-width': SW, 'stroke-linejoin': 'round', 'stroke-linecap': 'round'
  }, extra);
  const glyph = (ch, extra) => { const el = svg('text', textAttrs(ch, extra)); el.textContent = ch; return el; };

  function letterGroup(ch, m, st, idx, defs, id) {
    const col = C[st.c] || C.sky;
    const tex = T[st.t] ? st.t : 'plain';
    const dark = shade(col.hex, -.24), deep = shade(col.hex, -.38);
    const outer = svg('g', { class: 'L', 'data-i': idx });
    const inner = svg('g', { class: 'inner' });
    outer.append(inner);

    // объём (толщина буквы)
    const steps = 4;
    for (let k = steps; k >= 1; k--) {
      const c = k === steps ? deep : dark;
      inner.append(glyph(ch, { y: (DEPTH * k) / steps, fill: c, stroke: c }));
    }
    // лицевая сторона
    inner.append(glyph(ch, { fill: col.hex, stroke: col.hex }));

    // маска формы буквы — для узоров и бликов без «швов»
    const mid = `m${id}-${idx}`;
    const mask = svg('mask', { id: mid, maskUnits: 'userSpaceOnUse', x: m.x - SW, y: m.y - SW, width: m.w + SW * 2, height: m.h + SW * 2 });
    mask.append(glyph(ch, { fill: '#fff', stroke: '#fff' }));
    defs.append(mask);
    const box = { x: m.x - SW / 2 - 2, y: m.y - SW / 2 - 2, width: m.w + SW + 4, height: m.h + SW + 4 };
    if (tex !== 'plain') inner.append(svg('rect', { ...box, fill: `url(#tx-${tex}-${isLight(col.hex) ? 'd' : 'l'})`, mask: `url(#${mid})` }));
    inner.append(svg('rect', { ...box, fill: 'url(#gloss)', mask: `url(#${mid})` }));
    inner.append(svg('rect', { ...box, fill: 'url(#shine)', mask: `url(#${mid})` }));

    // область нажатия + точка выделения
    inner.append(svg('rect', { ...box, height: box.height + DEPTH, fill: 'transparent' }));
    outer.append(svg('circle', { class: 'dot', cx: m.x + m.w / 2, cy: m.y + m.h + SW / 2 + DEPTH + 9, r: 5.5, fill: '#1E1530' }));
    return outer;
  }

  /** Собирает слова в SVG. Возвращает {words:[{el,w}], top, bottom} */
  function buildWords(text, styles, opts = {}) {
    const id = ++uid;
    const words = text.trim().split(/ +/).filter(Boolean);
    let idx = 0, top = Infinity, bottom = -Infinity;
    const built = words.map((word, wi) => {
      const chars = [...word];
      const el = svg('svg', { class: 'word' + (opts.enter ? ' enter' : ''), role: 'img', 'aria-label': word });
      const defs = svg('defs');
      el.append(defs);
      let x = 0;
      chars.forEach((ch, k) => {
        const m = metric(ch);
        const g = letterGroup(ch, m, styles[idx] || state.def, idx, defs, `${id}w${wi}`);
        g.setAttribute('transform', `translate(${(x - (m.x - SW / 2)).toFixed(2)} 0)`);
        g.style.setProperty('--k', idx);
        el.append(g);
        x += m.w + SW + GAP;
        top = Math.min(top, m.y - SW / 2);
        bottom = Math.max(bottom, m.y + m.h + SW / 2 + DEPTH);
        idx++;
      });
      return { el, w: x - GAP };
    });
    const pad = 6;
    top -= pad + 8; bottom += pad + 10; // запас на «подпрыгивание» и точку выделения
    built.forEach(b => b.el.setAttribute('viewBox', `${-pad} ${top} ${b.w + pad * 2} ${bottom - top}`));
    return { words: built, top, bottom, pad };
  }

  /** Подбирает масштаб так, чтобы всё влезло в контейнер */
  function layoutWords(container, built, maxLetterPx) {
    if (!built || !built.words.length) return;
    const cs = getComputedStyle(container);
    const W = container.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 4;
    const Hbox = container.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 2;
    const H = built.bottom - built.top;
    const ws = built.words.map(w => w.w + built.pad * 2);
    const maxS = Math.min(maxLetterPx / 100, Hbox / H);
    const gapU = WORD_GAP;
    const total = ws.reduce((a, b) => a + b, 0) + gapU * (ws.length - 1);
    let s = Math.min(maxS, W / total);
    const lineCount = sc => { // жадный перенос
      let lines = 1, cur = 0;
      ws.forEach(w => {
        const add = (cur ? gapU : 0) + w;
        if (cur && (cur + add) * sc > W) { lines++; cur = w; } else cur += add;
      });
      return lines;
    };
    if (ws.length > 1 && s * H < Hbox * 0.5) {
      // попробуем в несколько строк
      let s2 = Math.min(maxS, W / Math.max(...ws));
      for (let i = 0; i < 4; i++) {
        const L = lineCount(s2);
        const fit = Math.min(s2, Hbox / (L * H));
        if (fit >= s2 - 1e-6) break;
        s2 = fit;
      }
      if (s2 > s) s = s2;
    }
    container.style.columnGap = `${gapU * s}px`;
    built.words.forEach((b, i) => {
      b.el.style.width = `${ws[i] * s}px`;
      b.el.style.height = `${H * s}px`;
    });
  }

  /* ================= Превью ================= */
  const preview = $('#preview');
  let lastBuilt = null, renderToken = 0, lastText = '';

  async function renderPreview(enter = false, popIdx = null) {
    const token = ++renderToken;
    const ghost = letters().length === 0;
    const text = ghost ? 'ARIPTER' : state.text;
    const styles = ghost ? PASTEL.map(c => ({ c, t: 'plain' })) : state.styles;
    await ensureFont(text);
    if (token !== renderToken) return;
    const built = buildWords(text, styles, { enter });
    preview.replaceChildren(...built.words.map(b => b.el));
    preview.classList.toggle('ghost', ghost);
    if (ghost) {
      const e = document.createElement('div');
      e.className = 'preview-empty';
      e.textContent = t('previewEmpty');
      preview.append(e);
    }
    lastBuilt = built;
    layoutWords(preview, built, innerWidth >= 900 ? 170 : 120);
    syncSelectionView();
    if (popIdx) popIdx.forEach(i => {
      const g = preview.querySelector(`.L[data-i="${i}"]`);
      if (g) g.classList.add('pop');
    });
  }
  new ResizeObserver(() => lastBuilt && layoutWords(preview, lastBuilt, innerWidth >= 900 ? 170 : 120)).observe(preview);

  function syncSelectionView() {
    const hasSel = state.sel.size > 0;
    preview.classList.toggle('dim', hasSel);
    $$('.L', preview).forEach(g => g.classList.toggle('sel', state.sel.has(+g.dataset.i)));
    $$('.lp', $('#letterPills')).forEach(p => p.classList.toggle('sel', state.sel.has(+p.dataset.i)));
    const target = $('#target');
    const n = letters().length;
    target.classList.toggle('on', hasSel);
    $('#targetText').textContent = hasSel ? t('applySel', { n: state.sel.size }) : (n ? t('applyAll') : t('tipTap'));
    const btn = $('#targetBtn');
    btn.textContent = hasSel ? t('clearSel') : '';
    btn.hidden = !hasSel;
    $('#stageHint').classList.toggle('off', n === 0);
    renderSwatchState();
  }

  preview.addEventListener('click', e => {
    const g = e.target.closest('.L');
    if (!g || !letters().length) return;
    toggleSel(+g.dataset.i);
  });

  function toggleSel(i) {
    if (state.sel.has(i)) state.sel.delete(i); else state.sel.add(i);
    navigator.vibrate?.(8);
    syncSelectionView();
  }

  /* ================= Пилюли букв ================= */
  function renderPills() {
    const box = $('#letterPills');
    box.replaceChildren();
    let i = 0;
    for (const ch of state.text.trim()) {
      if (ch === ' ') { const gap = document.createElement('span'); gap.className = 'lp-gap'; box.append(gap); continue; }
      const st = state.styles[i];
      const col = C[st.c] || C.sky;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lp' + (isLight(col.hex) ? ' light' : '');
      b.dataset.i = i;
      b.textContent = ch;
      b.style.setProperty('--c', col.hex);
      b.style.setProperty('--fg', isLight(col.hex) ? '#1E1530' : '#fff');
      b.setAttribute('aria-label', `${ch}: ${colorName(st.c)}, ${texName(st.t)}`);
      box.append(b);
      i++;
    }
  }
  $('#letterPills').addEventListener('click', e => {
    const b = e.target.closest('.lp');
    if (b) toggleSel(+b.dataset.i);
  });

  /* ================= Цвета и узоры ================= */
  function renderSwatches() {
    const box = $('#swatches');
    box.replaceChildren(...COLORS.map(c => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sw' + (isLight(c.hex) ? ' light' : '');
      b.dataset.c = c.id;
      b.style.setProperty('--c', c.hex);
      b.setAttribute('aria-label', c[state.lang]);
      b.title = c[state.lang];
      return b;
    }));
    renderTextures();
  }
  function renderTextures() {
    const box = $('#textures');
    const base = C[activeStyle().c] || C.sky;
    const v = isLight(base.hex) ? 'd' : 'l';
    box.replaceChildren(...TEXTURES.map(tx => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tx';
      b.dataset.t = tx.id;
      const s = svg('svg', { viewBox: '0 0 56 56', 'aria-hidden': 'true' }, [
        svg('rect', { width: 56, height: 56, fill: base.hex }),
        tx.id === 'plain' ? svg('g') : svg('rect', { width: 56, height: 56, fill: `url(#tx-${tx.id}-${v})` }),
        svg('rect', { width: 56, height: 56, fill: 'url(#gloss)' })
      ]);
      const label = document.createElement('span');
      label.textContent = tx[state.lang];
      b.append(s, label);
      return b;
    }));
  }
  function activeStyle() {
    if (state.sel.size) { const i = Math.min(...state.sel); return state.styles[i] || state.def; }
    const s = state.styles;
    if (s.length && s.every(x => x.c === s[0].c && x.t === s[0].t)) return s[0];
    return state.def;
  }
  let lastActiveColor = null;
  function renderSwatchState() {
    const a = activeStyle();
    const s = state.styles;
    const targets = state.sel.size ? [...state.sel].map(i => s[i]) : (s.length ? s : [state.def]);
    const sameC = targets.every(x => x && x.c === targets[0].c);
    const sameT = targets.every(x => x && x.t === targets[0].t);
    $$('.sw').forEach(b => b.setAttribute('aria-pressed', String(sameC && b.dataset.c === a.c)));
    if (lastActiveColor !== a.c) { lastActiveColor = a.c; renderTextures(); }
    $$('.tx').forEach(b => b.setAttribute('aria-pressed', String(sameT && b.dataset.t === a.t)));
    const v = state.tab === 'color' ? (sameC ? colorName(a.c) : '—') : (sameT ? texName(a.t) : '—');
    $('#currentName').textContent = t('current', { v });
  }

  function applyStyle(patch) {
    const n = letters().length;
    const targets = state.sel.size ? [...state.sel] : [...Array(n).keys()];
    targets.forEach(i => Object.assign(state.styles[i], patch));
    if (!state.sel.size) Object.assign(state.def, patch);
    else if (state.sel.size === n) Object.assign(state.def, patch);
    afterChange({ pop: targets });
  }
  $('#swatches').addEventListener('click', e => {
    const b = e.target.closest('.sw');
    if (b) applyStyle({ c: b.dataset.c });
  });
  $('#textures').addEventListener('click', e => {
    const b = e.target.closest('.tx');
    if (b) applyStyle({ t: b.dataset.t });
  });
  $('#targetBtn').addEventListener('click', () => { state.sel.clear(); syncSelectionView(); });

  $$('.tabs button').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
  function setTab(tab) {
    state.tab = tab;
    $('.tabs').dataset.active = tab;
    $$('.tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    $$('.panel').forEach(p => { p.hidden = p.dataset.panel !== tab; });
    renderSwatchState();
  }

  $('#rainbowBtn').addEventListener('click', () => {
    const n = letters().length;
    if (!n) return nudgeName();
    const targets = state.sel.size ? [...state.sel].sort((a, b) => a - b) : [...Array(n).keys()];
    const shift = Math.floor(Math.random() * RAINBOW.length);
    targets.forEach((i, k) => { state.styles[i].c = RAINBOW[(k + shift) % RAINBOW.length]; });
    afterChange({ pop: targets });
  });
  $('#randomBtn').addEventListener('click', () => {
    const n = letters().length;
    if (!n) return nudgeName();
    const targets = state.sel.size ? [...state.sel] : [...Array(n).keys()];
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const pal = pick([PASTEL, RAINBOW, ['navy', 'blue', 'sky', 'white'], ['raspberry', 'pink', 'powder', 'lavender'], ['caramel', 'biscuit', 'vanilla', 'cocoa'], ['green', 'mint', 'pistachio', 'lemon']]);
    const tex = Math.random() < .5 ? 'plain' : pick(TEXTURES.slice(1)).id;
    let prev = '';
    targets.forEach(i => {
      let c; do { c = pick(pal); } while (c === prev && pal.length > 1);
      prev = c;
      state.styles[i].c = c;
      state.styles[i].t = Math.random() < .7 ? tex : 'plain';
    });
    afterChange({ pop: targets });
  });

  /* ================= Размер ================= */
  $$('.size').forEach(b => b.addEventListener('click', () => {
    state.size = +b.dataset.size;
    afterChange({ light: true });
  }));
  function renderSize() {
    $$('.size').forEach(b => b.setAttribute('aria-checked', String(+b.dataset.size === state.size)));
    $$('[data-price]').forEach(el => { el.textContent = money(PRICES[el.dataset.price]); });
    $('#stageSize').textContent = `${state.size} ${t('cm')}`;
  }

  /* ================= Надпись ================= */
  const input = $('#nameInput');
  function sanitize(raw) {
    let out = '', n = 0, rejected = false, limited = false;
    for (let ch of raw.toUpperCase()) {
      if (/\s/.test(ch)) ch = ' ';
      if (!ALLOWED.test(ch)) { rejected = true; continue; }
      if (ch === ' ') { if (!out || out.endsWith(' ')) continue; out += ' '; continue; }
      if (n >= MAX_LETTERS) { limited = true; continue; }
      out += ch; n++;
    }
    return { out, rejected, limited };
  }
  input.addEventListener('input', () => {
    const { out, rejected, limited } = sanitize(input.value);
    if (out !== input.value) {
      const pos = input.selectionStart - (input.value.length - out.length);
      input.value = out;
      try { input.setSelectionRange(Math.max(0, pos), Math.max(0, pos)); } catch { /* ignore */ }
    }
    if (limited) toast(t('errLimit')); else if (rejected) toast(t('errChar'));
    setText(out);
  });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });
  $('#nameClear').addEventListener('click', () => { input.value = ''; setText(''); input.focus(); });

  function setText(text) {
    const prevLetters = letters().join('');
    state.text = text;
    const n = letters().length;
    while (state.styles.length < n) state.styles.push({ ...state.def });
    state.styles.length = n;
    for (const i of [...state.sel]) if (i >= n) state.sel.delete(i);
    const changed = prevLetters !== letters().join('');
    afterChange({ enter: changed && prevLetters.length === 0, rebuild: changed });
  }
  function nudgeName() {
    toast(t('errEmpty'));
    const f = $('.field');
    f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
    $('#step-name').scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => input.focus({ preventScroll: true }), 350);
  }

  /* ================= Пожелания ================= */
  const note = $('#noteInput');
  note.addEventListener('input', () => { state.note = note.value; save(); updateOrderLink(); });

  /* ================= Итог и заказ ================= */
  let shownTotal = 0;
  function renderTotal() {
    const n = letters().length;
    const price = PRICES[state.size];
    const total = n * price;
    const sumEl = $('#totalSum');
    if (total !== shownTotal) {
      animateNumber(sumEl, shownTotal, total);
      sumEl.classList.remove('bump'); void sumEl.offsetWidth; sumEl.classList.add('bump');
      shownTotal = total;
    }
    $('#totalCalc').textContent = n
      ? t('totalCalc', { n, w: plural(n, t('letterWords')), p: money(price) })
      : t('totalEmpty', { p: money(PRICES[10]) });
    // счётчик
    $('#counterText').textContent = t('counter', { n });
    $('#counterFill').style.width = `${(n / MAX_LETTERS) * 100}%`;
    $('.counter').classList.toggle('full', n >= MAX_LETTERS);
    $('.field').classList.toggle('has', state.text.length > 0);
    $('#orderBtn').classList.toggle('disabled', n === 0);
  }
  function animateNumber(el, from, to) {
    const start = performance.now(), dur = 450;
    const step = now => {
      const p = Math.min(1, (now - start) / dur), e = 1 - (1 - p) ** 3;
      el.textContent = money(Math.round(from + (to - from) * e));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function shareLink() {
    const c = state.styles.map(s => COLORS.findIndex(x => x.id === s.c).toString(36) + TEXTURES.findIndex(x => x.id === s.t)).join('');
    const q = new URLSearchParams({ s: state.size, t: state.text.trim(), c, lang: state.lang });
    const base = /^https?:/.test(location.protocol) ? location.origin + location.pathname : 'https://aripter.kz/';
    return `${base}#${q.toString()}`;
  }
  function buildMessage() {
    const L = letters(), n = L.length, price = PRICES[state.size];
    const lines = [t('waHello'), ''];
    lines.push(`✏️ ${t('waText')}: ${state.text.trim()}`);
    lines.push(`📏 ${t('waSize')}: ${state.size} ${t('cm')}`);
    lines.push(`🔤 ${t('waCount')}: ${n} × ${money(price)}`);
    const s = state.styles;
    const same = s.every(x => x.c === s[0].c && x.t === s[0].t);
    if (same) {
      lines.push(`🎨 ${t('waColor')}: ${colorName(s[0].c)} (${t('waAll')})`);
      lines.push(`✨ ${t('waTexture')}: ${texName(s[0].t)}`);
    } else {
      lines.push(`🎨 ${t('waLetters')}:`);
      L.forEach((ch, i) => lines.push(`   ${i + 1}. ${ch} — ${colorName(s[i].c)}${s[i].t !== 'plain' ? ', ' + texName(s[i].t).toLowerCase() : ''}`));
    }
    lines.push('');
    lines.push(`💰 ${t('waTotal')}: ${money(n * price)}`);
    if (state.note.trim()) lines.push(`💬 ${t('waNote')}: ${state.note.trim()}`);
    lines.push('');
    lines.push(`🔗 ${t('waLink')}: ${shareLink()}`);
    return lines.join('\n');
  }
  function updateOrderLink() {
    const n = letters().length;
    $('#orderBtn').href = n ? `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(buildMessage())}` : '#builder';
  }
  $('#orderBtn').addEventListener('click', e => {
    if (!letters().length) { e.preventDefault(); nudgeName(); }
    else updateOrderLink();
  });

  /* ================= Примеры ================= */
  let exToken = 0;
  async function renderExamples() {
    const token = ++exToken;
    await ensureFont(EXAMPLES.map(x => x.text).join(''));
    if (token !== exToken) return;
    const box = $('#examples');
    box.replaceChildren(...EXAMPLES.map((ex, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ex';
      b.style.setProperty('--exbg', ex.bg);
      const art = document.createElement('div');
      art.className = 'ex-art';
      const built = buildWords(ex.text, ex.styles);
      art.append(...built.words.map(w => w.el));
      const meta = document.createElement('div');
      meta.className = 'ex-meta';
      meta.innerHTML = `<span>${ex.size} ${t('cm')} · ${money([...ex.text].filter(c => c !== ' ').length * PRICES[ex.size])}</span><span>${t('exTry')}</span>`;
      b.append(art, meta);
      b.addEventListener('click', () => loadDesign(ex));
      b._built = built;
      return b;
    }));
    requestAnimationFrame(() => $$('.ex', box).forEach(b => layoutWords(b.firstChild, b._built, 70)));
  }
  function loadDesign(d) {
    state.size = d.size;
    state.text = d.text;
    state.styles = d.styles.map(s => ({ ...s }));
    state.def = { ...d.styles[0] };
    state.sel.clear();
    input.value = d.text;
    afterChange({ enter: true, rebuild: true });
    $('#builder').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ================= Язык ================= */
  function applyLang() {
    const d = DICT[state.lang];
    document.documentElement.lang = d.htmlLang;
    document.title = d.metaTitle;
    $('meta[name="description"]').setAttribute('content', d.metaDesc);
    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    $$('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    $$('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang)));
    $$('.size-cm small').forEach(s => { s.textContent = t('cm'); });
    renderSwatches();
    lastActiveColor = null;
  }
  $$('.lang button').forEach(b => b.addEventListener('click', () => {
    if (state.lang === b.dataset.lang) return;
    state.lang = b.dataset.lang;
    applyLang();
    afterChange({ rebuild: letters().length === 0 });
    renderExamples();
  }));

  /* ================= Сохранение ================= */
  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        lang: state.lang, size: state.size, text: state.text, styles: state.styles, def: state.def, note: state.note
      }));
    } catch { /* приватный режим */ }
  }
  function load() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch { /* ignore */ }
    if (saved) {
      if (DICT[saved.lang]) state.lang = saved.lang;
      if (PRICES[saved.size]) state.size = saved.size;
      if (typeof saved.text === 'string') state.text = sanitize(saved.text).out;
      if (Array.isArray(saved.styles)) state.styles = saved.styles.map(s => ({ c: C[s.c] ? s.c : 'sky', t: T[s.t] ? s.t : 'plain' }));
      if (saved.def && C[saved.def.c]) state.def = { c: saved.def.c, t: T[saved.def.t] ? saved.def.t : 'plain' };
      if (typeof saved.note === 'string') state.note = saved.note;
    } else if ((navigator.language || '').toLowerCase().startsWith('kk')) {
      state.lang = 'kz';
    }
    loadFromHash();
    const q = new URLSearchParams(location.search);
    const lang = q.get('lang');
    if (lang && DICT[lang]) state.lang = lang;
  }
  /** Ссылка на макет: #s=15&t=LEO&c=k0d1...&lang=kz */
  function loadFromHash() {
    const h = new URLSearchParams(location.hash.slice(1));
    if (h.has('t')) {
      state.text = sanitize(h.get('t')).out;
      if (PRICES[h.get('s')]) state.size = +h.get('s');
      const code = h.get('c') || '';
      state.styles = [];
      for (let i = 0; i + 1 < code.length; i += 2) {
        const c = COLORS[parseInt(code[i], 36)], tx = TEXTURES[+code[i + 1]];
        state.styles.push({ c: c ? c.id : 'sky', t: tx ? tx.id : 'plain' });
      }
      if (state.styles[0]) state.def = { ...state.styles[0] };
      state.sel.clear();
      if (DICT[h.get('lang')]) state.lang = h.get('lang');
      history.replaceState(null, '', location.pathname + location.search);
    }
    const n = letters().length;
    while (state.styles.length < n) state.styles.push({ ...state.def });
    state.styles.length = n;
  }
  addEventListener('hashchange', () => {
    if (!new URLSearchParams(location.hash.slice(1)).has('t')) return;
    loadFromHash();
    input.value = state.text;
    applyLang();
    afterChange({ enter: true, rebuild: true });
    renderExamples();
    $('#builder').scrollIntoView({ block: 'start' });
  });

  /* ================= Общий цикл ================= */
  let lastLetters = null;
  function afterChange(o = {}) {
    renderSize();
    renderTotal();
    const key = letters().join('') + '|' + JSON.stringify(state.styles) + state.lang;
    if (o.rebuild || o.pop || key !== lastLetters) {
      renderPreview(!!o.enter, o.pop || null);
      renderPills();
    }
    lastLetters = key;
    syncSelectionView();
    updateOrderLink();
    save();
  }

  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), 1800);
  }

  /* ================= Старт ================= */
  buildDefs();
  load();
  input.value = state.text;
  note.value = state.note;
  applyLang();
  setTab('color');
  $('#year').textContent = new Date().getFullYear();
  $('#footWa').href = `https://wa.me/${WA_PHONE}`;
  afterChange({ enter: true, rebuild: true });
  renderExamples();
})();
