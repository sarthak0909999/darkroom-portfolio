// language: JavaScript (ES2020), file: darkroom-portfolio/script.js, target: modern browsers, zero dependencies
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s) => document.querySelector(s);
  const chapters = [...document.querySelectorAll('.chapter')];
  const projects = [...document.querySelectorAll('.project')];
  const caseEl = $('#case');
  const palette = $('#palette');
  const film = $('#film');
  const input = $('#palette-input');
  const list = $('#palette-list');
  let lastFocus = null;

  $('#year').textContent = String(new Date().getFullYear());

  // ---- HUD: scroll position drives time, rail, grid drift and figure parallax ----
  const rail = $('#hud-rail');
  const grid = $('.hud__grid');
  const clock = $('#hud-time');
  const figure = $('.hero__shot');
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const p = Math.min(1, Math.max(0, scrollY / max));
      rail.style.width = `${(p * 100).toFixed(2)}%`;
      grid.style.setProperty('--grid-shift', `${(-p * 90).toFixed(1)}px`);
      const totalSeconds = Math.floor(p * 60);
      const frames = Math.floor((p * 60 % 1) * 25);
      clock.textContent = `00:00:${String(totalSeconds).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
      if (figure) {
        const hero = $('#identity');
        const local = Math.min(1, Math.max(0, scrollY / Math.max(1, hero.offsetHeight * 0.8)));
        figure.style.setProperty('--sy', `${(local * 46).toFixed(1)}px`);
      }
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- chapter readout ----
  // the observer only fires when a chapter crosses a thin mid-viewport band,
  // so the same sync also runs on demand (film open/close) - a stale readout
  // used to survive some scroll jumps
  function hudSync() {
    const band = innerHeight * 0.46;
    const hit = chapters.find((c) => { const b = c.getBoundingClientRect(); return b.top <= band && b.bottom >= band; });
    if (!hit) return;
    $('#hud-chapter').textContent = hit.dataset.chapter;
    $('#hud-fig').textContent = hit.dataset.fig;
    const i = chapters.indexOf(hit) + 1;
    $('#hud-frame').textContent = `FRAME ${String(i).padStart(3, '0')} / ${String(chapters.length).padStart(3, '0')}`;
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) hudSync();
    }, { rootMargin: '-45% 0px -50% 0px' });
    chapters.forEach((c) => io.observe(c));
  }

  // ---- cursor ----
  if (fine && !reduce) {
    const cursor = $('.cursor');
    const ring = $('.cursor__ring');
    const dot = $('.cursor__dot');
    const label = $('.cursor__label');
    let tx = innerWidth / 2, ty = innerHeight / 2, rx = tx, ry = ty, dx = tx, dy = ty;
    addEventListener('pointermove', (e) => {
      tx = e.clientX; ty = e.clientY;
      cursor.classList.add('is-live');
      const hit = e.target.closest('[data-cursor]');
      const kind = hit ? hit.dataset.cursor : '';
      cursor.classList.toggle('is-view', kind === 'view');
      label.textContent = kind === 'view' ? 'OPEN' : '';
    }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.classList.remove('is-live'));
    const tick = () => {
      rx += (tx - rx) * 0.16; ry += (ty - ry) * 0.16;
      dx += (tx - dx) * 0.45; dy += (ty - dy) * 0.45;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      dot.style.transform = `translate3d(${dx}px,${dy}px,0)`;
      label.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const b = el.getBoundingClientRect();
        el.style.transform = `translate3d(${((e.clientX - b.left - b.width / 2) * 0.14).toFixed(1)}px,${((e.clientY - b.top - b.height / 2) * 0.14).toFixed(1)}px,0)`;
      }, { passive: true });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    projects.forEach((p) => {
      p.addEventListener('pointermove', (e) => {
        const b = p.querySelector('.project__visual').getBoundingClientRect();
        p.style.setProperty('--ry', `${(((e.clientX - b.left) / b.width - 0.5) * 14).toFixed(1)}deg`);
      }, { passive: true });
      p.addEventListener('pointerleave', () => p.style.setProperty('--ry', '0deg'));
    });
  }

  // ---- case panel with iris cut ----
  function withTransition(commit) {
    if (document.startViewTransition && !reduce) document.startViewTransition(commit);
    else commit();
  }
  function openCase(project) {
    lastFocus = document.activeElement;
    withTransition(() => {
      $('#case-title').textContent = project.dataset.title;
      $('#case-copy').textContent = project.dataset.copy;
      $('#case-type').textContent = project.dataset.type;
      $('#case-services').textContent = project.dataset.services;
      $('#case-year').textContent = project.dataset.year || '—';
      const link = $('#case-link');
      if (project.dataset.link) {
        link.href = project.dataset.link;
        link.hidden = false;
      } else {
        link.hidden = true;
      }
      caseEl.hidden = false;
      document.body.style.overflow = 'hidden';
    });
    $('#case-close').focus();
  }
  function closeCase() {
    withTransition(() => {
      caseEl.hidden = true;
      document.body.style.overflow = '';
    });
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  projects.forEach((p) => {
    // the article keeps its semantics; a native inner button carries the activation
    // (role="button" on <article> is invalid ARIA) and announces "Open case: <title>"
    p.querySelector('.project__hit').addEventListener('click', () => openCase(p));
  });
  function keepFocusIn(dialog, e) {
    if (e.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll('a[href]:not([hidden]), button:not([hidden]), input:not([hidden]), [tabindex]:not([tabindex="-1"])')]
      .filter((el) => !el.disabled && el.getClientRects().length);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  caseEl.addEventListener('keydown', (e) => keepFocusIn(caseEl, e));
  $('#case-close').addEventListener('click', closeCase);
  caseEl.addEventListener('click', (e) => { if (e.target === caseEl) closeCase(); });

  // ---- command palette ----
  const commands = [
    ...chapters.map((c) => ({ label: c.dataset.chapter, meta: 'CHAPTER', id: c.id, kind: 'chapter' })),
    ...projects.map((p, i) => ({ label: p.dataset.title, meta: `CASE ${String(i + 1).padStart(2, '0')}`, index: i, kind: 'project' }))
  ];
  let filtered = commands;
  let active = 0;
  function renderPalette(query) {
    const q = query.trim().toLowerCase();
    filtered = commands.filter((c) => !q || c.label.toLowerCase().includes(q) || c.meta.toLowerCase().includes(q));
    active = 0;
    list.replaceChildren();
    filtered.forEach((c, i) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      const name = document.createElement('span');
      name.textContent = c.label;
      const meta = document.createElement('small');
      meta.textContent = c.meta;
      li.append(name, meta);
      li.addEventListener('click', () => runCommand(c));
      list.appendChild(li);
    });
    if (!filtered.length) {
      const li = document.createElement('li');
      li.textContent = 'no match';
      list.appendChild(li);
    }
  }
  function runCommand(c) {
    closePalette();
    if (c.kind === 'film') { openFilm(); return; }
    if (c.kind === 'chapter') {
      const el = document.getElementById(c.id);
      if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    } else {
      openCase(projects[c.index]);
    }
  }
  function openPalette() {
    lastFocus = document.activeElement;
    palette.hidden = false;
    input.value = '';
    renderPalette('');
    input.focus();
  }
  function closePalette() {
    palette.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $('#cmd-open').addEventListener('click', openPalette);
  commands.push({ label: 'Watch the film', meta: 'COMMAND', kind: 'film' });
  $('#palette-close').addEventListener('click', closePalette);
  palette.addEventListener('click', (e) => { if (e.target === palette) closePalette(); });
  palette.addEventListener('keydown', (e) => keepFocusIn(palette, e));
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette.hidden ? openPalette() : closePalette(); }
    if (e.key === 'Escape') { if (!palette.hidden) closePalette(); else if (!film.hidden) closeFilm(); else if (!caseEl.hidden) closeCase(); }
    if (film.hidden) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); filmShow(filmIndex + 1); }
    if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); filmShow(filmIndex - 1); }
  });
  input.addEventListener('input', () => renderPalette(input.value));
  input.addEventListener('keydown', (e) => {
    if (!filtered.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + filtered.length) % filtered.length;
      [...list.querySelectorAll('li[role="option"]')].forEach((li, i) => li.setAttribute('aria-selected', i === active ? 'true' : 'false'));
      list.querySelectorAll('li')[active].scrollIntoView({ block: 'nearest' });
    }
    if (e.key === 'Enter') { e.preventDefault(); runCommand(filtered[active]); }
  });

  // ---- tool-chip parallax field ----
const GLYPHS = {
  ts: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><text x="12" y="16" text-anchor="middle" font-size="7" fill="currentColor" stroke="none" font-family="monospace">TS</text></svg>',
  js: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><text x="12" y="16" text-anchor="middle" font-size="7" fill="currentColor" stroke="none" font-family="monospace">JS</text></svg>',
  three: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 4l8 15H4z"/><path d="M4 19h16"/></svg>',
  gsap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 17c3-8 5 4 7-2s3 6 5 1 4-4 6-6"/></svg>',
  audio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/></svg>',
  css: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><text x="12" y="16" text-anchor="middle" font-size="6.5" fill="currentColor" stroke="none" font-family="monospace">CSS</text></svg>',
  transitions: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="3.5" y="4.5" width="12" height="15" rx="2"/><path d="M8.5 4.5v15M20 8.5v11a2 2 0 01-2 2h-8" opacity=".55"/></svg>',
  observer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4 4v16h16"/><rect x="9" y="9" width="9" height="9" rx="1" opacity=".55"/></svg>',
  raf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/></svg>',
  vercel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 5l9 14H3z"/></svg>',
  git: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="6" cy="6" r="2.4"/><circle cx="6" cy="18" r="2.4"/><circle cx="18" cy="12" r="2.4"/><path d="M6 8.4v7.2M8.4 6h4.2a3 3 0 013 3v.6"/></svg>',
};
// every label below is attested somewhere in this project: TypeScript / WebGL /
// Motion / Sound come from the project data-services copy on the work rows,
// JavaScript and CSS from the footer credit and the file itself, Vercel from the
// same data plus README + site-deploy/deploy.ps1, View Transitions from the
// README effect list and the case-panel implementation, Web Audio /
// IntersectionObserver / requestAnimationFrame from this file's own API usage,
// GitHub from the real contact link. Tools the reference showed but nothing in
// this project verifies (React, Next.js, GSAP, Node.js, Figma) are excluded.
const STACK = [
  { label: 'TypeScript', glyph: 'ts' },
  { label: 'JavaScript', glyph: 'js' },
  { label: 'WebGL', glyph: 'three' },
  { label: 'Motion', glyph: 'gsap' },
  { label: 'Sound', glyph: 'audio' },
  { label: 'Web Audio', glyph: 'audio' },
  { label: 'CSS', glyph: 'css' },
  { label: 'View Transitions', glyph: 'transitions' },
  { label: 'Vercel', glyph: 'vercel' },
  { label: 'GitHub', glyph: 'git' },
  { label: 'IntersectionObserver', glyph: 'observer' },
  { label: 'rAF', glyph: 'raf' },
];
// spots are percentages of the chip field; the CSS top clamp keeps every chip
// clear of the fixed HUD bar at any viewport height. Left-column spots stay
// above the copy block or below its bottom edge so none hides behind its scrim.
const CHIP_SPOTS = [
  { x: '4%', y: '12%', d: 0.5 }, { x: '14%', y: '77%', d: 0.8 }, { x: '27%', y: '20%', d: 0.6 },
  { x: '46%', y: '76%', d: 1.0 }, { x: '45%', y: '13%', d: 0.7 }, { x: '66%', y: '55%', d: 1.2 },
  { x: '63%', y: '14%', d: 0.9 }, { x: '70%', y: '30%', d: 0.6 }, { x: '78%', y: '13%', d: 1.1 },
  { x: '82%', y: '52%', d: 0.8 }, { x: '88%', y: '24%', d: 1.2 }, { x: '74%', y: '70%', d: 1.0 },
];
const chipsEl = $('#chips');
if (chipsEl) {
  STACK.forEach((tool, i) => {
    const spot = CHIP_SPOTS[i % CHIP_SPOTS.length];
    const chip = document.createElement('div');
    chip.className = 'chip';
    // spots in the right half land on the pale figure - those chips flip to
    // dark cards so they read on paper (see .chip--on-figure in the CSS)
    if (parseFloat(spot.x) >= 60) chip.classList.add('chip--on-figure');
    chip.style.setProperty('--x', spot.x);
    chip.style.setProperty('--y', spot.y);
    chip.style.setProperty('--d', spot.d);
    chip.style.setProperty('--fdur', `${6 + (i % 4)}s`);
    chip.style.setProperty('--fdel', `${(i % 5) * 0.4}s`);
    const fig = String(i + 1).padStart(2, '0');
    chip.innerHTML = `<div class="chip__in"><span class="chip__fig" aria-hidden="true">FIG. ${fig}</span>${GLYPHS[tool.glyph]}<b>${tool.label}</b><span class="chip__t" aria-hidden="true">T/${fig}</span></div>`;
    chipsEl.appendChild(chip);
  });
}
if (fine && !reduce && chipsEl && 'IntersectionObserver' in window) {
  let px = 0, py = 0, tpx = 0, tpy = 0, heroLive = false;
  new IntersectionObserver(([e]) => { heroLive = e.isIntersecting; }, { threshold: 0 }).observe($('#identity'));
  addEventListener('pointermove', (e) => {
    tpx = (e.clientX / innerWidth - 0.5) * 2;
    tpy = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });
  const chipTick = () => {
    if (heroLive) {
      px += (tpx - px) * 0.06; py += (tpy - py) * 0.06;
      chipsEl.style.setProperty('--px', (px * 26).toFixed(2));
      chipsEl.style.setProperty('--py', (py * 18).toFixed(2));
    }
    requestAnimationFrame(chipTick);
  };
  requestAnimationFrame(chipTick);
}

// ---- watch the film ----
// the project ships no video or audio file (assets/ holds stills only): the
// film is a real cinematic scene viewer over those stills + real project
// copy, not faked footage, and the sound control is labelled unavailable
// instead of synthesising a track. Timecode and progress derive from one
// per-scene clock so they stay accurate whether a scene is reached by the
// auto-advance, keyboard, wheel, or touch.
const scenes = [...document.querySelectorAll('.scene')];
let filmIndex = 0, filmClock = null, filmTimer = null, wheelAcc = 0, touchY = null;
const SCENE_SECONDS = 4;
$('#film-total').textContent = String(scenes.length).padStart(2, '0');

function filmElapsed() {
  return filmClock ? Math.min(SCENE_SECONDS, (performance.now() - filmClock) / 1000) : 0;
}
function filmTimecode() {
  const t = filmIndex * SCENE_SECONDS + filmElapsed();
  const total = Math.floor(t), frames = Math.floor((t % 1) * 25);
  const stamp = `00:00:${String(total).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
  $('#film-time').textContent = stamp;
  const hello = $('#scene-hello-time');
  if (hello) hello.textContent = stamp;
  $('#film-progress').style.width = `${(((filmIndex + filmElapsed() / SCENE_SECONDS) / scenes.length) * 100).toFixed(2)}%`;
}
function filmShow(i, user) {
  filmIndex = Math.max(0, Math.min(scenes.length - 1, i));
  filmClock = performance.now();
  scenes.forEach((s, n) => s.classList.toggle('is-active', n === filmIndex));
  $('#film-no').textContent = String(filmIndex + 1).padStart(2, '0');
  $('#film-name').textContent = scenes[filmIndex].dataset.name;
  filmTimecode();
  // brief distortion beat on each chapter change - skipped under reduced-motion
  scenes.forEach((s) => s.classList.remove('is-glitching'));
  const live = scenes[filmIndex];
  void live.offsetWidth;
  if (!reduce) live.classList.add('is-glitching');
  if (user) filmAuto();
}
function filmAuto() {
  clearTimeout(filmTimer);
  if (film.hidden || filmIndex >= scenes.length - 1) return;
  filmTimer = setTimeout(() => {
    if (film.hidden) return;
    filmShow(filmIndex + 1);
    filmAuto();
  }, SCENE_SECONDS * 1000);
}
function openFilm() {
  lastFocus = document.activeElement;
  film.hidden = false;
  document.body.style.overflow = 'hidden';
  filmShow(0);
  filmAuto();
  // entry curtain: a brief pale HELLO card before chapter 01, like the reference.
  // reduced-motion gets the plain state change instead of the animation.
  const curtain = $('#film-curtain');
  if (curtain) {
    curtain.classList.add('is-on');
    setTimeout(() => curtain.classList.remove('is-on'), reduce ? 500 : 1150);
  }
  $('#film-close').focus();
}
function closeFilm() {
  film.hidden = true;
  document.body.style.overflow = '';
  filmClock = null;
  clearTimeout(filmTimer);
  scenes.forEach((s) => s.classList.remove('is-glitching'));
  hudSync();
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
$('#hero-film').addEventListener('click', openFilm);
$('#film-close').addEventListener('click', closeFilm);
$('#film-prev').addEventListener('click', () => filmShow(filmIndex - 1, true));
$('#film-next').addEventListener('click', () => filmShow(filmIndex + 1, true));
film.addEventListener('keydown', (e) => keepFocusIn(film, e));
film.addEventListener('wheel', (e) => {
  e.preventDefault();
  wheelAcc += e.deltaY;
  if (Math.abs(wheelAcc) < 220) return;
  filmShow(filmIndex + (wheelAcc > 0 ? 1 : -1), true);
  wheelAcc = 0;
}, { passive: false });
// touch: vertical swipe moves scenes, like the wheel path
film.addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; }, { passive: true });
film.addEventListener('touchend', (e) => {
  if (touchY === null) return;
  const dy = e.changedTouches[0].clientY - touchY;
  touchY = null;
  if (Math.abs(dy) < 44) return;
  filmShow(filmIndex + (dy < 0 ? 1 : -1), true);
}, { passive: true });
setInterval(() => { if (!film.hidden) filmTimecode(); }, 100);

// film scene content derives from the live project rows
const stacksEl = $('#scene-stacks');
if (stacksEl) {
  // film TOOLKIT scene: same verified labels, grouped - scene text is real content,
// so unlike the hero chips this list is exposed to assistive tech
[['MAIN', STACK.slice(0, 6)], ['CRAFT', STACK.slice(6, 10)], ['ENGINE', STACK.slice(10, 12)]].forEach(([name, list]) => {
    const li = document.createElement('li');
    li.textContent = `${name} / ${list.map(t => t.label).join(' · ')}`;
    stacksEl.appendChild(li);
  });
}
const creditsEl = $('#scene-credits');
if (creditsEl) {
  projects.forEach((p, i) => {
    const li = document.createElement('li');
    const b = document.createElement('b');
    b.textContent = p.dataset.title;
    const s = document.createElement('span');
    s.textContent = `${p.dataset.type} · ${p.dataset.year || '—'} · ${String(i + 1).padStart(2, '0')}/${String(projects.length).padStart(2, '0')}`;
    li.append(b, s);
    creditsEl.appendChild(li);
  });
}

// ---- silhouette cut-out: flat paper shape with a distance-field soft edge ----
// technique extracted from the reference's stage textures (a flat white figure with
// a blurred alpha rim) and rebuilt from this project's own portrait. Runs on the
// client so no new binary asset ships; if the canvas read fails, the original
// brightened photo treatment stays in place.
function silhouetteFrom(img, w, h, crop) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  // crop tightens the figure in frame (top and bottom of the source photo are
  // empty elevator) so the head-and-shoulders fills the portrait box like the
  // reference silhouette does
  const k = crop || 0;
  const sy = img.naturalHeight * k;
  const sh = img.naturalHeight * (1 - k * 1.35);
  ctx.drawImage(img, 0, sy, img.naturalWidth, sh, 0, 0, w, h);
  const d = ctx.getImageData(0, 0, w, h);
  const px = d.data;
  const n = w * h;
  // 1. luminance with a steep S-curve: the portrait is continuous tone (measured
  //    histogram: background mass below 0.25, figure spread 0.30-0.85), so the
  //    curve has to decide mid-tones hard rather than band them softly
  const bin0 = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const lum = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255;
    let t = (lum - 0.34) / 0.26;
    t = t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
    bin0[i] = t > 0.5 ? 1 : 0;
  }
  // 2. morphological close (dilate then erode, 3x3): fuses the dark jacket to the
  //    lit figure so the subject holds together before the background flood
  const dil = new Uint8Array(n);
  const ero = new Uint8Array(n);
  const near = (src, x, y, want) => {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        const v = (nx < 0 || ny < 0 || nx >= w || ny >= h) ? 0 : src[ny * w + nx];
        if (v === want) return true;
      }
    }
    return false;
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) dil[y * w + x] = near(bin0, x, y, 1) ? 1 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) ero[y * w + x] = near(dil, x, y, 0) ? 0 : 1;
  const bin = ero;
  const bg = new Uint8Array(n);
  const stack = [];
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = y * w + x;
    if (bg[i] || bin[i]) return;
    bg[i] = 1; stack.push(i);
  };
  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
  while (stack.length) {
    const i = stack.pop();
    const x = i % w, y = (i - x) / w;
    push(x - 1, y); push(x + 1, y); push(x, y - 1); push(x, y + 1);
  }
  // 3. subject = inside AND not reachable background (holes get filled for free)
  let src = new Float32Array(n);
  for (let i = 0; i < n; i++) src[i] = (bin[i] && !bg[i]) ? 1 : 0;
  // 4. two box-blur passes build the soft distance-field rim
  let dst = new Float32Array(n);
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let s = 0, cnt = 0;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
            s += src[ny * w + nx]; cnt++;
          }
        }
        dst[y * w + x] = s / cnt;
      }
    }
    const swap = src; src = dst; dst = swap;
  }
  // 5. paint the paper-colored shape. The blurred mask feeds the rim; a levels
  //    curve on alpha solidifies the interior so continuous-tone patches inside
  //    the figure don't dim it (SDF-style: solid core, feathered edge)
  const out = ctx.createImageData(w, h);
  for (let i = 0; i < n; i++) {
    let a = (src[i] - 0.34) / 0.22;
    a = a < 0 ? 0 : a > 1 ? 1 : a;
    out.data[i * 4] = 237; out.data[i * 4 + 1] = 237; out.data[i * 4 + 2] = 241;
    out.data[i * 4 + 3] = Math.round(a * 255);
  }
  ctx.putImageData(out, 0, 0);
  return c.toDataURL('image/png');
}
function applySilhouette() {
  const targets = [document.querySelector('.hero__portrait-inner img'), document.querySelector('.scene__portrait img')];
  const source = targets[0];
  if (!source || !source.complete || !source.naturalWidth) return;
  let url;
  try {
    url = silhouetteFrom(source, 520, 650, 0.05);
  } catch (err) {
    return; // tainted canvas or no 2d context - keep the photo treatment
  }
  targets.forEach((el) => { if (el) { el.src = url; el.dataset.silhouette = 'on'; } });
}
const portraitSource = document.querySelector('.hero__portrait-inner img');
if (portraitSource) {
  if (portraitSource.complete && portraitSource.naturalWidth) applySilhouette();
  else portraitSource.addEventListener('load', applySilhouette, { once: true });
}

// ---- lab switches ----
  const status = $('#lab-status');
  document.querySelectorAll('.tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      const kind = tile.dataset.switch;
      if (kind === 'iris') {
        if (reduce) { status.textContent = 'Iris cut disabled by reduced-motion setting.'; return; }
        const flash = document.createElement('div');
        flash.className = 'iris-flash';
        document.body.appendChild(flash);
        // withTransition guards both the API check and the reduced-motion path —
        // a raw document.startViewTransition throws a TypeError on browsers without it.
        withTransition(() => flash.classList.add('is-on'));
        setTimeout(() => flash.remove(), 620);
        status.textContent = 'Iris cut: expanding circle wipe.';
        return;
      }
      const off = document.body.dataset[kind] === 'off';
      document.body.dataset[kind] = off ? 'on' : 'off';
      tile.classList.toggle('is-off', !off);
      status.textContent = `${kind === 'scan' ? 'Scanline' : 'Grid'} ${off ? 'on' : 'off'}.`;
    });
  });
})();
