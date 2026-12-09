import { lightField } from './light-field.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const experience = document.querySelector('.experience');
if (experience) {
  mountGallery(experience);
  const launcher = document.querySelector('[data-flight-open]');
  const dialog = document.querySelector('.flight-dialog');
  if (launcher && typeof dialog?.showModal === 'function') {
    let flight;
    async function openFlight() {
      if (!dialog.open) dialog.showModal();
      flight ||= import('./grapple.js').then(module => module.mountGrapple(dialog));
      try { (await flight)(); } catch { dialog.close(); location.hash='projects'; }
    }
    launcher.addEventListener('click',event=>{event.preventDefault();openFlight();});
    dialog.querySelector('.flight-close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>{if(location.hash==='#grapple') history.replaceState(null,'',location.pathname+location.search);});
    if(location.hash==='#grapple') openFlight();
  }
}
if (document.querySelector('.detail')) mountReader();
const logoControl=document.querySelector('[data-logo-play]');
if (logoControl) {
  const logo=document.querySelector('[data-animated-logo]');
  const staticSrc=logo.getAttribute('src');
  let playing=false,timer;
  const stop=()=>{
    clearTimeout(timer);playing=false;logo.onload=null;logo.onerror=null;
    logo.src=staticSrc;logo.closest('.signature').classList.remove('playing');
    logoControl.textContent='Play logo animation';
  };
  logoControl.addEventListener('click',event=>{
    event.preventDefault();
    if(playing){stop();return;}
    playing=true;logo.closest('.signature').classList.add('playing');
    logoControl.textContent='Stop animation';
    logo.onload=()=>{timer=setTimeout(stop,5430);};
    logo.onerror=()=>{stop();logoControl.textContent='Watch the animation on Tumblr';logoControl.replaceWith(logoControl.cloneNode(true));};
    logo.src=logo.dataset.animatedLogo;
  });
  window.addEventListener('pagehide',stop);
}

function mountGallery(root) {
  const space = root.querySelector('.gallery-space');
  const screens = [...root.querySelectorAll('[data-screen]')];
  const dots = [...root.querySelectorAll('[data-project-index]')];
  const title = root.querySelector('.gallery-title');
  const format = root.querySelector('.gallery-format');
  const hit = root.querySelector('.gallery-hit');
  const count = screens.length;
  const mod = value => (value % count + count) % count;
  const offset = value => mod(value + count/2) - count/2;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const canvas = root.querySelector('.light-field');
  let drawLight;
  try { if (!reduced.matches) drawLight = lightField(canvas); } catch { /* The photographic background also works on its own. */ }
  canvas.addEventListener('webglcontextlost', () => { drawLight = null; delete canvas.dataset.ready; });
  let current = 0, target = 0, position = 0, speed = 0, travel = 0;
  let aimX = 0, aimY = 0, tiltX = 0, tiltY = 0;
  let visible = true, frame = 0, previous = 0, lastLight = 0, clock = 0, width = space.clientWidth;
  let drag = null, suppressClick = false;

  function choose(index) {
    current = mod(index);
    target += offset(current - mod(target));
    const data = screens[current].dataset;
    title.href = data.route; title.querySelector('span').textContent = data.title;
    hit.href = data.route; hit.setAttribute('aria-label', 'Explore ' + data.title);
    format.textContent = data.format;
    screens.forEach((screen, i) => screen.toggleAttribute('data-front', i === current));
    dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === current)));
    if (reduced.matches) { position = target; speed = 0; }
    requestDraw();
  }
  function paint() {
    for (let i = 0; i < count; i++) {
      const rel = offset(i - position), distance = Math.abs(rel);
      const element = screens[i];
      if (distance > 2.45) { element.style.visibility = 'hidden'; continue; }
      element.style.visibility = 'visible';
      const x = Math.sign(rel) * width * (.255 * Math.min(distance, 1) + .075 * Math.max(distance - 1, 0));
      const y = distance * -11 + tiltY * 4;
      const z = -distance * Math.min(width * .32, 215) - travel * 30;
      const rotation = -8 + rel * -20 + tiltX * 5;
      element.style.transform = 'translate(-50%, -50%) translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,' + z.toFixed(2) +
        'px) rotateY(' + rotation.toFixed(2) + 'deg) rotateX(' + (2 - tiltY * 3).toFixed(2) + 'deg) rotateZ(' + (-2.5 + rel * 2.3).toFixed(2) + 'deg)';
      element.style.opacity = String(clamp(1.0 - distance * .33, .13, 1));
      element.style.filter = 'brightness(' + clamp(1.05 - distance * .29,.31,1.05).toFixed(2) + ')';
      element.style.zIndex = String(Math.round(100 - distance * 10));
    }
  }
  function requestDraw() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = 0;
    const dt = Math.min((now - previous) / 1000 || 1/60, .034); previous = now;
    const oldPosition = position, oldTiltX = tiltX, oldTiltY = tiltY;
    if (!drag?.horizontal && !reduced.matches) {
      speed += ((target - position) * 112 - speed * 19) * dt;
      position += speed * dt;
      if (Math.abs(target-position)<.001 && Math.abs(speed)<.006) { position=target; speed=0; }
    }
    tiltX += (aimX - tiltX) * .12; tiltY += (aimY - tiltY) * .12;
    if (oldPosition !== position || Math.abs(oldTiltX-tiltX)+Math.abs(oldTiltY-tiltY) > .001 || tick.dirty) paint();
    tick.dirty = false;
    if (drawLight && !reduced.matches && now-lastLight > 35) {
      clock += Math.min((now-lastLight)/1000,.065); lastLight=now;
      drawLight(clock,tiltX,tiltY,travel,mod(position));
    }
    if (!reduced.matches && (drawLight || Math.abs(target-position)>.001 || Math.abs(aimX-tiltX)+Math.abs(aimY-tiltY)>.004)) requestDraw();
  }
  function geometry() {
    const rect = root.getBoundingClientRect();
    travel = reduced.matches ? 0 : clamp(-rect.top / Math.max(180,rect.height-root.querySelector('.experience-pin').clientHeight),0,1);
    root.style.setProperty('--travel', travel.toFixed(3)); tick.dirty=true; requestDraw();
  }
  root.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => choose(current + Number(button.dataset.step))));
  dots.forEach((button, i) => button.addEventListener('click', () => choose(i)));
  space.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    choose(e.key === 'Home' ? 0 : e.key === 'End' ? count-1 : current + (e.key === 'ArrowLeft' ? -1 : 1));
  });
  space.addEventListener('dragstart', e => e.preventDefault());
  space.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    suppressClick=false;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:position,horizontal:false};
  });
  space.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!drag.horizontal && Math.abs(dx)>9 && Math.abs(dx)>Math.abs(dy)*1.3) {
      drag.horizontal=true; space.setPointerCapture(e.pointerId);
    }
    if (!drag.horizontal) return;
    if (!reduced.matches) position=drag.start-clamp(dx/Math.max(125,width*.43),-2,2);
    speed=0; tick.dirty=true; requestDraw();
  });
  function finish(e) {
    if (!drag || drag.id!==e.pointerId) return;
    const gesture=drag; drag=null;
    if (!gesture.horizontal) return;
    suppressClick=true;
    const dx=e.clientX-gesture.x;
    const direction=Math.abs(dx)>25 ? -Math.sign(dx) : 0;
    choose(e.type==='pointercancel' ? current : current+direction);
  }
  space.addEventListener('pointerup',finish); space.addEventListener('pointercancel',finish);
  space.addEventListener('pointerleave',()=>{if(drag && !drag.horizontal) drag=null;});
  space.addEventListener('click',e=>{if(suppressClick){e.preventDefault();suppressClick=false;}},true);
  root.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||reduced.matches) return;
    const box=root.getBoundingClientRect(); aimX=clamp((e.clientX-box.left)/box.width*2-1,-1,1); aimY=clamp((e.clientY-box.top)/box.height*2-1,-1,1);requestDraw();
  },{passive:true});
  root.addEventListener('pointerleave',()=>{aimX=0;aimY=0;requestDraw();});
  new ResizeObserver(()=>{width=space.clientWidth;geometry();}).observe(space);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){previous=0;geometry();}else{cancelAnimationFrame(frame);frame=0;}},{rootMargin:'50px'}).observe(root);
  window.addEventListener('scroll',()=>{if(visible)geometry();},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){previous=0;requestDraw();}});
  reduced.addEventListener('change',()=>{aimX=0;aimY=0;position=target;speed=0;geometry();});
  choose(0); tick.dirty=true; paint();
}

function mountReader() {
  const bar=document.createElement('span');
  bar.className='reading-progress'; bar.setAttribute('aria-hidden','true'); document.body.append(bar);
  const art=document.querySelector('.detail-art');
  let pending=false;
  function update() {
    pending=false;
    const ratio=scrollY / Math.max(1,document.documentElement.scrollHeight-innerHeight);
    bar.style.transform='scaleX('+ Math.min(1,Math.max(0,ratio)) +')';
    if(!reduced.matches && art) art.style.setProperty('--case-shift',Math.max(0,Math.min(1,-art.getBoundingClientRect().top/innerHeight)).toFixed(3));
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(update);}}
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);update();
}
