// Page behavior: setup tabs, copy buttons, editor tabs and the resizable demo window.
// Setup tabs (below lg): show one note at a time. A marker behind the buttons slides to the active one.
(() => {
  const list = document.querySelector('.setup-tabs');
  const mark = list.querySelector('.seg-mark');
  const buttons = [...list.querySelectorAll('button')];
  const place = () => {
    const on = buttons.find((x) => x.getAttribute('aria-selected') === 'true');
    if (!on.offsetWidth) return; // hidden from lg up
    mark.style.setProperty('--x', on.offsetLeft + 'px');
    mark.style.setProperty('--w', on.offsetWidth + 'px');
  };
  // Place the marker before it is allowed to move, so the page never loads with a slide.
  place();
  list.dataset.slide = '';
  requestAnimationFrame(() => mark.classList.add('ready'));
  // Font loading or a resize changes the button widths: follow without animating.
  new ResizeObserver(() => { mark.classList.remove('ready'); place(); requestAnimationFrame(() => mark.classList.add('ready')); }).observe(list);
  for (const b of buttons) b.addEventListener('click', () => {
    document.querySelector('.setup').dataset.active = b.dataset.tab;
    for (const x of buttons) x.setAttribute('aria-selected', x === b ? 'true' : 'false');
    place();
  });
})();

// Copy buttons: "Copy" gives way to a check that draws itself.
(() => {
  const status = document.getElementById('copy-status');
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  for (const btn of document.querySelectorAll('button[data-copy]')) {
    const code = btn.previousElementSibling;
    const msg = btn.querySelector('.copy-msg');
    let timer;
    const show = (state, text, ms) => {
      clearTimeout(timer);
      msg.textContent = text;
      btn.dataset.state = state;
      status.textContent = state === 'copied' ? 'Copied to clipboard' : '';
      timer = setTimeout(() => { delete btn.dataset.state; }, ms);
    };
    const fallback = () => {
      const r = document.createRange();
      r.selectNodeContents(code);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      show('manual', mac ? 'Press ⌘C' : 'Press Ctrl+C', 2000);
    };
    btn.addEventListener('click', () => {
      try { navigator.clipboard.writeText(btn.dataset.copy).then(() => show('copied', '', 1600), fallback); } catch (e) { fallback(); }
    });
  }
})();

// Editor tabs: index.html and build.css
(() => {
  const tabs = [...document.querySelectorAll('[role=tablist] .ed-tab')];
  const show = (t) => {
    for (const x of tabs) {
      const on = x === t;
      x.setAttribute('aria-selected', on);
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    }
  };
  // Phones: tabs, opening on the plugin's output. Wider: split view, both panes always visible.
  const phone = matchMedia('(max-width: 820px)');
  const layout = () => {
    if (phone.matches) show(document.getElementById('tab-css'));
    else for (const t of tabs) { t.setAttribute('aria-selected', t.id === 'tab-html'); document.getElementById(t.getAttribute('aria-controls')).hidden = false; }
  };
  layout();
  phone.addEventListener('change', layout);
  // Start build.css scrolled to the h1's rules, where the added lines sit inside each selector
  const css = document.getElementById('pane-css');
  const mark = [...css.querySelectorAll('.ln')].find((l) => l.textContent.startsWith('.text-\\[32px\\] {'));
  if (mark) css.scrollTop = mark.getBoundingClientRect().top - css.getBoundingClientRect().top - parseFloat(getComputedStyle(css).paddingTop);
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { if (phone.matches) show(t); });
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      show(n); n.focus();
    });
  });
})();

// Editor panes: measure the scrollbars, so the edge fade in main.css can leave them out
(() => {
  const measure = (pane) => {
    pane.style.setProperty('--bar-w', pane.offsetWidth - pane.clientWidth + 'px');
    pane.style.setProperty('--bar-h', pane.offsetHeight - pane.clientHeight + 'px');
  };
  const ro = new ResizeObserver((entries) => entries.forEach((e) => measure(e.target)));
  for (const pane of document.querySelectorAll('.ed-code')) ro.observe(pane);
})();

// Resizable window demo. The window stands in for a viewport from 390px to 920px wide;
// everything inside is drawn at the real computed value, scaled to the window's on-screen size.
(() => {
  const VMIN = 390, VCAP = 920, ANCHOR = 320; // VCAP: widest the window can be dragged
  // Tailwind values in px, keyed by breakpoint min-width (0 = unprefixed; the plugin anchors it at 320px).
  const props = {
    h:     { 0: 32, 768: 48, 1280: 72 },   // text-[32px] md:text-[48px] xl:text-[72px]
    p:     { 0: 16, 768: 19, 1280: 24 },   // text-base md:text-[19px] xl:text-2xl
    sub:   { 0: 14, 768: 20, 1280: 24 },   // text-sm md:text-xl xl:text-2xl
    eb:    { 0: 12, 768: 16, 1280: 18 },   // text-xs md:text-base xl:text-lg
    pad:   { 0: 20, 1024: 56 },            // p-5 lg:p-14
    pb:    { 0: 32, 1024: 96 },            // pb-8 lg:pb-24
    gap:   { 0: 20, 1024: 48 },            // gap-5 lg:gap-12
    photo: { 0: 220, 1024: 440 },          // h-[220px] lg:h-[440px]
    bpy:   { 0: 8, 1024: 20, 1280: 24 },   // py-2 lg:py-5 xl:py-6
    bpx:   { 0: 16, 1024: 36, 1280: 48 },  // px-4 lg:px-9 xl:px-12
    cta:   { 0: 14, 768: 20, 1280: 26 },   // text-sm md:text-xl xl:text-[26px]
    r:     { 0: 12, 1024: 20 },            // rounded-xl lg:rounded-[20px]
    pg:    { 0: 4, 1024: 20 },             // gap-1 lg:gap-5 (photos)
    gx:    { 0: 16, 1024: 40 },            // gap-x-4 lg:gap-x-10
    ebm:   { 0: 8, 1024: 20 },             // mb-2 lg:mb-5 (eyebrow)
    mt:    { 0: 12, 1024: 28 },            // mt-3 lg:mt-7 (subtitle, body)
  };
  // Unitless line heights that come with Tailwind's text-* sizes; the plugin interpolates them
  // as ratios, like the sizes. Arbitrary sizes (text-[26px]) set none, so the previous one holds.
  // The heading (leading-none), body (leading-[1.5]) and subtitle (leading-[1.1]) fix their own.
  const ratios = {
    'eb-lh':  { 0: 1 / 0.75, 768: 1.5, 1280: 1.75 / 1.125 }, // text-xs md:text-base xl:text-lg
    'cta-lh': { 0: 1.25 / 0.875, 768: 1.75 / 1.25 },        // text-sm md:text-xl (xl:text-[26px] keeps 1.4)
  };
  const stepped = (m, w) => { let v; for (const k of Object.keys(m).map(Number).sort((a, b) => a - b)) if (w >= k) v = m[k]; return v; };
  const fluid = (m, w) => {
    const pts = Object.keys(m).map(Number).sort((a, b) => a - b).map((k) => [k === 0 ? ANCHOR : k, m[k]]);
    if (w <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      if (w <= x1) return y0 + (y1 - y0) * (w - x0) / (x1 - x0);
    }
    return pts[pts.length - 1][1];
  };

  const $ = (id) => document.getElementById(id);
  const stage = $('stage'), win = $('win'), grab = $('grab'), mini = $('mini');
  const body = $('c-body');
  const clip = $('clip');
  let mode = 'fluid', v = VMIN;

  const maxPx = () => stage.clientWidth;
  // One fixed zoom for the full range, so you can compare sizes across widths. On a wide stage it is
  // ZMAX: a 1280px viewport fills the widest stage (1066px). On a narrow stage, the widest window
  // (VCAP) fills the stage instead, so no space stays empty. The zoom does not go below 0.45.
  const ZMAX = (1066 - 2) / 1280;
  const zoom = () => Math.max(Math.min((maxPx() - 2) / VCAP, ZMAX), 0.45);
  const vMax = () => Math.max(VMIN, Math.min(VCAP, Math.floor((maxPx() - 2) / zoom())));
  const pxFor = (vw) => vw * zoom() + 2;
  const vFor = (x) => (x - 2) / zoom();

  function render() {
    v = Math.min(v, vMax());
    const wPx = pxFor(v), s = zoom();
    const at = mode === 'fluid' ? fluid : stepped;
    win.style.width = wPx + 'px';
    // Lay the page out at its real width, then draw it at the fixed zoom.
    mini.style.width = v + 'px';
    mini.style.transform = `scale(${s})`;
    for (const k of Object.keys(props)) mini.style.setProperty('--' + k, at(props[k], v) + 'px');
    for (const k of Object.keys(ratios)) mini.style.setProperty('--' + k, at(ratios[k], v));
    body.classList.toggle('wide', v >= 768);
    mini.classList.toggle('narrow', v < 400);
    clip.style.height = mini.offsetHeight * s + 'px';
    grab.style.left = wPx + 'px';
    grab.style.bottom = 'auto';
    grab.style.height = win.offsetHeight + 'px';
    grab.style.right = 'auto';
    grab.setAttribute('aria-valuemax', vMax());
    grab.setAttribute('aria-valuenow', v);
    grab.setAttribute('aria-valuetext', v + ' pixels wide');
  }

  const setV = (n) => { v = Math.round(Math.max(VMIN, Math.min(vMax(), n))); render(); };

  let dragging = false;
  grab.addEventListener('pointerdown', (e) => {
    dragging = true; grab.classList.add('drag'); win.classList.remove('settle');
    grab.setPointerCapture(e.pointerId); e.preventDefault();
  });
  grab.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const x = e.clientX - stage.getBoundingClientRect().left;
    setV(vFor(x));
  });
  const end = () => { dragging = false; grab.classList.remove('drag'); };
  grab.addEventListener('pointerup', end);
  grab.addEventListener('pointercancel', end);
  grab.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 80 : 16;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') setV(v - step);
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') setV(v + step);
    else if (e.key === 'Home') setV(VMIN);
    else if (e.key === 'End') setV(vMax());
    else return;
    e.preventDefault();
  });

  // The stage's right margin (in index.html) leaves the grabber room inside the column.
  new ResizeObserver(render).observe(stage.parentElement);
  render();
})();
