const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const experience = document.querySelector('.prologue');
if (experience) {
  import('./sequence.js').then(module => module.mountSequence(experience));
  const launcher = document.querySelector('[data-flight-open]');
  const dialog = document.querySelector('.flight-dialog');
  if (launcher && typeof dialog?.showModal === 'function') {
    let flight;
    async function openFlight() {
      launcher.setAttribute('aria-busy','true');
      try {
        flight ||= import('./grapple.js').then(module => module.mountGrapple(dialog));
        const start=await flight;
        if (!dialog.open) dialog.showModal();
        start();
      } catch {
        flight=null;
        if(dialog.open) dialog.close();
        location.assign(launcher.href);
      } finally { launcher.removeAttribute('aria-busy'); }
    }
    launcher.addEventListener('click',event=>{event.preventDefault();openFlight();});
    dialog.querySelector('.flight-close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>{if(location.hash==='#grapple') history.replaceState(null,'',location.pathname+location.search);});
    if(location.hash==='#grapple') openFlight();
  }
}
if (document.querySelector('.detail')) mountReader();
for(const ident of document.querySelectorAll('[data-ident]')) {
  const film=ident.querySelector('[data-logo-film]');
  const control=ident.querySelector('[data-logo-play]');
  const label=control.querySelector('span');
  let started=false;
  function stop(){
    film.pause();ident.removeAttribute('data-playing');
    label.textContent=started?'Replay logo animation':'Play logo animation';
  }
  control.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||film.error)return;
    event.preventDefault();
    if(ident.hasAttribute('data-playing')){stop();return;}
    if(!film.getAttribute('src'))film.src=film.dataset.logoFilm;
    film.currentTime=0;
    ident.setAttribute('data-playing','');label.textContent='Stop animation';
    film.play().then(()=>{started=true;}).catch(stop);
  });
  film.addEventListener('ended',stop);
  film.addEventListener('error',()=>{stop();label.textContent='Open logo film';});
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop();}).observe(ident);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  for(const button of document.querySelectorAll('[data-motion],[data-open-reel]'))button.addEventListener('click',stop);
  window.addEventListener('pagehide',stop);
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
