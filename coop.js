// The Unity prefab ticks ten times a second for four seconds. The billboard
// holds the last sum before it counts down, falls and fades.
const tickMs = 100, hits = 40, perHit = 4;
const beamMs = tickMs * hits, holdMs = 2000, fallMs = 800;

function mountCameras(feeds) {
  const video = feeds.querySelector('video');
  if (!video) return;
  const contexts = [...feeds.querySelectorAll('canvas')].map(canvas => canvas.getContext('2d', {alpha:false}));
  if (contexts.some(context => !context)) return;
  const firstTether = Number(feeds.dataset.startAt);
  const cueEvents = ['loadedmetadata','loadeddata','canplay','progress'];
  function startAtTether() {
    // Let slow connections play from the beginning if the cue is still unavailable.
    if (video.currentTime < 1.5) {
      if (!video.seekable.length || video.seekable.end(video.seekable.length - 1) < firstTether) return;
      video.currentTime = firstTether;
    }
    for (const name of cueEvents) video.removeEventListener(name, startAtTether);
  }
  for (const name of cueEvents) video.addEventListener(name, startAtTether);
  let callback = null;
  function draw() {
    if (video.readyState < 2) return;
    // Both 648 × 426 cameras live in one frame, separated by a six-pixel gutter.
    for (const [i, ctx] of contexts.entries()) ctx.drawImage(video, i * 654, 0, 648, 426, 0, 0, 648, 426);
    feeds.dataset.decoded = '';
  }
  function stop() {
    if (callback === null) return;
    if (video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(callback);
    else cancelAnimationFrame(callback);
    callback = null;
  }
  function follow() {
    callback = null;
    draw();
    if (video.paused || document.hidden) return;
    callback = video.requestVideoFrameCallback ? video.requestVideoFrameCallback(follow) : requestAnimationFrame(follow);
  }
  video.addEventListener('playing', () => { stop(); follow(); });
  for (const name of ['loadeddata','seeked']) video.addEventListener(name, draw);
  for (const name of ['pause','ended']) video.addEventListener(name, stop);
}

export function mountCoop(chapter, schedule) {
  const rig = chapter.querySelector('.range-rig');
  const near = rig.querySelector('.pawn-near'), far = rig.querySelector('.pawn-far');
  const canvas = rig.querySelector('.range-beam'), ctx = canvas.getContext('2d');
  const number = rig.querySelector('[data-coop-total]');
  const controls = chapter.querySelector('.coop-controls'), cameras = controls.querySelector('[data-coop-cameras]');
  const status = controls.querySelector('[role=status]');
  const feeds = chapter.querySelector('.coop-feeds'), film = feeds.querySelector('video');
  mountCameras(feeds);
  let visible = false, moving = false, manual = '', cameraMode = false, played = false;
  let lastProgress = 0, manualAt = 0;
  let start = null, frame = 0, width = 0, height = 0, x1 = 0, y1 = 0, x2 = 0, y2 = 0, announce = false;

  function beam(time, power) {
    if (!ctx || !width || !height) return;
    ctx.clearRect(0, 0, width, height);
    const dx = x2 - x1, dy = y2 - y1, length = Math.hypot(dx, dy) || 1;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      const noise = Math.sin(i * 1.73 - time / 93) + .55 * Math.sin(i * .83 + time / 152);
      const jitter = noise * Math.sin(t * Math.PI) * Math.min(7, width / 100) * power;
      const x = x1 + dx * t - dy / length * jitter, y = y1 + dy * t + dx / length * jitter;
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.lineJoin = 'round';
    ctx.setLineDash(power ? [] : [4, 6]);
    ctx.strokeStyle = power ? '#74d5f588' : '#9ddedf75';
    ctx.lineWidth = power ? 6 : 1.4;
    ctx.stroke();
    if (power) { ctx.lineWidth = 2; ctx.strokeStyle = '#e7ffff'; ctx.stroke(); }
  }
  function size() {
    width = rig.clientWidth; height = rig.clientHeight;
    x1 = near.offsetLeft; y1 = near.offsetTop; x2 = far.offsetLeft; y2 = far.offsetTop;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    beam(0, 0);
  }
  new ResizeObserver(size).observe(rig);
  function readout(value, alpha, drop) {
    const digits = String(value);
    if (number.textContent !== digits) number.textContent = digits;
    number.style.opacity = alpha;
    rig.style.setProperty('--echo-opacity',1 - alpha);
    number.style.transform = 'translateY(' + drop + 'px)';
  }
  function stop() {
    cancelAnimationFrame(frame); frame = 0; start = null;
    rig.removeAttribute('data-firing'); beam(0, 0);
  }
  function animate(now) {
    const time = Math.max(0, now - start);
    const decay = Math.min(1, Math.max(0, (time - beamMs - holdMs) / fallMs));
    const count = Math.min(hits, Math.floor(time / tickMs) + 1);
    const easing = decay * decay * (3 - 2 * decay);
    readout(Math.round(count * perHit * (1 - decay)), 1 - easing, 32 * easing);
    rig.toggleAttribute('data-firing', time < beamMs);
    beam(time, time < beamMs ? Math.min(1, (beamMs - time) / 180) : 0);
    if (decay < 1) frame = requestAnimationFrame(animate);
    else {
      stop();
      if (announce) status.textContent = 'Forty hits dealt 160 damage. The tally has faded.';
    }
  }
  function fire(fromButton) {
    stop(); announce = fromButton; played = true;
    if (!moving) {
      readout(hits * perHit, 1, 0); beam(0, 1);
      if (fromButton) status.textContent = 'Forty hits deal 160 damage.';
      return;
    }
    if (fromButton) status.textContent = 'Tether fired.';
    start = performance.now(); animate(start);
  }
  function showCameras(show) {
    if (show === cameraMode) return;
    cameraMode = show; chapter.toggleAttribute('data-cameras', show);
    cameras.setAttribute('aria-pressed', String(show));
    if (show) stop();
    else readout(hits * perHit, 1, 0);
  }
  controls.hidden = false;
  controls.querySelector('[data-coop-pulse]').addEventListener('click', () => {
    manual = 'tether'; manualAt = lastProgress; showCameras(false); fire(true); schedule();
  });
  cameras.addEventListener('click', () => {
    manual = cameraMode ? 'tether' : 'cameras'; manualAt = lastProgress; showCameras(manual === 'cameras');
    if (cameraMode && film) {
      if (!film.getAttribute('src')) film.src = film.dataset.film;
      film.play().catch(() => {});
    }
    status.textContent = cameraMode ? 'Showing both player cameras from the same playtest.' : 'Showing the tether.';
    schedule();
  });
  return {
    update(focused, motion, progress) {
      if (moving && !motion) {
        stop(); played = true; manual = '';
        readout(hits * perHit, 1, 0);
      }
      moving = motion;
      if (!focused) {
        if (visible) { stop(); manual = ''; played = false; showCameras(false); readout(hits * perHit, 1, 0); }
        visible = false; return;
      }
      visible = true;
      const camerasByScroll = motion && progress > (cameraMode ? .40 : .49);
      if (motion && Math.abs(progress - manualAt) > .16 && (manual === 'tether' || camerasByScroll)) manual = '';
      lastProgress = progress;
      showCameras(manual ? manual === 'cameras' : camerasByScroll);
      if (!cameraMode && !played && motion) fire(false);
    },
    wantsFilm: () => visible && cameraMode
  };
}
