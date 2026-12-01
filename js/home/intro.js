(() => {
  const dialog = document.querySelector('#home-intro');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const seenKey = 'portfolio-playful-intro-v1';
  if (!dialog.showModal || motion.matches || location.hash || window.scrollY ||
      performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;
  try {
    if (sessionStorage.getItem(seenKey)) return;
  } catch { /* Storage is optional for playback. */ }

  const video = dialog.querySelector('video');
  const line = dialog.querySelector('.intro-line');
  const root = document.documentElement;
  let frame, deadline, finished = false;

  function close() {
    finished = true;
    clearTimeout(deadline);
    cancelAnimationFrame(frame);
    root.classList.remove('intro-playing');
    video.pause();
    dialog.close();
    motion.removeEventListener('change', close);
    window.removeEventListener('pagehide', close);
  }

  function armTimeout(ms) {
    clearTimeout(deadline);
    deadline = setTimeout(close, ms);
  }

  function handoff() {
    if (finished) return;
    const t = video.currentTime;
    // Take over the moving paddle once the ball disappears, before the baked title.
    if (t < 5.68) {
      frame = requestAnimationFrame(handoff);
      return;
    }
    video.pause();
    const {width, height} = video.getBoundingClientRect();
    const scale = Math.min(width / 1280, height / 720);
    const left = (width - 1280 * scale) / 2;
    const top = (height - 720 * scale) / 2;
    const p = Math.min(1, Math.max(0, (t - 5.41) / .89));
    const eased = p * p * (3 - 2 * p);
    const name = document.querySelector('#nameHover');
    const row = name.closest('.row').getBoundingClientRect();
    const target = name.getBoundingClientRect();
    const startX = left + (630 - 582 * eased) * scale;
    const startY = top + (466 - 82 * eased) * scale;
    const startWidth = (140 + 518 * eased) * scale;
    const start = `translate(${startX}px, ${startY}px) scaleX(${startWidth})`;
    const end = `translate(${target.left}px, ${row.bottom - 3}px) scaleX(${target.width})`;
    line.animate([
      {transform: start, opacity: 1},
      {transform: end, opacity: 1, offset: .76},
      {transform: end, opacity: 0}
    ], {duration: 930, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards'});
    dialog.classList.add('revealing');
    root.classList.remove('intro-playing');
    armTimeout(950);
  }

  dialog.querySelector('button').addEventListener('click', close);
  dialog.addEventListener('cancel', close);
  video.addEventListener('error', close, {once: true});
  motion.addEventListener('change', close);
  window.addEventListener('pagehide', close);
  root.classList.add('intro-playing');
  dialog.showModal();
  video.src = 'images/one-continuous-line-playful.mp4';
  armTimeout(3000);
  video.play().then(() => {
    if (finished) return;
    try { sessionStorage.setItem(seenKey, '1'); } catch {}
    armTimeout(10000);
    frame = requestAnimationFrame(handoff);
  }).catch(close);
})();
