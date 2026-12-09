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
