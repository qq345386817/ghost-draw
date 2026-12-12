import {COLORS,SOURCE_SIZE,compatibleStrokes,drawStroke,renderArtwork} from './drawing.js';
import {loadPayload} from './library.js';

const DEMO_SLOTS = 3;

export function drawGhostCursor(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.shadowColor = 'rgba(23, 200, 232, 0.42)';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.moveTo(-13, 14);
  ctx.lineTo(-13, -2);
  ctx.bezierCurveTo(-13, -22, 13, -22, 13, -2);
  ctx.lineTo(13, 14);
  for (let i = 4; i >= 0; i--) {
    ctx.lineTo(-13 + i * 6.5, i % 2 === 0 ? 14 : 9.5);
  }
  ctx.closePath();
  ctx.fillStyle = '#17c8e8';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(11, 18, 32, 0.55)';
  ctx.stroke();
  ctx.fillStyle = '#0b1220';
  for (const dx of [-4.2, 4.2]) {
    ctx.beginPath();
    ctx.ellipse(dx, -3, 1.9, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function flattenedPoints(strokes) {
  const flat = [];
  for (let si = 0; si < strokes.length; si++) {
    const pts = strokes[si].points;
    for (let pi = 0; pi < pts.length; pi++) {
      flat.push({x: pts[pi].x, y: pts[pi].y, strokeIndex: si, color: strokes[si].color});
    }
  }
  return flat;
}

function visibleByPoints(strokes, count) {
  const out = [];
  let left = count;
  for (const s of strokes) {
    if (left <= 0) break;
    if (left >= s.points.length) {
      out.push(s);
      left -= s.points.length;
    } else {
      const pts = s.points.slice(0, left);
      if (s.tool !== 'pen' && s.tool !== 'star' && pts.length === 1) pts.push(pts[0]);
      out.push({...s, points: pts});
      break;
    }
  }
  return out;
}

function renderBlindTrace(canvas, record, progress) {
  renderArtwork(canvas, null, {grid: true, blank: true});
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const size = record.canvas || SOURCE_SIZE;
  const scale = Math.min(w / size.width, h / size.height) * 0.86;
  const ox = (w - size.width * scale) / 2;
  const oy = (h - size.height * scale) / 2;
  const pts = flattenedPoints(record.strokes);
  if (!pts.length) return {strokeNow: 0};

  const clamped = Math.max(0, Math.min(1, progress));
  const idx = Math.max(0, Math.min(pts.length - 1, Math.floor(clamped * (pts.length - 1))));
  const current = pts[idx];
  const trailLen = Math.min(24, idx);

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);

  // Subtle ephemeral invisible-ink shimmer trailing the cursor (fades away immediately)
  for (let i = Math.max(1, idx - trailLen); i <= idx; i++) {
    const a = pts[i - 1], b = pts[i];
    if (a.strokeIndex !== b.strokeIndex) continue;
    const t = (i - (idx - trailLen)) / Math.max(1, trailLen);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = `rgba(23, 200, 232, ${(t * t * 0.34).toFixed(3)})`;
    ctx.lineWidth = 3 + t * 4;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Soft tactile touch halo at pointer position
  const px = current.x, py = current.y;
  const grad = ctx.createRadialGradient(px, py, 2, px, py, 28);
  grad.addColorStop(0, 'rgba(23, 200, 232, 0.36)');
  grad.addColorStop(1, 'rgba(23, 200, 232, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(px, py, 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(px, py, 7.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = COLORS[current.color] || '#17c8e8';
  ctx.stroke();
  ctx.restore();

  return {strokeNow: current.strokeIndex + 1};
}

function renderRevealFrame(canvas, record, progress) {
  renderArtwork(canvas, null, {grid: true, blank: true});
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const size = record.canvas || SOURCE_SIZE;
  const scale = Math.min(w / size.width, h / size.height) * 0.86;
  const ox = (w - size.width * scale) / 2;
  const oy = (h - size.height * scale) / 2;
  const total = record.strokes.reduce((n, s) => n + s.points.length, 0);
  const count = Math.max(1, Math.floor(total * progress));
  const vis = visibleByPoints(record.strokes, count);

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);
  for (const stroke of vis) drawStroke(ctx, stroke);
  ctx.restore();

  if (progress < 1) {
    const lastStroke = vis.at(-1);
    const tip = lastStroke?.points.at(-1);
    if (tip) {
      drawGhostCursor(ctx, ox + tip.x * scale, oy + tip.y * scale, Math.max(0.85, w / 460));
    }
  }
}

export function initChromeEffects() {
  document.documentElement.classList.add('js-ready');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.site-header');
  const nav = document.querySelector('.site-nav');
  const indicator = document.querySelector('.nav-indicator');
  const topBtn = document.querySelector('.scroll-top-btn');
  const ring = document.querySelector('.scroll-top-ring');
  const navLinks = nav ? Array.from(nav.querySelectorAll('a[href^="#"]')) : [];
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  function placeIndicator(activeLink) {
    if (!nav || !indicator) return;
    if (!activeLink || getComputedStyle(nav).display === 'none') {
      indicator.classList.remove('visible');
      return;
    }
    const navRect = nav.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    if (!linkRect.width) return;
    indicator.style.transform = `translate3d(${linkRect.left - navRect.left}px, 0, 0)`;
    indicator.style.width = `${linkRect.width}px`;
    indicator.classList.add('visible');
  }

  let activeLink = null;
  function updateScrollUI() {
    const y = window.scrollY;
    if (header) header.dataset.scrolled = String(y > 32);
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, y / maxScroll));
    if (ring) ring.style.strokeDashoffset = String((1 - ratio).toFixed(4));
    if (topBtn) topBtn.dataset.visible = String(y > 420);

    if (sections.length) {
      const marker = y + window.innerHeight * 0.32;
      let current = null;
      for (const sec of sections) {
        const top = sec.getBoundingClientRect().top + y;
        if (top <= marker) current = sec;
      }
      const nextLink = current ? navLinks.find(a => a.getAttribute('href') === '#' + current.id) : null;
      if (nextLink !== activeLink) {
        if (activeLink) activeLink.removeAttribute('aria-current');
        activeLink = nextLink;
        if (activeLink) activeLink.setAttribute('aria-current', 'location');
      }
      placeIndicator(activeLink);
    }
  }

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; updateScrollUI(); });
  };
  window.addEventListener('scroll', onScroll, {passive: true});
  window.addEventListener('resize', () => placeIndicator(activeLink), {passive: true});
  updateScrollUI();

  for (const trigger of document.querySelectorAll('[data-scroll-top]')) {
    trigger.addEventListener('click', () => window.scrollTo({top: 0, behavior: reduced ? 'auto' : 'smooth'}));
  }

  // Scroll-triggered reveals (no-JS keeps everything visible; reduced motion reveals immediately)
  const reveals = Array.from(document.querySelectorAll('[data-reveal]'));
  if (reduced || !('IntersectionObserver' in window)) {
    for (const el of reveals) el.dataset.visible = 'true';
  } else {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.dataset.visible = 'true';
          observer.unobserve(entry.target);
        }
      }
    }, {threshold: 0.06, rootMargin: '0px 0px -40px 0px'});
    for (const el of reveals) {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) el.dataset.visible = 'true';
      else observer.observe(el);
    }
  }

  // Bento cursor spotlight
  if (!reduced) {
    for (const card of document.querySelectorAll('.bento-card')) {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`);
      });
    }
  }
}

export async function initHeroAndShowcase(library, prompts, copy, onTryPrompt, onOpenFeatured) {
  const heroCanvas = document.getElementById('hero-demo-canvas');
  const stageBadge = document.getElementById('hero-demo-status');
  const promptEl = document.getElementById('hero-demo-prompt');
  const strokeEl = document.getElementById('hero-demo-strokes');
  const progressBar = document.getElementById('hero-demo-progress');
  const dotsWrap = document.getElementById('hero-demo-dots');
  const tryBtn = document.getElementById('hero-demo-try');
  const showcaseGrid = document.getElementById('showcase-items');
  const exploreBtn = document.getElementById('showcase-explore-all');

  if (exploreBtn) {
    exploreBtn.addEventListener('click', () => {
      onOpenFeatured();
      document.getElementById('play-studio')?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
    });
  }

  const entries = await library.featured().catch(() => []);
  if (showcaseGrid && entries.length) {
    library.renderFeatured(showcaseGrid, 6);
  }

  if (!heroCanvas || !entries.length) return;
  const demos = entries.slice(0, DEMO_SLOTS);
  const loaded = await Promise.all(demos.map(async item => {
    try {
      const raw = await loadPayload(item.payloadPath || item.replayURL);
      const strokes = raw.strokes.flatMap(compatibleStrokes);
      const promptText = prompts.find(p => p.id === item.challengeID)?.prompt || raw.prompt || copy.watchReplay;
      return {item, record: {...raw, strokes}, promptText, strokeTotal: raw.strokes.length};
    } catch {
      return null;
    }
  }));
  const slides = loaded.filter(Boolean);
  if (!slides.length) return;

  let index = 0;
  let phaseStart = performance.now();
  let inView = true;
  let rafId = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BLIND_MS = 2100;
  const REVEAL_MS = 3200;
  const HOLD_MS = 2500;
  const TOTAL_MS = BLIND_MS + REVEAL_MS + HOLD_MS;

  const dotButtons = [];
  if (dotsWrap) {
    dotsWrap.replaceChildren();
    slides.forEach((slide, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hero-demo-dot';
      b.setAttribute('aria-label', `${i + 1}: ${slide.promptText}`);
      b.setAttribute('aria-pressed', String(i === 0));
      b.textContent = `0${i + 1}`;
      b.addEventListener('click', () => selectSlide(i));
      dotsWrap.append(b);
      dotButtons.push(b);
    });
  }

  function updateMeta() {
    const slide = slides[index];
    if (promptEl) promptEl.textContent = slide.promptText;
    dotButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
  }

  function selectSlide(nextIndex) {
    index = ((nextIndex % slides.length) + slides.length) % slides.length;
    phaseStart = performance.now();
    updateMeta();
    if (reduced) renderStatic();
  }

  if (tryBtn) {
    tryBtn.addEventListener('click', () => {
      const slide = slides[index];
      onTryPrompt(slide.item.challengeID, slide.promptText);
      document.getElementById('play-studio')?.scrollIntoView({behavior: reduced ? 'auto' : 'smooth', block: 'start'});
    });
  }

  function renderStatic() {
    const slide = slides[index];
    renderArtwork(heroCanvas, slide.record, {fit: 0.86});
    if (stageBadge) {
      stageBadge.textContent = copy.landing?.hero?.demoDone || copy.revealed;
      stageBadge.dataset.phase = 'done';
    }
    if (strokeEl) {
      strokeEl.textContent = copy.strokeCount.replace('{count}', slide.strokeTotal);
    }
    if (progressBar) progressBar.style.transform = 'scaleX(1)';
  }

  updateMeta();
  if (reduced) {
    renderStatic();
    return;
  }

  const card = heroCanvas.closest('.hero-theater');
  if (card && 'IntersectionObserver' in window) {
    new IntersectionObserver(entriesObs => {
      inView = entriesObs[0]?.isIntersecting ?? true;
      if (inView && !rafId) {
        phaseStart = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }, {threshold: 0.05}).observe(card);
  }

  function tick(now) {
    rafId = 0;
    if (!inView || document.hidden) return;
    const elapsed = Math.max(0, now - phaseStart);
    if (elapsed >= TOTAL_MS) {
      index = (index + 1) % slides.length;
      phaseStart = now;
      updateMeta();
    }
    const t = Math.max(0, Math.min(TOTAL_MS, now - phaseStart));
    const slide = slides[index];

    if (t < BLIND_MS) {
      const p = t / BLIND_MS;
      const {strokeNow} = renderBlindTrace(heroCanvas, slide.record, p);
      if (stageBadge) {
        stageBadge.textContent = copy.landing?.hero?.demoBlind || copy.hiddenInk;
        stageBadge.dataset.phase = 'blind';
      }
      if (strokeEl) strokeEl.textContent = strokeNow === 1 ? copy.strokeOne : copy.strokeCount.replace('{count}', strokeNow);
      if (progressBar) progressBar.style.transform = `scaleX(${(p * 0.34).toFixed(3)})`;
    } else if (t < BLIND_MS + REVEAL_MS) {
      const p = (t - BLIND_MS) / REVEAL_MS;
      const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      renderRevealFrame(heroCanvas, slide.record, eased);
      if (stageBadge) {
        stageBadge.textContent = copy.landing?.hero?.demoReveal || copy.revealing;
        stageBadge.dataset.phase = 'reveal';
      }
      if (strokeEl) strokeEl.textContent = copy.strokeCount.replace('{count}', slide.strokeTotal);
      if (progressBar) progressBar.style.transform = `scaleX(${(0.34 + p * 0.66).toFixed(3)})`;
    } else {
      renderArtwork(heroCanvas, slide.record, {fit: 0.86});
      if (stageBadge) {
        stageBadge.textContent = copy.landing?.hero?.demoDone || copy.revealed;
        stageBadge.dataset.phase = 'done';
      }
      if (strokeEl) strokeEl.textContent = copy.strokeCount.replace('{count}', slide.strokeTotal);
      if (progressBar) progressBar.style.transform = 'scaleX(1)';
    }

    rafId = requestAnimationFrame(tick);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && inView && !rafId) {
      phaseStart = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  });

  rafId = requestAnimationFrame(tick);
}
