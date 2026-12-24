(() => {
  'use strict';
  const video = document.getElementById('hero-video');
  const toggle = document.querySelector('.hero-video-toggle');
  if (!video || !toggle) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let pausedByUser = false;
  video.muted = true;
  function update() {
    toggle.textContent = video.paused ? 'Play video' : 'Pause video';
    toggle.setAttribute('aria-label', video.paused ? 'Play background video' : 'Pause background video');
  }
  function sync() {
    toggle.hidden = motion.matches;
    if (motion.matches || document.hidden || pausedByUser) video.pause();
    else video.play().catch(update);
    update();
  }
  video.addEventListener('play', update);
  video.addEventListener('pause', update);
  video.addEventListener('error', () => { toggle.hidden = true; });
  toggle.addEventListener('click', () => {
    pausedByUser = !video.paused;
    if (pausedByUser) video.pause();
    else video.play().catch(update);
    update();
  });
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
})();
