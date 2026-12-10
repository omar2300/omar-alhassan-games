function enableStudy(study) {
  const frame = study.querySelector('.render-window');
  const handle = frame.querySelector('[role="slider"]');
  const video = frame.querySelector('video');
  const canvas = frame.querySelector('canvas');
  const ctx = canvas.getContext('2d', {alpha: false});
  const button = study.querySelector('.render-play');
  const time = study.querySelector('.render-time');
  const feedback = study.querySelector('.render-feedback');
  let position = 50;
  let drag = null;
  let callback = null;
  let lastTime = -1;

  // Both takes are in the same decoded frame. Top is Xbox, bottom is native PC.
  function draw() {
    if (!ctx || video.readyState < 2 || !video.videoWidth) return;
    const width = video.videoWidth, height = video.videoHeight / 2;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const cut = Math.round(width * position / 100);
    if (cut > 0) ctx.drawImage(video, 0, 0, cut, height, 0, 0, cut, height);
    if (cut < width) ctx.drawImage(video, cut, height, width-cut, height, cut, 0, width-cut, height);
    canvas.hidden = false;
    lastTime = video.currentTime;
  }
  function move(value) {
    position = Math.max(0, Math.min(100, Math.round(value)));
    frame.style.setProperty('--cut', position + '%');
    handle.setAttribute('aria-valuenow', String(position));
    handle.setAttribute('aria-valuetext', position + '% Xbox 360');
    if (!canvas.hidden) draw();
  }
  handle.hidden = false;
  move(position);
  study.querySelector('#render-hint').textContent = 'Drag the line or use the arrow keys to compare the same shot.';
  handle.addEventListener('keydown', event => {
    const step = event.shiftKey ? 10 : 1;
    const keys = {ArrowLeft:position-step, ArrowDown:position-step, ArrowRight:position+step, ArrowUp:position+step, PageUp:position+10, PageDown:position-10, Home:0, End:100};
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    move(keys[event.key]);
  });
  const moveTo = x => move(100 * (x - drag.bounds.left) / drag.bounds.width);
  frame.addEventListener('pointerdown', event => {
    if (drag || !event.isPrimary || event.button !== 0) return;
    drag = {id:event.pointerId, bounds:frame.getBoundingClientRect(), x:event.clientX, y:event.clientY, moved:false};
    frame.setPointerCapture(event.pointerId);
  });
  frame.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.moved) {
      const dx = Math.abs(event.clientX - drag.x), dy = Math.abs(event.clientY - drag.y);
      if (dx < 3 || (event.pointerType === 'touch' && dy > dx)) return;
      drag.moved = true;
      handle.focus({preventScroll:true});
    }
    moveTo(event.clientX);
  });
  frame.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    if (drag.moved || Math.hypot(event.clientX-drag.x, event.clientY-drag.y) < 8) {
      handle.focus({preventScroll:true});
      moveTo(event.clientX);
    }
    drag = null;
  });
  const cancel = event => { if (drag?.id === event.pointerId) drag = null; };
  frame.addEventListener('pointercancel', cancel);
  frame.addEventListener('lostpointercapture', cancel);

  if (!ctx || !video.canPlayType('video/mp4')) return;
  study.querySelector('.render-transport').hidden = false;
  const hasVideoCallbacks = typeof video.requestVideoFrameCallback === 'function';
  function stopDrawing() {
    if (callback === null) return;
    if (hasVideoCallbacks) video.cancelVideoFrameCallback(callback);
    else cancelAnimationFrame(callback);
    callback = null;
  }
  function nextFrame() {
    callback = null;
    if (video.paused || video.ended) return;
    if (hasVideoCallbacks || video.currentTime !== lastTime) draw();
    callback = hasVideoCallbacks ? video.requestVideoFrameCallback(nextFrame) : requestAnimationFrame(nextFrame);
  }
  function updateButton() {
    button.textContent = video.paused ? 'Play comparison' : 'Pause comparison';
    button.classList.toggle('is-playing', !video.paused);
  }
  function failed() {
    stopDrawing();
    video.pause();
    canvas.hidden = true;
    updateButton();
    feedback.textContent = 'Video unavailable. You can still drag to compare the opening frame.';
  }
  video.addEventListener('playing', () => { stopDrawing(); nextFrame(); updateButton(); });
  video.addEventListener('play', updateButton);
  video.addEventListener('pause', () => { stopDrawing(); if (!canvas.hidden) draw(); updateButton(); });
  video.addEventListener('error', failed);
  video.addEventListener('timeupdate', () => {
    if (Number.isFinite(video.duration)) time.textContent = Math.floor(video.currentTime) + 's / ' + Math.round(video.duration) + 's';
  });
  button.addEventListener('click', () => {
    if (!video.paused) { video.pause(); return; }
    feedback.textContent = '';
    if (!video.getAttribute('src') || video.error) video.src = video.dataset.compareFilm;
    video.play().catch(error => { if (error.name !== 'AbortError') failed(); });
  });
  const pause = () => video.pause();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => { if (!entries[0].isIntersecting) pause(); });
    observer.observe(frame);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('pagehide', pause);
  study.closest('dialog')?.addEventListener('close', pause);
}

const pageStudy = document.querySelector('[data-render-study]');
if (pageStudy) enableStudy(pageStudy);
const chapterFilm = document.querySelector('.recomp-film');
chapterFilm?.addEventListener('playing', () => chapterFilm.classList.add('has-gameplay'), {once:true});
const dialog = document.querySelector('.render-dialog');
const opener = document.querySelector('[data-open-comparison]');
if (dialog && opener && typeof dialog.showModal === 'function') {
  opener.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const template = dialog.querySelector('template');
    if (template) {
      template.replaceWith(template.content.cloneNode(true));
      enableStudy(dialog.querySelector('[data-render-study]'));
      dialog.querySelector('[data-render-close]').addEventListener('click', () => dialog.close());
    }
    event.preventDefault();
    dialog.showModal();
  });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => opener.focus({preventScroll:true}));
}
