// A local two-receiver demonstration using the arc and scoring from the Unity prefab.
const lane = 6;
const receivers = [0, lane];
const hitRadius = 1.5, earlyRadius = 3.5;

function mountJuggle(game) {
  const pad = game.querySelector('.juggle-pad');
  const flight = game.querySelector('.juggle-flight');
  const cue = game.querySelector('.juggle-cue');
  const pause = game.querySelector('.juggle-pause');
  const feedback = game.querySelector('[role=status]');
  const speedText = game.querySelector('[data-juggle-speed]');
  const damageText = game.querySelector('[data-juggle-damage]');
  let state = 'idle', target = 1, speed = 1, tier = 1;
  let fromX = 0, fromHeight = 0, started = 0, pausedAt = 0, frame = 0;
  let legDistance = lane;

  function position(now) {
    const seconds = (1.2 + legDistance * .15) / speed;
    const progress = Math.min(1, Math.max(0, (now - started) / (1000 * seconds)));
    const x = fromX + (receivers[target] - fromX) * progress;
    const height = fromHeight * (1 - progress) + (2 + .35 * legDistance) * Math.sin(Math.PI * progress);
    return {x, height, progress, distance:Math.hypot(receivers[target] - x, height)};
  }

  function settle(hit, reason, ball, now) {
    tier = Math.max(1, tier + (hit ? 1 : -2));
    speed = hit ? speed * 1.2 : Math.max(.5, speed * .6);
    speedText.textContent = Number(speed.toFixed(2)) + '×';
    const damage = 50 * tier;
    damageText.textContent = String(damage);
    feedback.textContent = reason + ' at P' + (target + 1) + ' · ' + damage + ' burst damage';
    pad.dataset.result = hit ? 'hit' : 'miss';
    fromX = ball.x;
    fromHeight = ball.height;
    target = 1 - target;
    legDistance = Math.hypot(receivers[target] - fromX, fromHeight);
    pad.dataset.target = String(target + 1);
    started = now;
  }

  function draw(now) {
    let ball = position(now);
    if (ball.progress >= 1) {
      settle(false, 'Miss', ball, now);
      ball = position(now);
    }
    flight.style.transform = 'translate3d(' + (19 + ball.x / lane * 62).toFixed(2) + '%, ' + (66 - ball.height * 10).toFixed(2) + '%, 0)';
    const ready = ball.distance <= hitRadius;
    pad.toggleAttribute('data-ready', ready);
    const message = (ready ? 'Return now' : 'Incoming') + ' · P' + (target + 1);
    if (cue.textContent !== message) cue.textContent = message;
  }

  function animate(now) {
    draw(now);
    frame = requestAnimationFrame(animate);
  }

  function hold() {
    if (state !== 'running') return;
    cancelAnimationFrame(frame);
    state = 'paused';
    pausedAt = performance.now();
    cue.textContent = 'Rally paused';
    pad.setAttribute('aria-label', 'Resume rally');
    pause.textContent = 'Resume';
  }

  function activate() {
    const now = performance.now();
    if (state !== 'running') {
      started = state === 'paused' ? started + now - pausedAt : now;
      state = 'running';
      pause.disabled = false;
      pause.textContent = 'Pause';
      pad.setAttribute('aria-label', 'Return the ball');
      animate(now);
      return;
    }
    const ball = position(now);
    if (ball.progress >= 1) settle(false, 'Miss', ball, now);
    else if (ball.distance < earlyRadius) {
      const hit = ball.distance <= hitRadius;
      settle(hit, hit ? 'Clean return' : 'Too early', ball, now);
    }
    draw(now);
  }

  pad.addEventListener('click', () => {
    if (document.activeElement !== pad) pad.focus({preventScroll:true});
    activate();
  });
  pad.addEventListener('keydown', event => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (!event.repeat) activate();
  });
  pause.addEventListener('click', () => {
    if (state === 'running') hold();
    else { activate(); pad.focus({preventScroll:true}); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) hold(); });
  window.addEventListener('pagehide', hold);
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) hold(); }).observe(game);
  game.hidden = false;
  const shortcut = game.closest('.detail')?.querySelector('[data-juggle-link]');
  if (shortcut) shortcut.hidden = false;
}

for (const game of document.querySelectorAll('[data-juggle]')) mountJuggle(game);
