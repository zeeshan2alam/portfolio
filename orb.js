(() => {
  'use strict';
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.hero');
  const art = document.querySelector('.hero-art');
  const heroCanvas = document.querySelector('#hero-orb');
  const travel = document.querySelector('#travel-orb');
  const intro = document.querySelector('#portfolio-intro');
  const introCanvas = document.querySelector('#intro-orb');
  const skip = document.querySelector('#skip-intro');
  if (!hero || !art || !heroCanvas || !travel || !intro || !skip) return;

  function sizeCanvas(canvas, size) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixels = Math.round(size * dpr);
    if (canvas.width !== pixels || canvas.height !== pixels) {
      canvas.width = pixels;
      canvas.height = pixels;
    }
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
  }

  // Project points on a rotating 3D sphere onto a transparent canvas.
  function drawOrb(canvas, time, strength) {
    const ctx = canvas.getContext('2d');
    if (!ctx || !canvas.width) return;
    const n = canvas.width;
    const center = n / 2;
    const radius = n / 3.5;
    ctx.clearRect(0, 0, n, n);
    const glow = ctx.createRadialGradient(center, center, radius * .18, center, center, radius * 1.65);
    glow.addColorStop(0, 'rgba(249,191,255,' + .30 * strength + ')');
    glow.addColorStop(.36, 'rgba(177,84,255,' + .23 * strength + ')');
    glow.addColorStop(.66, 'rgba(124,55,255,' + .15 * strength + ')');
    glow.addColorStop(1, 'rgba(115,44,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, n, n);

    const yaw = time * .48, pitch = .38 + Math.sin(time * .27) * .13;
    const roll = time * .13;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cr = Math.cos(roll), sr = Math.sin(roll);
    function project(x, y, z) {
      const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
      const y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
      const x2 = x1 * cr - y1 * sr, y2 = x1 * sr + y1 * cr;
      const perspective = 3.8 / (3.8 - z2);
      return [center + x2 * radius * perspective, center + y2 * radius * perspective, z2];
    }
    const lines = [[], [], []];
    function addCurve(fn, samples) {
      let prev = fn(0);
      for (let i = 1; i <= samples; i++) {
        const next = fn(i / samples);
        const depth = (prev[2] + next[2]) / 2;
        lines[depth < -.25 ? 0 : depth < .4 ? 1 : 2].push([prev, next]);
        prev = next;
      }
    }
    for (let j = 1; j < 12; j++) {
      const lat = -Math.PI / 2 + j * Math.PI / 12;
      addCurve(t => {
        const a = t * Math.PI * 2;
        return project(Math.cos(lat) * Math.cos(a), Math.sin(lat), Math.cos(lat) * Math.sin(a));
      }, 48);
    }
    for (let j = 0; j < 18; j++) {
      const lon = j * Math.PI * 2 / 18;
      addCurve(t => {
        const lat = -Math.PI / 2 + t * Math.PI;
        return project(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon));
      }, 28);
    }
    const dpr = n / Math.max(1, parseFloat(canvas.style.width));
    const inks = ['rgba(130,78,255,.18)', 'rgba(177,104,255,.42)', 'rgba(229,155,255,.78)'];
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      for (const [a,b] of lines[k]) { ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); }
      ctx.strokeStyle = inks[k];
      ctx.lineWidth = Math.max(1, dpr * .7);
      ctx.stroke();
    }
    // Inclined rings and a bright core give the sphere a luminous silhouette.
    ctx.save();
    ctx.translate(center, center);
    ctx.rotate(-.28 + Math.sin(time * .3) * .12);
    ctx.strokeStyle = 'rgba(222,151,255,.65)';
    ctx.lineWidth = dpr * 1.1;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 1.25, radius * .24, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    const core = ctx.createRadialGradient(center, center, 0, center, center, radius * .34);
    core.addColorStop(0, 'rgba(255,232,255,.83)');
    core.addColorStop(.28, 'rgba(236,153,255,.40)');
    core.addColorStop(1, 'rgba(210,91,255,0)');
    ctx.fillStyle = core;
    ctx.fillRect(center-radius*.34, center-radius*.34, radius*.68, radius*.68);
  }

  function placeHero() {
    const w = art.clientWidth, h = art.clientHeight;
    if (!w || !h) return;
    const mobile = window.matchMedia('(max-width: 600px)').matches;
    const scale = Math.max(w / 1536, h / 1024);
    const px = mobile ? .65 : .5, py = mobile ? .38 : .47;
    const x = art.offsetLeft + (w - 1536 * scale) * px + 1064 * scale;
    const y = art.offsetTop + (h - 1024 * scale) * py + 638 * scale;
    const size = 350 * scale;
    sizeCanvas(heroCanvas, size);
    heroCanvas.style.left = x + 'px';
    heroCanvas.style.top = y + 'px';
    heroCanvas.style.visibility = x < 0 || x > hero.clientWidth || y < 0 || y > hero.clientHeight ? 'hidden' : 'visible';
    sizeCanvas(travel, window.innerWidth < 600 ? 88 : 138);
    sizeCanvas(introCanvas, window.innerWidth < 600 ? 190 : 250);
    if (motion.matches) drawOrb(heroCanvas, 0, .65);
  }

  let introTimer, previousFocus, introActive = false;
  const underlay = [...document.body.children].filter(el => el !== intro && el.tagName !== 'SCRIPT');
  const oldInert = new Map();
  function closeIntro() {
    if (!introActive) return;
    introActive = false;
    clearTimeout(introTimer);
    intro.classList.add('intro-exit');
    document.body.classList.remove('intro-open');
    underlay.forEach(el => { el.inert = oldInert.get(el) || false; });
    intro.hidden = true;
    if (previousFocus && previousFocus.isConnected) previousFocus.focus({preventScroll:true});
  }
  function startIntro() {
    if (motion.matches) return;
    try {
      if (sessionStorage.getItem('zeeshan-intro-seen')) return;
      sessionStorage.setItem('zeeshan-intro-seen', '1');
    } catch (_) {}
    previousFocus = document.activeElement;
    introActive = true;
    underlay.forEach(el => { oldInert.set(el, el.inert); el.inert = true; });
    document.body.classList.add('intro-open');
    intro.hidden = false;
    skip.focus({preventScroll:true});
    introTimer = setTimeout(closeIntro, 2400);
  }
  skip.addEventListener('click', closeIntro);
  document.addEventListener('keydown', e => {
    if (introActive && (e.key === 'Escape' || e.key === 'Tab')) {
      if (e.key === 'Escape') closeIntro();
      else { e.preventDefault(); skip.focus(); }
    }
  });
  window.addEventListener('resize', placeHero, {passive:true});
  window.addEventListener('load', placeHero, {once:true});
  placeHero();
  startIntro();
  let last = 0, raf = 0;
  function tick(ms) {
    raf = requestAnimationFrame(tick);
    if (document.hidden || ms - last < 33) return;
    last = ms;
    const t = ms / 1000;
    if (heroCanvas.getBoundingClientRect().bottom > 0 && heroCanvas.style.visibility !== 'hidden')
      drawOrb(heroCanvas, t, .72);
    if (introActive) drawOrb(introCanvas, t * 1.5, 1);
    const heroBottom = hero.getBoundingClientRect().bottom;
    const opacity = Math.min(.72, Math.max(0, (90 - heroBottom) / 140));
    travel.style.opacity = opacity.toFixed(2);
    if (opacity > 0 && !introActive) {
      const size = parseFloat(travel.style.width);
      const x = window.innerWidth - size * .38 + Math.sin(t * .55) * 9;
      const y = window.innerHeight * (.42 + .23 * Math.sin(t * .32)) + Math.sin(window.scrollY / 280) * 38;
      travel.style.transform = 'translate3d(' + (x-size/2) + 'px,' + (y-size/2) + 'px,0)';
      drawOrb(travel, t * 1.25, .85);
    }
  }
  function syncMotion() {
    cancelAnimationFrame(raf);
    if (motion.matches) {
      closeIntro();
      travel.style.opacity = '0';
      drawOrb(heroCanvas, 0, .65);
    } else raf = requestAnimationFrame(tick);
  }
  motion.addEventListener('change', syncMotion);
  syncMotion();
})();
