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
for(const ident of document.querySelectorAll('[data-ident]')) mountIdent(ident);
for(const playtest of document.querySelectorAll('[data-frog-playtest]')) mountPlaytest(playtest);
for(const cues of document.querySelectorAll('.film-cues')) {
  const video=cues.parentElement.querySelector('video');
  let pending=null;
  function seek(){
    if(video.readyState<1 || pending===null)return;
    video.currentTime=pending;pending=null;
  }
  video.addEventListener('loadedmetadata',seek);
  cues.hidden=false;
  for(const button of cues.querySelectorAll('button')) button.addEventListener('click',()=>{
    pending=Number(button.dataset.filmCue);seek();
    video.play().catch(()=>{});
  });
}

function mountIdent(ident) {
  // Keep the colour/matte film off the page. Only the composited drawing belongs in the mark.
  const film=document.createElement('video');
  film.muted=true;film.playsInline=true;film.preload='none';
  const control=ident.querySelector('[data-logo-play]');
  const label=control.querySelector('span');
  const canvas=ident.querySelector('canvas[data-logo-film]');
  const output=canvas.getContext('2d');
  if(!output)return;
  const strip=document.createElement('canvas');
  const input=strip.getContext('2d',{willReadFrequently:true});
  if(!input)return;
  const side=canvas.width;
  strip.width=2*side;strip.height=side;
  const pixels=output.createImageData(side,side);
  let started=false,requested=false,failed=false,request=0,frame=0,lastTime=-1;

  // The left half carries the original colours. The right half is its registered opacity mask.
  function draw(){
    if(film.readyState<2)return;
    const time=Math.floor(film.currentTime*100/3);
    if(time===lastTime)return;
    input.drawImage(film,0,0,strip.width,side);
    const packed=input.getImageData(0,0,strip.width,side).data;
    const rgba=pixels.data;
    let dest=0;
    for(let row=0;row<side;row++){
      let colour=row*strip.width*4,matte=colour+side*4;
      for(let x=0;x<side;x++,colour+=4,matte+=4,dest+=4){
        rgba[dest]=packed[colour];rgba[dest+1]=packed[colour+1];rgba[dest+2]=packed[colour+2];
        const opacity=packed[matte];rgba[dest+3]=opacity<5?0:opacity>251?255:opacity;
      }
    }
    output.putImageData(pixels,0,0);
    lastTime=time;
    ident.setAttribute('data-playing','');
  }
  function animate(){
    if(!requested)return;
    draw();frame=requestAnimationFrame(animate);
  }
  function stop(){
    request++;requested=false;cancelAnimationFrame(frame);lastTime=-1;
    film.pause();ident.removeAttribute('data-playing');control.removeAttribute('aria-busy');
    label.textContent=failed?'Open logo film':started?'Replay logo animation':'Play logo animation';
  }
  control.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||failed)return;
    event.preventDefault();
    if(requested){stop();return;}
    const attempt=++request;
    requested=true;control.setAttribute('aria-busy','true');
    label.textContent='Stop animation';
    if(!film.getAttribute('src'))film.src=canvas.dataset.logoFilm;
    film.currentTime=0;
    film.play().then(()=>{
      if(attempt!==request)return;
      started=true;control.removeAttribute('aria-busy');animate();
    }).catch(()=>{if(attempt===request)stop();});
  });
  film.addEventListener('ended',stop);
  film.addEventListener('error',()=>{failed=true;stop();});
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop();}).observe(ident);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  for(const button of document.querySelectorAll('[data-motion],[data-open-reel]'))button.addEventListener('click',stop);
  window.addEventListener('pagehide',stop);
}

function mountPlaytest(group) {
  const game=group.querySelector('[data-frog-game]'),wheel=group.querySelector('[data-frog-wheel]');
  let running=false;
  function synchronize(force=false){
    if(wheel.readyState<1)return;
    if(force||Math.abs(game.currentTime-wheel.currentTime)>.12)wheel.currentTime=game.currentTime;
    wheel.playbackRate=game.playbackRate;
  }
  function loadWheel(){
    if(!wheel.getAttribute('src'))wheel.src=wheel.dataset.frogWheel;
  }
  function follow(){
    synchronize();
    if(running && !game.paused && !game.seeking && wheel.paused)wheel.play().catch(()=>{});
  }
  game.addEventListener('play',loadWheel);
  game.addEventListener('playing',()=>{running=true;follow();});
  game.addEventListener('seeking',()=>{running=false;wheel.pause();loadWheel();synchronize(true);});
  game.addEventListener('seeked',()=>{synchronize(true);if(game.paused)wheel.pause();});
  for(const event of ['pause','waiting','ended'])game.addEventListener(event,()=>{running=false;wheel.pause();synchronize();});
  game.addEventListener('timeupdate',follow);
  game.addEventListener('ratechange',()=>synchronize());
  wheel.addEventListener('loadedmetadata',()=>synchronize(true));
  wheel.addEventListener('canplay',follow);
  window.addEventListener('pagehide',()=>{game.pause();wheel.pause();});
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
