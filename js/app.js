/* aripter.kz — конструктор бабл-букв */
(() => {
  'use strict';

  /* ================= Настройки ================= */
  const WA_PHONE = '77755386696';            // +7 775 538 66 96
  const PRICES = { 10: 2000, 15: 2500 };     // ₸ за одну букву
  const MAX_LETTERS = 15;
  const STORE_KEY = 'aripter:v1';

  // Цвета, которые есть в наличии. id — английское название пластика.
  const COLORS = [
    { id: 'sakura',     hex: '#F7C3D2', ru: 'Сакура',          kz: 'Сакура' },             // Sakura pink
    { id: 'pink',       hex: '#FF6FA8', ru: 'Розовый',         kz: 'Қызғылт' },            // Pink
    { id: 'red',        hex: '#E03A3E', ru: 'Красный',         kz: 'Қызыл' },              // Red
    { id: 'hotyellow',  hex: '#FFB700', ru: 'Ярко-жёлтый',     kz: 'Ашық сары' },          // Hot yellow
    { id: 'yellow',     hex: '#FFE45C', ru: 'Жёлтый',          kz: 'Сары' },               // Yellow
    { id: 'creamgreen', hex: '#CDE7B4', ru: 'Кремово-зелёный', kz: 'Кремді жасыл' },       // Cream green
    { id: 'forest',     hex: '#2F6B42', ru: 'Лесной зелёный',  kz: 'Орман жасылы' },       // Forest green
    { id: 'sky',        hex: '#8CCDF2', ru: 'Небесно-голубой', kz: 'Көгілдір' },           // Sky blue
    { id: 'taro',       hex: '#B9A2D8', ru: 'Таро',            kz: 'Таро' },               // Taro purple
    { id: 'wood',       hex: '#BC8A5F', ru: 'Дерево',          kz: 'Ағаш' }                // Wooden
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
  const RAINBOW = ['red', 'hotyellow', 'yellow', 'creamgreen', 'forest', 'sky', 'taro', 'pink'];
  const PASTEL = ['sakura', 'yellow', 'creamgreen', 'sky', 'taro'];
  const PALETTES = [
    PASTEL, RAINBOW,
    ['sakura', 'pink', 'red'],
    ['sky', 'taro', 'sakura'],
    ['forest', 'creamgreen', 'wood'],
    ['hotyellow', 'yellow', 'creamgreen'],
    ['wood', 'sakura', 'creamgreen', 'sky']
  ];

  const ex = (text, size, bg, pairs) => ({ text, size, bg, styles: pairs.map(p => { const [c, t = 'plain'] = p.split(':'); return { c, t }; }) });
  const EXAMPLES = [
    ex('АЙША',    15, '#FFE7F1', ['sakura', 'taro', 'sky', 'creamgreen']),
    ex('ӘЛИХАН',  15, '#E3F1FB', ['sky:stars', 'forest', 'sky:stars', 'forest', 'sky:stars', 'forest']),
    ex('MIA',     10, '#FFF1D6', ['pink:daisy', 'hotyellow:daisy', 'pink:daisy']),
    ex('АЙҒЕРІМ', 10, '#F1E9FF', ['taro:hearts', 'sakura:hearts', 'pink:hearts', 'sakura:hearts', 'taro:hearts', 'sakura:hearts', 'pink:hearts']),
    ex('LOVE',    15, '#FFE4E1', ['red', 'pink:hearts', 'red', 'pink:hearts']),
    ex('ТИМУР',   10, '#E8F4E0', ['forest:teddy', 'wood:knit', 'forest:teddy', 'wood:knit', 'forest:teddy'])
  ];

  /* Геометрия букв (в единицах SVG при font-size 100) */
  const FS = 100, SW = 12, GAP = 2, WORD_GAP = 46, BOX_PAD = 7;
  const UNPICKED = '#D3D3D6'; // буква без выбранного цвета — серый «шарик»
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
    styles: [],                    // { c: id цвета | null (ещё не выбран), t: id узора }
    def: { c: null, t: 'plain' },  // выбор, сделанный до ввода имени
    cur: 0,                        // текущая буква — красим по одной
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
  const colorName = id => (C[id] ? C[id][state.lang] : '—');
  const colorHex = id => (C[id] ? C[id].hex : UNPICKED);
  const unpicked = () => state.styles.findIndex(s => !s.c);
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
    // «Надутый шарик»: размытая форма буквы служит картой высот,
    // по ней считается объёмное освещение и блик.
    let out = `
      <filter id="inflate" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="8" result="h"/>
        <feDiffuseLighting in="h" surfaceScale="10" diffuseConstant="1" lighting-color="#fff" result="d">
          <feDistantLight azimuth="235" elevation="50"/>
        </feDiffuseLighting>
        <feSpecularLighting in="h" surfaceScale="10" specularConstant=".5" specularExponent="20" lighting-color="#fff" result="s">
          <feDistantLight azimuth="235" elevation="60"/>
        </feSpecularLighting>
        <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1=".74" k2=".36" result="c"/>
        <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
        <feComposite in="c" in2="s2" operator="arithmetic" k2="1" k3=".4" result="c2"/>
        <feComposite in="c2" in2="SourceAlpha" operator="in"/>
      </filter>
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
    const hex = colorHex(st.c);
    const tex = T[st.t] ? st.t : 'plain';
    const outer = svg('g', { class: 'L', 'data-i': idx });
    // рамка текущей буквы (высота задаётся в buildWords)
    const selbox = svg('rect', { class: 'selbox', x: m.x - SW / 2 - BOX_PAD, width: m.w + SW + BOX_PAD * 2, rx: 12 });
    const inner = svg('g', { class: 'inner' });
    const body = svg('g', { filter: 'url(#inflate)' });
    body.append(glyph(ch, { fill: hex, stroke: hex }));
    if (tex !== 'plain' && st.c) {
      const mid = `m${id}-${idx}`;
      const mask = svg('mask', { id: mid, maskUnits: 'userSpaceOnUse', x: m.x - SW, y: m.y - SW, width: m.w + SW * 2, height: m.h + SW * 2 });
      mask.append(glyph(ch, { fill: '#fff', stroke: '#fff' }));
      defs.append(mask);
      body.append(svg('rect', {
        x: m.x - SW / 2 - 2, y: m.y - SW / 2 - 2, width: m.w + SW + 4, height: m.h + SW + 4,
        fill: `url(#tx-${tex}-${isLight(hex) ? 'd' : 'l'})`, mask: `url(#${mid})`
      }));
    }
    inner.append(body);
    outer.append(selbox, inner);
    outer._selbox = selbox;
    return outer;
  }

  /** Собирает слова в SVG. Возвращает {words:[{el,w}], top, bottom} */
  function buildWords(text, styles, opts = {}) {
    const id = ++uid;
    const words = text.trim().split(/ +/).filter(Boolean);
    let idx = 0, top = Infinity, bottom = -Infinity;
    const groups = [];
    const built = words.map((word, wi) => {
      const chars = [...word];
      const el = svg('svg', { class: 'word' + (opts.enter ? ' enter' : ''), role: 'img', 'aria-label': word });
      const defs = svg('defs');
      el.append(defs);
      let x = 0;
      chars.forEach(ch => {
        const m = metric(ch);
        const g = letterGroup(ch, m, styles[idx] || { c: null, t: 'plain' }, idx, defs, `${id}w${wi}`);
        g.setAttribute('transform', `translate(${(x - (m.x - SW / 2)).toFixed(2)} 0)`);
        g.style.setProperty('--k', idx);
        el.append(g);
        groups.push(g);
        x += m.w + SW + GAP;
        top = Math.min(top, m.y - SW / 2);
        bottom = Math.max(bottom, m.y + m.h + SW / 2);
        idx++;
      });
      return { el, w: x - GAP };
    });
    // одинаковая высота рамки у всех букв
    groups.forEach(g => {
      g._selbox.setAttribute('y', top - BOX_PAD);
      g._selbox.setAttribute('height', bottom - top + BOX_PAD * 2);
    });
    const pad = BOX_PAD + 2;
    top -= pad; bottom += pad;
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
    const styles = ghost ? [...text].map(() => ({ ...state.def })) : state.styles;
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
    const n = letters().length;
    if (state.cur >= n) state.cur = Math.max(0, n - 1);
    $$('.L', preview).forEach(g => g.classList.toggle('cur', n > 0 && +g.dataset.i === state.cur));
    $('#stageHint').classList.toggle('off', n === 0);
    renderStepper();
    renderSwatchState();
  }

  preview.addEventListener('click', e => {
    const g = e.target.closest('.L');
    if (!g || !letters().length) return;
    setCur(+g.dataset.i);
  });

  function setCur(i) {
    const n = letters().length;
    if (!n) return;
    state.cur = (i + n) % n;
    navigator.vibrate?.(8);
    syncSelectionView();
  }

  /* ================= Выбор буквы: «Буква 1 из 3» ================= */
  let thumbBuilt = null;
  function renderStepper() {
    const L = letters(), n = L.length;
    const box = $('#stepper');
    box.classList.toggle('empty', n === 0);
    $('#prevLetter').disabled = n < 2;
    $('#nextLetter').disabled = n < 2;
    const title = $('#stTitle');
    const thumb = $('#stThumb');
    if (!n) {
      title.textContent = t('stepAll');
      $('#stHint').textContent = t('stepAllHint');
      thumb.replaceChildren();
      thumbBuilt = null;
      return;
    }
    const ch = L[state.cur];
    title.innerHTML = '';
    title.append(t('stepTitle', { i: state.cur + 1, n }));
    const s = document.createElement('span');
    s.textContent = ` · ${ch}`;
    title.append(s);
    $('#stHint').textContent = t('stepHint');
    ensureFont(ch).then(() => {
      thumbBuilt = buildWords(ch, [state.styles[state.cur]]);
      thumb.replaceChildren(...thumbBuilt.words.map(w => w.el));
      layoutWords(thumb, thumbBuilt, 60);
    });
  }
  $('#prevLetter').addEventListener('click', () => setCur(state.cur - 1));
  $('#nextLetter').addEventListener('click', () => setCur(state.cur + 1));

  /* ================= Цвета и узоры ================= */
  function renderSwatches() {
    const box = $('#swatches');
    box.replaceChildren(...COLORS.map(c => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sw' + (isLight(c.hex) ? ' light' : '');
      b.dataset.c = c.id;
      b.style.setProperty('--c', c.hex);
      b.title = c[state.lang];
      const ball = document.createElement('i');
      const name = document.createElement('span');
      name.textContent = c[state.lang];
      b.append(ball, name);
      return b;
    }));
    renderTextures();
  }
  function renderTextures() {
    const box = $('#textures');
    const baseHex = colorHex(activeStyle().c);
    const v = isLight(baseHex) ? 'd' : 'l';
    box.replaceChildren(...TEXTURES.map(tx => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tx';
      b.dataset.t = tx.id;
      const s = svg('svg', { viewBox: '0 0 56 56', 'aria-hidden': 'true' }, [
        svg('rect', { width: 56, height: 56, fill: baseHex }),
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
    return letters().length ? (state.styles[state.cur] || state.def) : state.def;
  }
  let lastActiveColor;
  function renderSwatchState() {
    const a = activeStyle();
    $$('.sw').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === a.c)));
    if (lastActiveColor !== a.c) { lastActiveColor = a.c; renderTextures(); }
    $$('.tx').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === a.t)));
  }

  /**
   * Красим текущую букву. Буквы, у которых цвет ещё не выбран,
   * получают этот же выбор — так первый цвет сразу ложится на всё имя.
   */
  function applyStyle(patch) {
    const n = letters().length;
    if (!n) { Object.assign(state.def, patch); afterChange({ rebuild: true }); return; }
    const targets = new Set([state.cur]);
    state.styles.forEach((s, i) => { if (!s.c) targets.add(i); });
    targets.forEach(i => Object.assign(state.styles[i], patch));
    afterChange({ pop: [...targets] });
  }
  $('#swatches').addEventListener('click', e => {
    const b = e.target.closest('.sw');
    if (b) applyStyle({ c: b.dataset.c });
  });
  $('#textures').addEventListener('click', e => {
    const b = e.target.closest('.tx');
    if (b) applyStyle({ t: b.dataset.t });
  });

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
    const targets = [...Array(n).keys()];
    const shift = Math.floor(Math.random() * RAINBOW.length);
    targets.forEach((i, k) => { state.styles[i].c = RAINBOW[(k + shift) % RAINBOW.length]; });
    afterChange({ pop: targets });
  });
  $('#randomBtn').addEventListener('click', () => {
    const n = letters().length;
    if (!n) return nudgeName();
    const targets = [...Array(n).keys()];
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const pal = pick(PALETTES);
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
    fitStyles();
    const changed = prevLetters !== letters().join('');
    afterChange({ enter: changed && prevLetters.length === 0, rebuild: changed });
  }
  /**
   * Подгоняет список стилей под число букв. Новая буква получает общий цвет,
   * если все буквы одинаковые (или выбор сделан до ввода имени), иначе — без цвета.
   */
  function fitStyles() {
    const n = letters().length, s = state.styles;
    const uniform = s.length && s.every(x => x.c && x.c === s[0].c && x.t === s[0].t) ? s[0] : null;
    const base = s.length ? uniform : state.def;
    while (s.length < n) s.push(base ? { ...base } : { c: null, t: 'plain' });
    s.length = n;
    if (state.cur >= n) state.cur = Math.max(0, n - 1);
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
    const needColor = n > 0 && unpicked() >= 0;
    const calc = $('#totalCalc');
    calc.classList.toggle('warn', needColor);
    calc.textContent = needColor
      ? t('needColor')
      : n
        ? t('totalCalc', { n, w: plural(n, t('letterWords')), p: money(price) })
        : t('totalEmpty', { p: money(PRICES[10]) });
    // счётчик
    $('#counterText').textContent = t('counter', { n });
    $('#counterFill').style.width = `${(n / MAX_LETTERS) * 100}%`;
    $('.counter').classList.toggle('full', n >= MAX_LETTERS);
    $('.field').classList.toggle('has', state.text.length > 0);
    $('#orderBtn').classList.toggle('disabled', n === 0 || needColor);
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
    const code = s => {
      const ci = COLORS.findIndex(x => x.id === s.c), ti = TEXTURES.findIndex(x => x.id === s.t);
      return (ci < 0 ? 'z' : ci.toString(36)) + Math.max(0, ti);
    };
    const c = state.styles.map(code).join('');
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
    if (!letters().length) { e.preventDefault(); nudgeName(); return; }
    const u = unpicked();
    if (u >= 0) {
      e.preventDefault();
      toast(t('needColor'));
      setCur(u);
      setTab('color');
      $('#step-color').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    updateOrderLink();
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
    state.cur = 0;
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
      if (Array.isArray(saved.styles)) state.styles = saved.styles.map(s => ({ c: C[s?.c] ? s.c : null, t: T[s?.t] ? s.t : 'plain' }));
      if (saved.def) state.def = { c: C[saved.def.c] ? saved.def.c : null, t: T[saved.def.t] ? saved.def.t : 'plain' };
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
        state.styles.push({ c: c ? c.id : null, t: tx ? tx.id : 'plain' });
      }
      if (state.styles[0]) state.def = { ...state.styles[0] };
      state.cur = 0;
      if (DICT[h.get('lang')]) state.lang = h.get('lang');
      history.replaceState(null, '', location.pathname + location.search);
    }
    fitStyles();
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
