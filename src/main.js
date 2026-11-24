// Page behavior: setup tabs, copy buttons, editor tabs and the resizable demo window.
// Setup tabs (below lg): show one note at a time.
document.querySelectorAll('.setup-tabs button').forEach(b => b.addEventListener('click', () => {
  const notes = document.querySelector('.setup');
  notes.dataset.active = b.dataset.tab;
  b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-selected', x === b ? 'true' : 'false'));
}));

// Copy buttons
for (const btn of document.querySelectorAll('button[data-copy]')) {
  btn.addEventListener('click', () => {
    const code = btn.previousElementSibling;
    const done = () => { btn.textContent = 'Copied'; setTimeout(() => (btn.textContent = 'Copy'), 1600); };
    const fallback = () => {
      const r = document.createRange();
      r.selectNodeContents(code);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      btn.textContent = 'Press ⌘C';
      setTimeout(() => (btn.textContent = 'Copy'), 2000);
    };
    try { navigator.clipboard.writeText(btn.dataset.copy).then(done, fallback); } catch (e) { fallback(); }
  });
}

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
  const phone = matchMedia('(max-width: 640px)');
  const layout = () => {
    if (phone.matches) show(document.getElementById('tab-css'));
    else for (const t of tabs) { t.setAttribute('aria-selected', t.id === 'tab-html'); document.getElementById(t.getAttribute('aria-controls')).hidden = false; }
  };
  layout();
  phone.addEventListener('change', layout);
  // Start build.css scrolled so the xl rule and the start of the appended block are in view
  const css = document.getElementById('pane-css');
  const mark = [...css.querySelectorAll('.ln')].find((l) => l.textContent.includes('.xl\\:text-\\[72px\\] { font-size'));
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

// Resizable window demo. The window stands in for a viewport from 390px to 1280px wide;
// everything inside is drawn at the real computed value, scaled to the window's on-screen size.
(() => {
  const VMIN = 390, VMAX = 1280, VCAP = 920, ANCHOR = 320; // VCAP: widest the window can be dragged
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
  // One fixed zoom for the whole range: the 1280px (xl) viewport fills the stage, and every
  // narrower viewport is drawn at that same zoom, so sizes compare honestly across widths.
  // On a phone that zoom would be tiny, so it never drops below 0.45; the range then
  // stops where the window fills the stage (about 790px on a 390px phone).
  const zoom = () => Math.max((maxPx() - 2) / VMAX, 0.45);
  const vMax = () => Math.max(VMIN, Math.min(VCAP, Math.floor((maxPx() - 2) / zoom())));
  const pxFor = (vw) => vw * zoom() + 2;
  const vFor = (x) => (x - 2) / zoom();

  function render() {
    v = Math.min(v, vMax());
    const wPx = pxFor(v), s = zoom();
    const f = (k) => (mode === 'fluid' ? fluid : stepped)(props[k], v);
    win.style.width = wPx + 'px';
    // Lay the page out at its real width, then draw it at the fixed zoom.
    mini.style.width = v + 'px';
    mini.style.transform = `scale(${s})`;
    for (const k of Object.keys(props)) mini.style.setProperty('--' + k, f(k) + 'px');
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

  // The grabber sits outside the window; leave it room inside the column.
  const fit = () => { stage.style.marginRight = '22px'; render(); };
  new ResizeObserver(fit).observe(stage.parentElement);
  fit();
})();
