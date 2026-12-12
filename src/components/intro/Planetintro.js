// Direct port of the supplied reference script (preloader -> portal mask -> travel),
// scoped to one overlay element and made destroyable so it can live inside React.
// Changes versus the reference are marked with "// ADAPTED".
import { findNavLogoRect } from './logoDock';

const MIN_MS_BEFORE_EXIT = 2500;
const FINAL_TITLE_MS = 1250; // ADAPTED: big title animation (~1.15s) is done, then the website opens
const FAILSAFE_MS = 60000; // ADAPTED: no skip button, so the intro can never get stuck // ADAPTED: site underneath finishes its own entrance animations first
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function createPlanetIntro({ root, config, onExit }) {
  const { scenes: states, list: planets, start } = config; // ADAPTED: content comes from introConfig
  const $ = (s) => root.querySelector(s);
  const experience = $('.experience');
  const preloader = $('[data-el="preloader"]');
  const preloaderVideo = $('[data-el="preloader-video"]');
  const preloaderCount = $('[data-el="preloader-count"]');
  const preloaderValue = $('[data-el="preloader-value"]');
  const floatingLogo = $('.floating-logo');
  const planetList = $('.planet-list');
  const planetTitle = $('[data-el="planet-title"]');
  const facts = $('[data-el="facts"]');
  const nextName = $('[data-el="next-name"]');
  const nextNumber = $('[data-el="next-number"]');
  const portal = $('[data-el="portal"]');
  const portalVideo = $('[data-el="portal-video"]');
  const portalImage = $('[data-el="portal-image"]');
  const transitionVideo = $('[data-el="transition-video"]');
  const canvas = $('[data-el="portal-canvas"]');
  const context = canvas.getContext('2d');
  const sceneCanvas = $('[data-el="scene-canvas"]');
  const sceneContext = sceneCanvas.getContext('2d');
  const cursor = $('.custom-cursor');
  const allVideos = [...root.querySelectorAll('video')];

  // ADAPTED: clean slate so React StrictMode's double-mount (dev) behaves
  root.classList.remove('intro-ready', 'preload-complete', 'is-exiting', 'is-exit-fade');
  experience.classList.remove('mask-revealing', 'content-revealing', 'is-transitioning', 'is-committing', 'is-loading');
  preloader.classList.remove('is-background');
  preloaderCount.classList.remove('is-leaving');
  preloaderCount.style.display = '';
  floatingLogo.classList.remove('is-docked', 'is-settled');
  floatingLogo.removeAttribute('style');
  if (config.logoFilter) floatingLogo.style.setProperty('--swp-logo-filter', config.logoFilter);
  allVideos.forEach((v) => { v.muted = true; });

  // ADAPTED: keep a non-square brand logo at its own aspect ratio (square logos use the reference sizes)
  const sizeLogo = () => {
    const nw = floatingLogo.naturalWidth;
    const nh = floatingLogo.naturalHeight;
    if (!nw || !nh) return;
    const a = nw / nh;
    if (a > 1.2 || a < 0.8) {
      floatingLogo.style.setProperty('--swp-lw', `${Math.min(220, Math.round(58 * a))}px`);
      floatingLogo.style.setProperty('--swp-lh', '58px');
      floatingLogo.style.setProperty('--swp-dw', `${Math.min(150, Math.round(36 * a))}px`);
      floatingLogo.style.setProperty('--swp-dh', '36px');
    }
  };
  if (floatingLogo.complete) sizeLogo();
  else floatingLogo.addEventListener('load', sizeLogo, { once: true });

  let alive = true;
  const timers = new Set();
  const later = (fn, ms) => {
    const id = setTimeout(() => { timers.delete(id); if (alive) fn(); }, ms);
    timers.add(id);
    return id;
  };
  const startedAt = performance.now();

  let current = start;
  let rendered = false;
  let busy = false;
  let exiting = false;
  let transitionActive = false;
  let expansion = 0;
  let maskScale = 0;
  let canvasOpacity = 1;
  let rotX = 0;
  let rotY = 0;
  let targetX = 0;
  let targetY = 0;
  let hasFrozenScene = false;
  let canvasDpr = 1;
  let lastFrame = performance.now();
  let preloaderFinished = false;
  let autoId = 0;
  let cursorX = innerWidth / 2;
  let cursorY = innerHeight / 2;
  let cursorTargetX = cursorX;
  let cursorTargetY = cursorY;
  let pointerIsCoarse = matchMedia('(pointer: coarse)').matches;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

  function safePlay(media) {
    if (!media) return Promise.resolve();
    const result = media.play();
    return result && typeof result.catch === 'function' ? result.catch(() => undefined) : Promise.resolve();
  }

  function waitForMedia(media, timeout = 1600) {
    if (!media) return Promise.resolve();
    if (media.readyState >= 3) return Promise.resolve();
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        media.removeEventListener('canplaythrough', finish);
        media.removeEventListener('loadeddata', finish);
        media.removeEventListener('error', finish);
        resolve();
      };
      const timer = setTimeout(finish, timeout);
      media.addEventListener('canplaythrough', finish, { once: true });
      media.addEventListener('loadeddata', finish, { once: true });
      media.addEventListener('error', finish, { once: true });
      try { media.load(); } catch (_) { finish(); }
    });
  }

  function waitForEnded(media, timeout = 2200) {
    if (!media) return Promise.resolve();
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        media.removeEventListener('ended', finish);
        media.removeEventListener('error', finish);
        resolve();
      };
      const timer = setTimeout(finish, timeout);
      media.addEventListener('ended', finish, { once: true });
      media.addEventListener('error', finish, { once: true });
    });
  }

  function animateValue(setter, duration) {
    const length = reduceMotion ? 1 : duration;
    return new Promise((resolve) => {
      const start0 = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start0) / length);
        setter(easeInOutCubic(t));
        if (t < 1 && alive) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
  }

  function render() {
    const state = states[current];
    experience.dataset.scene = current;
    // ADAPTED: the reference rewrites document.title; we must not touch the website's title.
    planetTitle.textContent = state.name.toUpperCase();
    nextName.textContent = state.next;
    nextNumber.textContent = state.number;
    portal.setAttribute('aria-label', state.ariaLabel || `Travel to ${state.next}`);
    facts.innerHTML = state.facts.map(([key, value]) => `<div class="fact"><dt>${esc(key)}</dt><dd>${esc(value)}</dd></div>`).join('');
    if (planetList) planetList.innerHTML = planets.map((name) => `<span class="planet-item${name.toLowerCase() === current ? ' active' : ''}">${esc(name)}</span>`).join('');
    if (state.image) {
      portalImage.src = state.image;
      portalImage.style.display = 'block';
      portalVideo.style.display = 'none';
    } else {
      portalImage.style.display = 'none';
      portalVideo.style.display = 'block';
      if (portalVideo.src !== state.portal) {
        portalVideo.src = state.portal;
        portalVideo.load();
      }
    }
    if (rendered && planetList) {
      planetList.classList.remove('is-switching');
      void planetList.offsetWidth;
      planetList.classList.add('is-switching');
    }
    rendered = true;
    fitTitle();
  }

  // ADAPTED: the reference expects the Aalto display font. When a fallback font is used the
  // big title can be wider than its column and push the facts off-screen, so shrink it to fit.
  const planetContent = $('.planet-content');
  function fitTitle() {
    planetTitle.style.fontSize = '';
    const stacked = getComputedStyle(planetContent).display === 'block';
    const avail = stacked ? planetContent.clientWidth : planetContent.clientWidth - facts.getBoundingClientRect().width - 40;
    const w = planetTitle.scrollWidth;
    if (avail > 0 && w > avail) {
      planetTitle.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(planetTitle).fontSize) * (avail / w))}px`;
    }
  }

  function resizeCanvas() {
    canvasDpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(innerWidth * canvasDpr));
    canvas.height = Math.max(1, Math.floor(innerHeight * canvasDpr));
    canvas.style.width = `${innerWidth}px`;
    canvas.style.height = `${innerHeight}px`;
    context.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);
    sceneCanvas.width = Math.max(1, Math.floor(innerWidth * canvasDpr));
    sceneCanvas.height = Math.max(1, Math.floor(innerHeight * canvasDpr));
    sceneCanvas.style.width = `${innerWidth}px`;
    sceneCanvas.style.height = `${innerHeight}px`;
    sceneContext.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);
  }

  function drawCover(ctx, media) {
    const mw = (media && (media.videoWidth || media.naturalWidth)) || innerWidth;
    const mh = (media && (media.videoHeight || media.naturalHeight)) || innerHeight;
    if (!mw || !mh) return;
    const scale = Math.max(innerWidth / mw, innerHeight / mh);
    const width = mw * scale;
    const height = mh * scale;
    const x = (innerWidth - width) / 2;
    const y = (innerHeight - height) / 2;
    try { ctx.drawImage(media, x, y, width, height); } catch (_) { /* media is still loading */ }
  }

  function drawShade(ctx) {
    const gradient = ctx.createLinearGradient(0, innerHeight * 0.52, 0, innerHeight);
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(1, 'rgba(0,0,0,.88)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, innerHeight * 0.52, innerWidth, innerHeight * 0.48);
  }

  function roundedRectPoints(width, height, radius) {
    const r = Math.max(0, Math.min(radius, width / 2, height / 2));
    const points = [];
    const corners = [
      [width / 2 - r, -height / 2 + r, -Math.PI / 2, 0],
      [width / 2 - r, height / 2 - r, 0, Math.PI / 2],
      [-width / 2 + r, height / 2 - r, Math.PI / 2, Math.PI],
      [-width / 2 + r, -height / 2 + r, Math.PI, Math.PI * 1.5],
    ];
    corners.forEach(([cx, cy, from, to]) => {
      for (let step = 0; step <= 10; step += 1) {
        const angle = from + ((to - from) * step) / 10;
        points.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
      }
    });
    return points;
  }

  function projectedPath(cx, cy, width, height, radius, rx, ry) {
    const ax = (rx * Math.PI) / 180;
    const ay = (ry * Math.PI) / 180;
    const cosAx = Math.cos(ax);
    const cosAy = Math.cos(ay);
    const sinAx = Math.sin(ax);
    const sinAy = Math.sin(ay);
    const focal = 850;
    const points = roundedRectPoints(width, height, radius).map(([x, y]) => {
      const xx = x * cosAy;
      const yy = y * cosAx;
      const z = x * sinAy - y * sinAx;
      const p = focal / (focal + z);
      return [cx + xx * p, cy + yy * p];
    });
    if (!points.length) return;
    context.beginPath();
    context.moveTo(points[0][0], points[0][1]);
    points.slice(1).forEach(([x, y]) => context.lineTo(x, y));
    context.closePath();
  }

  function draw(now) {
    if (!alive) return; // ADAPTED: stop the loop when destroyed
    const dt = Math.min(40, now - lastFrame);
    lastFrame = now;
    const smoothing = Math.min(1, dt * 0.009);
    rotX += (targetX - rotX) * smoothing;
    rotY += (targetY - rotY) * smoothing;
    context.clearRect(0, 0, innerWidth, innerHeight);
    if (hasFrozenScene) {
      try { context.drawImage(sceneCanvas, 0, 0, innerWidth, innerHeight); } catch (_) { /* empty scene */ }
      drawShade(context);
    }
    const rect = portal.getBoundingClientRect();
    const rectCx = rect.left + rect.width / 2;
    const rectCy = rect.top + rect.height / 2;
    const e = expansion;
    const cx = rectCx + (innerWidth / 2 - rectCx) * e;
    const cy = rectCy + (innerHeight / 2 - rectCy) * e;
    const baseW = rect.width + (innerWidth - rect.width) * e;
    const baseH = rect.height + (innerHeight - rect.height) * e;
    const scale = e ? 1 : maskScale;
    const width = baseW * scale;
    const height = baseH * scale;
    const radius = 90 * (1 - e) * scale;
    const rx = rotX * (1 - e);
    const ry = rotY * (1 - e);
    if (width > 1 && height > 1) {
      projectedPath(cx, cy, width, height, radius, rx, ry);
      context.save();
      context.globalAlpha = canvasOpacity;
      context.clip();
      context.fillStyle = '#030303';
      context.fillRect(0, 0, innerWidth, innerHeight);
      const state = states[current];
      const media = transitionActive ? transitionVideo : (state.image ? portalImage : portalVideo);
      drawCover(context, media);
      if (transitionActive) drawShade(context);
      context.restore();
    }
    requestAnimationFrame(draw);
  }

  function revealMask() {
    experience.classList.remove('mask-revealing');
    void experience.offsetWidth;
    experience.classList.add('mask-revealing');
    maskScale = 0;
    return animateValue((value) => { maskScale = value; }, 1050);
  }

  function revealPlanetContent() {
    experience.classList.remove('content-revealing');
    void experience.offsetWidth;
    experience.classList.add('content-revealing');
  }

  // ADAPTED: the intro advances by itself (no clicks needed). A click on the portal still works.
  function scheduleAuto() {
    clearTimeout(autoId);
    autoId = later(() => { if (!busy && !exiting) travel(); }, (states[current].dwell || 2200) + (reduceMotion ? 0 : 850));
  }

  async function startExperience() {
    await waitForMedia(states[current].image ? portalImage : portalVideo, 1600);
    if (!alive) return;
    if (!states[current].image) safePlay(portalVideo);
    await revealMask();
    if (!alive) return;
    root.classList.add('intro-ready'); // ADAPTED: reference sets this on <body>
    later(revealPlanetContent, reduceMotion ? 1 : 850);
    scheduleAuto();
  }

  function finishPreloader() {
    if (preloaderFinished || !alive) return;
    preloaderFinished = true;
    preloaderValue.textContent = '100';
    preloaderCount.classList.add('is-leaving');
    floatingLogo.classList.add('is-docked');
    preloader.classList.add('is-background');
    root.classList.add('preload-complete'); // ADAPTED: reference sets this on <body>
    startExperience();
    later(() => { preloaderCount.style.display = 'none'; }, reduceMotion ? 1 : 750); // ADAPTED: hide instead of remove (React owns the node)
    later(() => floatingLogo.classList.add('is-settled'), reduceMotion ? 1 : 2000);
  }

  function runPreloader() {
    let began = false;
    let progressStart = 0;
    let fallbackTimer;
    const updateProgress = (now) => {
      if (preloaderFinished || !alive) return;
      const duration = Number.isFinite(preloaderVideo.duration) && preloaderVideo.duration > 0 ? preloaderVideo.duration : 3;
      const progress = preloaderVideo.readyState > 0 && preloaderVideo.duration ? preloaderVideo.currentTime / duration : (now - progressStart) / 3000;
      preloaderValue.textContent = String(Math.min(99, Math.round(Math.max(0, progress) * 100)));
      requestAnimationFrame(updateProgress);
    };
    const begin = () => {
      if (began || preloaderFinished) return;
      began = true;
      progressStart = performance.now();
      const duration = Number.isFinite(preloaderVideo.duration) && preloaderVideo.duration > 0 ? preloaderVideo.duration : 3;
      preloaderVideo.playbackRate = Math.max(0.25, duration / 3);
      safePlay(preloaderVideo).then(() => {
        fallbackTimer = later(finishPreloader, 3600);
      });
      requestAnimationFrame(updateProgress);
    };
    preloaderVideo.addEventListener('loadedmetadata', begin, { once: true });
    preloaderVideo.addEventListener('canplay', begin, { once: true });
    preloaderVideo.addEventListener('ended', finishPreloader, { once: true });
    preloaderVideo.addEventListener('error', () => {
      clearTimeout(fallbackTimer);
      later(finishPreloader, 180);
    }, { once: true });
    if (preloaderVideo.readyState >= 1) begin();
    try { preloaderVideo.load(); } catch (_) { later(finishPreloader, 180); }
    later(() => { if (!began && !preloaderFinished) { begin(); later(finishPreloader, 3000); } }, 900);
  }

  async function travel() {
    if (busy || exiting) return;
    const state = states[current];
    if (!state.nextKey) { requestExit(); return; } // ADAPTED: last scene opens the website (reference: does nothing)
    busy = true;
    clearTimeout(autoId);
    targetX = 0;
    targetY = 0;
    const next = state.nextKey; // ADAPTED: generalised from the hard-coded mars -> earth -> venus chain
    transitionVideo.src = state.portal;
    experience.classList.add('is-loading');
    await waitForMedia(transitionVideo, 1600);
    if (!alive) return;
    experience.classList.remove('is-loading', 'content-revealing', 'mask-revealing');
    experience.classList.add('is-transitioning');
    transitionVideo.currentTime = 0;
    transitionVideo.playbackRate = 1.3;
    canvasOpacity = 1;
    transitionActive = true;
    safePlay(transitionVideo);
    try {
      await animateValue((value) => { expansion = value; }, 1100);
      await waitForEnded(transitionVideo, 1800);
      if (!alive) return;
      // ADAPTED: the background is now the constant hero image, so the full-screen clip fades
      // into it (the reference freezes the clip's last frame because each scene had its own video).
      await animateValue((value) => { canvasOpacity = 1 - value; }, 450);
      if (!alive) return;
      current = next;
      render();
      await nextFrame();
      await nextFrame();
      experience.classList.add('is-committing');
      transitionActive = false;
      expansion = 0;
      maskScale = 0;
      canvasOpacity = 1;
      experience.classList.remove('is-transitioning', 'is-committing');
      const reveal = revealMask();
      later(revealPlanetContent, reduceMotion ? 1 : 100);
      if (!states[current].nextKey) later(requestExit, reduceMotion ? 1 : FINAL_TITLE_MS);
      else later(scheduleAuto, reduceMotion ? 1 : 850);
      await reveal;
      later(() => {
        transitionVideo.removeAttribute('src');
        transitionVideo.load();
        busy = false;
      }, reduceMotion ? 1 : 450);
    } catch (_) {
      transitionActive = false;
      expansion = 0;
      maskScale = 1;
      canvasOpacity = 1;
      hasFrozenScene = false;
      experience.classList.remove('is-transitioning', 'is-committing', 'is-loading');
      busy = false;
    }
  }

  // ---------------- ADAPTED: leaving the intro -> existing website ----------------
  function requestExit() {
    if (exiting) return;
    const wait = Math.max(0, MIN_MS_BEFORE_EXIT - (performance.now() - startedAt));
    exiting = true;
    later(enterSite, wait);
  }

  function enterSite() {
    busy = true;
    targetX = 0;
    targetY = 0;
    root.classList.add('is-exiting');
    const FLIGHT = reduceMotion ? 1 : 1300;
    const target = findNavLogoRect();

    const cleanupAndLeave = () => {
      allVideos.forEach((v) => { v.pause(); v.removeAttribute('src'); try { v.load(); } catch (_) { /* ignore */ } });
      onExit();
    };

    if (target) {
      // The reference docks the logo into ITS header slot with a CSS transition; we reuse
      // the same mechanism but aim it at the website's real navbar logo, then fade the stage.
      floatingLogo.classList.add('is-docked', 'is-settled');
      floatingLogo.style.zIndex = '22';
      const ease = 'cubic-bezier(.16,1,.3,1)';
      floatingLogo.style.transition = ['left', 'top', 'width', 'height'].map((p) => `${p} ${FLIGHT}ms ${ease}`).join(',');
      floatingLogo.style.left = `${target.left}px`;
      floatingLogo.style.top = `${target.top}px`;
      floatingLogo.style.width = `${target.width}px`;
      floatingLogo.style.height = `${target.height}px`;
      later(() => root.classList.add('is-exit-fade'), reduceMotion ? 1 : 350);
      later(() => {
        floatingLogo.style.transition = 'opacity .25s ease';
        floatingLogo.style.opacity = '0';
      }, FLIGHT + 100);
      later(cleanupAndLeave, FLIGHT + 380);
    } else {
      // Navbar logo not found: fade everything out together (safe fallback).
      floatingLogo.style.transition = 'opacity .6s ease';
      floatingLogo.style.opacity = '0';
      root.classList.add('is-exit-fade');
      later(cleanupAndLeave, reduceMotion ? 1 : 950);
    }
  }

  // ---------------- input ----------------
  function handlePointerMove(event) {
    cursorTargetX = event.clientX;
    cursorTargetY = event.clientY;
    cursor.classList.add('is-visible');
    if (pointerIsCoarse || busy) return;
    targetY = (event.clientX / innerWidth - 0.5) * 37.4;
    targetX = (event.clientY / innerHeight - 0.5) * -33;
  }

  function handlePointerLeave() {
    targetX = 0;
    targetY = 0;
    cursor.classList.remove('is-visible');
  }

  function cursorLoop() {
    if (!alive) return;
    cursorX += (cursorTargetX - cursorX) * 0.2;
    cursorY += (cursorTargetY - cursorY) * 0.2;
    cursor.style.transform = `translate3d(${cursorX}px,${cursorY}px,0)`;
    requestAnimationFrame(cursorLoop);
  }

  const onResize = () => {
    pointerIsCoarse = matchMedia('(pointer: coarse)').matches;
    resizeCanvas();
    fitTitle();
  };
  const onEnter = () => cursor.classList.add('is-enter');
  const onLeave = () => cursor.classList.remove('is-enter');

  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  document.addEventListener('mouseleave', handlePointerLeave, { passive: true });
  window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
  portal.addEventListener('pointerenter', onEnter);
  portal.addEventListener('pointerleave', onLeave);
  portal.addEventListener('click', travel);

  // ---------------- boot (same order as the reference) ----------------
  transitionVideo.pause();
  transitionVideo.currentTime = 0;
  resizeCanvas();
  render();
  requestAnimationFrame(draw);
  requestAnimationFrame(cursorLoop);
  runPreloader();
  later(() => { if (!exiting) { exiting = true; enterSite(); } }, FAILSAFE_MS);

  return function destroy() {
    alive = false;
    timers.forEach(clearTimeout);
    timers.clear();
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', handlePointerMove);
    document.removeEventListener('mouseleave', handlePointerLeave);
    window.removeEventListener('pointerleave', handlePointerLeave);
    portal.removeEventListener('pointerenter', onEnter);
    portal.removeEventListener('pointerleave', onLeave);
    portal.removeEventListener('click', travel);
    allVideos.forEach((v) => { try { v.pause(); } catch (_) { /* ignore */ } });
  };
}