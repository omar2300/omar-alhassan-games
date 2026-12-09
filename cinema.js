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
for(const cues of document.querySelectorAll('.film-cues')) mountClipCues(cues);

async function fetchClip(url){
  const response=await fetch(url);
  if(!response.ok)throw Error('Could not load the clip');
  return response.blob();
}

function mountClipCues(cues) {
  const video=cues.parentElement.querySelector('video');
  const cuts=[...cues.querySelectorAll('[data-cut]')];
  if(cuts.length){
    let active=0;
    function playCut(index){
      active=index;
      cuts.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
      video.src=cuts[index].dataset.cut;
      video.play().catch(()=>{});
    }
    cuts.forEach((b,i)=>b.addEventListener('click',()=>playCut(i)));
    video.addEventListener('ended',()=>{if(active+1<cuts.length)playCut(active+1);});
    cues.hidden=false;return;
  }
  const sources=[...video.querySelectorAll('source')];
  let buffer=null,blobURL=null,request=0;
  async function loadBuffer(url){
    const blob=await fetchClip(url);
    blobURL=URL.createObjectURL(blob);
    await new Promise((resolve,reject)=>{
      const cleanup=()=>{video.removeEventListener('loadedmetadata',ready);video.removeEventListener('error',error);};
      const ready=()=>{cleanup();resolve();};
      const error=()=>{cleanup();reject(Error('Could not decode the replay'));};
      video.addEventListener('loadedmetadata',ready);video.addEventListener('error',error);
      video.preload='auto';video.src=blobURL;video.load();
    });
  }
  cues.hidden=false;
  for(const button of cues.querySelectorAll('button')) button.addEventListener('click',async()=>{
    const attempt=++request,time=Number(button.dataset.filmCue);
    const ready=video.seekable.length && video.seekable.end(video.seekable.length-1)>=time;
    if(!ready || buffer){
      cues.setAttribute('aria-busy','true');
      try{
        // A complete short clip remains seekable when a host only offers full-file responses.
        const source=sources.find(s=>!s.media || matchMedia(s.media).matches);
        buffer ||= loadBuffer(source.src);
        await buffer;
      }catch{
        buffer=null;
        if(blobURL){URL.revokeObjectURL(blobURL);blobURL=null;video.removeAttribute('src');video.load();}
      }finally{if(attempt===request)cues.removeAttribute('aria-busy');}
    }
    if(attempt!==request)return;
    video.currentTime=time;
    video.play().catch(()=>{});
  });
  window.addEventListener('pagehide',event=>{
    if(!event.persisted && blobURL)URL.revokeObjectURL(blobURL);
  });
}

function mountIdent(ident) {
  // The film carries the original sparks. The registered dragon underneath stays at its native resolution.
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

  // The left half carries light only. The right half is its opacity mask.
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
    const opening=Math.min(1,film.currentTime/.33);
    const reveal=Math.min(1,Math.max(0,(film.currentTime-3.63)/.90));
    ident.style.setProperty('--mark-reveal',String(Math.max(1-opening*opening*(3-2*opening),reveal)));
    lastTime=time;
    ident.setAttribute('data-playing','');
  }
  function animate(){
    if(!requested)return;
    draw();frame=requestAnimationFrame(animate);
  }
  function stop(){
    request++;requested=false;cancelAnimationFrame(frame);lastTime=-1;
    film.pause();ident.removeAttribute('data-playing');ident.style.removeProperty('--mark-reveal');control.removeAttribute('aria-busy');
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
  const start=group.querySelector('[data-frog-start]');
  const source=[game.getAttribute('src'),wheel.dataset.frogWheel];
  const cameras=[game,wheel],urls=[];
  let running=false,preparation=null;
  function prepare(){
    preparation ||= Promise.all(source.map(fetchClip)).then(blobs=>{
      for(const [i,clip] of blobs.entries()){
        const url=URL.createObjectURL(clip);urls.push(url);
        cameras[i].preload='auto';cameras[i].src=url;
      }
    }).catch(()=>{
      wheel.src=source[1];wheel.preload='auto';
    });
    return preparation;
  }
  start.hidden=false;game.controls=false;
  start.addEventListener('click',async()=>{
    if(start.getAttribute('aria-busy')==='true')return;
    start.setAttribute('aria-busy','true');start.textContent='Loading run';
    await prepare();
    const restoreFocus=document.activeElement===start;
    start.hidden=true;game.controls=true;
    if(restoreFocus)game.focus({preventScroll:true});
    game.play().catch(()=>{});
  });
  if(!navigator.connection?.saveData){
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){observer.disconnect();prepare();}
    },{rootMargin:'150px'});
    observer.observe(group);
  }
  function synchronize(force=false){
    if(wheel.readyState<1)return;
    const seekable=wheel.seekable;
    if(seekable.length && seekable.end(seekable.length-1)>=game.currentTime && (force||Math.abs(game.currentTime-wheel.currentTime)>.12))wheel.currentTime=game.currentTime;
    wheel.playbackRate=game.playbackRate;
  }
  function follow(){
    synchronize();
    if(running && !game.paused && !game.seeking && wheel.paused)wheel.play().catch(()=>{});
  }
  game.addEventListener('playing',()=>{running=true;follow();});
  game.addEventListener('seeking',()=>{running=false;wheel.pause();synchronize(true);});
  game.addEventListener('seeked',()=>{synchronize(true);if(game.paused)wheel.pause();});
  for(const event of ['pause','waiting','ended'])game.addEventListener(event,()=>{running=false;wheel.pause();synchronize();});
  game.addEventListener('timeupdate',follow);
  game.addEventListener('ratechange',()=>synchronize());
  wheel.addEventListener('loadedmetadata',()=>synchronize(true));
  wheel.addEventListener('canplay',follow);
  window.addEventListener('pagehide',event=>{
    game.pause();wheel.pause();
    if(!event.persisted)for(const url of urls)URL.revokeObjectURL(url);
  });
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
