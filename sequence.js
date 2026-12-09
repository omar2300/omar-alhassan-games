import { lightField } from './light-field.js';

const clamp = value => Math.max(0, Math.min(1, value));

// On a narrow screen, recompose the two clean camera panes from the same decoded frame.
function fitTwinCameras(monitors) {
  const narrow=matchMedia('(max-width:740px) and (min-height:510px), (min-width:741px) and (max-aspect-ratio:1/1)');
  const canvas=monitors.querySelector('canvas'), film=monitors.querySelector('video');
  if(!film || !canvas)return;
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)return;
  const still=new Image();
  let callback=0;
  function draw() {
    if(!narrow.matches){monitors.removeAttribute('data-stacked');return;}
    const source=film.readyState>=2?film:still;
    if(source===still && !still.naturalWidth)return;
    // The exported stream has two 648 x 426 panes and a six-pixel center gutter.
    ctx.fillStyle='#45204f';ctx.fillRect(0,0,648,858);
    ctx.drawImage(source,0,0,648,426,0,0,648,426);
    ctx.drawImage(source,654,0,648,426,0,432,648,426);
    monitors.setAttribute('data-stacked','');
  }
  function animate() {
    callback=0;draw();
    if(!narrow.matches || film.paused || document.hidden)return;
    callback=film.requestVideoFrameCallback ? film.requestVideoFrameCallback(animate) : requestAnimationFrame(animate);
  }
  function sync() {
    if(callback) {
      if(film.cancelVideoFrameCallback) film.cancelVideoFrameCallback(callback);
      else cancelAnimationFrame(callback);
      callback=0;
    }
    if(narrow.matches && !still.getAttribute('src'))still.src=film.poster;
    animate();
  }
  still.onload=draw;
  for(const name of ['playing','pause','loadeddata'])film.addEventListener(name,sync);
  narrow.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);sync();
}

export function mountSequence(opening) {
  const sequence=document.querySelector('.sequence');
  const bar=sequence.querySelector('.chapter-nav');
  const index=bar.querySelector('.chapter-index');
  const links=[...index.querySelectorAll('a')];
  const readNumber=bar.querySelector('[data-progress-number]');
  const readTitle=bar.querySelector('[data-progress-title]');
  const controls=[...document.querySelectorAll('[data-motion]')];
  const shortcuts=sequence.querySelector('.play-shortcuts');
  fitTwinCameras(sequence.querySelector('.split-monitors'));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const saveData=Boolean(navigator.connection?.saveData);
  const chapters=[...sequence.querySelectorAll('[data-chapter]')].map(node=>({
    node, frame:node.querySelector('.chapter-frame'), video:node.querySelector('video'),
    canvas:node.querySelector('[data-scroll-model]'), start:0, height:0, frameHeight:0, model:null
  }));
  let override=null;
  try { override=sessionStorage.getItem('showcase-motion'); } catch { /* Optional preference. */ }
  const moving=()=>override===null ? !reduced.matches && !saveData : override==='on';
  let active=-1, player=null, blockedPlayer=null, pending=0, measured=false;
  let openingTop=0, openingEnd=0, openingRun=0, rail=0, sequenceEnd=0;
  let light=null, triedLight=false, lightFrame=0, lastLight=0, clock=0, lookX=0, lookY=0;
  const lightCanvas=opening.querySelector('.prologue-light');
  const hiddenByDialog=()=>Boolean(document.querySelector('dialog[open]'));

  function drawLight(now) {
    lightFrame=0;
    if (!opening.hasAttribute('data-visible') || document.hidden || !moving() || hiddenByDialog()) return;
    if (now-lastLight>=45) {
      clock+=Math.min(.075,(now-lastLight)/1000);
      light(clock,lookX,lookY,openingRun,0);
      lastLight=now;
    }
    lightFrame=requestAnimationFrame(drawLight);
  }
  function syncLight(visible) {
    opening.toggleAttribute('data-visible',visible);
    if (!visible || !moving() || document.hidden || hiddenByDialog()) {
      cancelAnimationFrame(lightFrame);lightFrame=0;return;
    }
    if (!triedLight) {
      triedLight=true;
      try { light=lightField(lightCanvas); } catch { /* Photo and cutout work independently of WebGL. */ }
    }
    if (light && !lightFrame) lightFrame=requestAnimationFrame(drawLight);
  }
  lightCanvas.addEventListener('webglcontextlost',()=>{cancelAnimationFrame(lightFrame);lightFrame=0;light=null;delete lightCanvas.dataset.ready;});
  opening.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse'||!moving())return;
    lookX=event.clientX/Math.max(1,innerWidth)*2-1;
    lookY=event.clientY/Math.max(1,innerHeight)*2-1;
  },{passive:true});

  function measure() {
    const scroll=window.scrollY;
    openingTop=opening.getBoundingClientRect().top+scroll;
    openingEnd=openingTop+opening.offsetHeight;
    rail=bar.offsetHeight;
    for (const chapter of chapters) {
      chapter.start=chapter.node.getBoundingClientRect().top+scroll;
      chapter.height=chapter.node.offsetHeight;
      chapter.frameHeight=chapter.frame.offsetHeight;
    }
    sequenceEnd=sequence.getBoundingClientRect().bottom+scroll;
    measured=true;
  }
  function changeFilm(next) {
    if (next===player) return;
    if(player) player.pause();
    player=next;
    if(!next || next===blockedPlayer) return;
    if(!next.getAttribute('src')) next.src=next.dataset.film;
    next.play().catch(error=>{
      if(error.name!=='AbortError' && player===next) blockedPlayer=next;
    });
  }
  function update() {
    pending=0;
    if(!measured) measure();
    const y=window.scrollY, vh=window.innerHeight, on=moving();
    const span=Math.min(vh-rail,chapters[0].frameHeight)*.69;
    const focus=y+rail+span*.52;
    const worldY=y+rail;
    openingRun=on?clamp(1-(chapters[0].start-worldY)/span):0;
    if(y<openingEnd+vh) {
      opening.style.setProperty('--travel',openingRun.toFixed(4));
      opening.style.setProperty('--intro-pin',Math.min(openingEnd-openingTop,Math.max(0,y-openingTop)).toFixed(1)+'px');
      opening.style.setProperty('--mast-gap',Math.max(0,openingTop-y).toFixed(1)+'px');
    }
    const railEntry=clamp((y-openingEnd+26)/26);
    bar.style.setProperty('--rail-visible',railEntry.toFixed(3));
    bar.inert=on && !railEntry;
    syncLight(y<openingEnd && y+vh>openingTop);
    let selected=0;
    for(let i=0;i<chapters.length;i++) {
      const chapter=chapters[i];
      if(chapter.start<=focus) selected=i;
      const end=chapters[i+1]?.start ?? sequenceEnd;
      const inFrame=worldY>=chapter.start-span && worldY<end;
      chapter.node.toggleAttribute('data-pinned',on && inFrame);
      if(!inFrame && (chapter.start>y+vh+80 || end<y-80)) continue;
      const entry=on?clamp((chapter.start-worldY)/Math.max(1,span)):0;
      const exit=on?clamp((worldY-end+span)/Math.max(1,span)):0;
      const run=on?clamp((worldY-chapter.start)/Math.max(1,end-span*.74-chapter.start)):.82;
      if(on && inFrame) chapter.node.style.setProperty('--pin',((i===0?y:worldY)-chapter.start).toFixed(1)+'px');
      chapter.node.style.setProperty('--entry',entry.toFixed(4));
      chapter.node.style.setProperty('--run',run.toFixed(4));
      chapter.node.style.setProperty('--away',exit.toFixed(4));
      if(chapter.node.id==='scene-scarab'){
        const dusk=on?clamp((run-.10)/.68):1;
        chapter.node.style.setProperty('--dusk',dusk.toFixed(4));
        chapter.node.toggleAttribute('data-dark',dusk>.05);
        chapter.node.toggleAttribute('data-dark-type',dusk>.66);
      }
      const hold=on?clamp((run-.22)/.46):0;
      chapter.node.style.setProperty('--hold',hold.toFixed(4));
      if(on && chapter.canvas && !chapter.loading) {
        chapter.loading=true;
        import('./model.js').then(m=>m.mountModel(chapter.canvas)).then(draw=>{chapter.model=draw;schedule();}).catch(()=>{});
      }
      if(on && hold>0 && chapter.model) {
        const boss=chapter.canvas.dataset.subject==='boss';
        chapter.model(Math.round((boss?312:291)+run*(boss?88:147)),boss?Math.round(hold*32)/100:0);
      }
    }
    if(selected!==active) {
      active=selected;readNumber.textContent=String(active+1).padStart(2,'0');
      readTitle.textContent=chapters[active].node.dataset.title;
      links.forEach((a,i)=>i===active?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
    }
    const current=chapters[active];
    const inShow=worldY>chapters[0].start-span && focus<sequenceEnd;
    const end=chapters[active+1]?.start || sequenceEnd;
    const local=clamp((y+rail-current.start)/Math.max(1,end-current.start));
    bar.style.setProperty('--sequence-progress',((active+local)/chapters.length).toFixed(4));
    sequence.classList.toggle('staged',on);
    if(on) sequence.style.setProperty('--ending',clamp((worldY-sequenceEnd+span)/Math.max(1,span)).toFixed(4));
    changeFilm(inShow && on && !document.hidden && !hiddenByDialog()?current.video:null);
  }
  function schedule() { if(!pending) pending=requestAnimationFrame(update); }
  function invalidate() { measured=false;schedule(); }
  function setMotion() {
    const on=moving();
    sequence.classList.toggle('staged',on);
    document.documentElement.classList.toggle('motion-on',on);
    document.documentElement.classList.toggle('motion-off',!on);
    for(const button of controls) {
      button.hidden=false;
      button.textContent=moving()?'Pause motion':'Resume motion';
      button.setAttribute('aria-pressed',String(!moving()));
    }
    blockedPlayer=null;measured=false;update();
  }
  controls.forEach(button=>button.addEventListener('click',()=>{
    override=moving()?'off':'on';
    try {sessionStorage.setItem('showcase-motion',override);}catch{}
    setMotion();
  }));
  reduced.addEventListener('change',()=>{override=null;try{sessionStorage.removeItem('showcase-motion');}catch{}setMotion();});
  function checkPlay() {
    const url=new URL(location.href);
    if(url.searchParams.get('view')==='play') {
      url.searchParams.delete('view');url.hash='play';history.replaceState(null,'',url);
      requestAnimationFrame(()=>shortcuts.scrollIntoView({behavior:'instant'}));
    }
    shortcuts.toggleAttribute('data-open',location.hash==='#play');invalidate();
  }
  index.addEventListener('click',event=>{if(event.target.closest('a')) index.open=false;});
  index.addEventListener('keydown',event=>{if(event.key==='Escape'){index.open=false;index.querySelector('summary').focus();}});
  document.addEventListener('pointerdown',event=>{if(index.open&&!index.contains(event.target))index.open=false;});
  for(const dialog of document.querySelectorAll('dialog')) new MutationObserver(schedule).observe(dialog,{attributes:true,attributeFilter:['open']});
  const sizes=new ResizeObserver(invalidate);
  sizes.observe(opening); sizes.observe(sequence); sizes.observe(bar);
  window.addEventListener('resize',invalidate);
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('hashchange',checkPlay);
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('pageshow',invalidate);
  checkPlay();setMotion();
}
