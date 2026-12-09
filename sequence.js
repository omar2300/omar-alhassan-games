import { lightField } from './light-field.js';
import { mountCoop } from './coop.js';
import { mountLab } from './systems.js';

const clamp = value => Math.max(0, Math.min(1, value));

export function mountSequence(opening) {
  const sequence=document.querySelector('.sequence');
  const bar=sequence.querySelector('.chapter-nav');
  const index=bar.querySelector('.chapter-index');
  const links=[...index.querySelectorAll('a')];
  const readNumber=bar.querySelector('[data-progress-number]');
  const readTitle=bar.querySelector('[data-progress-title]');
  const controls=[...document.querySelectorAll('[data-motion]')];
  const shortcuts=sequence.querySelector('.play-shortcuts');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const touchLayout=matchMedia('(max-width: 740px), (hover: none) and (pointer: coarse)');
  const scrollTimelines=CSS.supports('animation-timeline: view()') && CSS.supports('animation-range: entry 0% contain 50%');
  const meter=bar.querySelector('.sequence-meter i');
  const saveData=Boolean(navigator.connection?.saveData);
  const chapters=[...sequence.querySelectorAll('[data-chapter]')].map(node=>({
    node, frame:node.querySelector('.chapter-frame'), video:node.querySelector('video'),
    canvas:node.querySelector('[data-scroll-model]'), labRoot:node.querySelector('.field-lab'), lab:null, start:0, height:0, frameHeight:0, model:null
  }));
  let override=null;
  try { override=sessionStorage.getItem('showcase-motion'); } catch { /* Optional preference. */ }
  const moving=()=>override===null ? !reduced.matches && !saveData : override==='on';
  let active=-1, player=null, blockedPlayer=null, pending=0, measured=false;
  let scrolling=false, restTimer=0, lastWidth=innerWidth;
  let openingTop=0, openingEnd=0, openingRun=0, rail=0, sequenceEnd=0;
  let light=null, triedLight=false, lightFrame=0, lastLight=0, clock=0, lookX=0, lookY=0;
  const lightCanvas=opening.querySelector('.prologue-light');
  const hiddenByDialog=()=>Boolean(document.querySelector('dialog[open]'));
  const coopNode=sequence.querySelector('.chapter-twins');
  const coop=mountCoop(coopNode,schedule);
  const finale=chapters.at(-1);
  // Finish the race while the entire last frame is still pinned, then hold the result.
  function finaleProgress(top) {
    return clamp((top-finale.start)/Math.max(1,(finale.height-finale.frameHeight)*.82));
  }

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
    if (touchLayout.matches || !visible || !moving() || document.hidden || hiddenByDialog()) {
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
  function selectChapter(selected) {
    if(selected===active)return;
    chapters[active]?.node.removeAttribute('data-current');
    active=selected;
    chapters[active].node.setAttribute('data-current','');
    readNumber.textContent=String(active+1).padStart(2,'0');
    readTitle.textContent=chapters[active].node.dataset.title;
    links.forEach((a,i)=>i===active?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  }
  function pose(chapter,run,hold) {
    if(!chapter.loading) {
      chapter.loading=true;
      import('./model.js').then(m=>m.mountModel(chapter.canvas)).then(draw=>{chapter.model=draw;schedule();}).catch(()=>{});
    }
    if(hold>0 && chapter.model) {
      const boss=chapter.canvas.dataset.subject==='boss';
      chapter.model(Math.round((boss?312:291)+run*(boss?88:147)),boss?Math.round(hold*32)/100:0);
    }
  }
  // Sticky frames and CSS view timelines follow the native touch scroller. JS only
  // selects media, updates interactive demos and supplies progress on older browsers.
  function updateTouch(y,on) {
    const height=chapters[0].frameHeight, top=y+rail, focus=top+height*.52;
    const available=!document.hidden && !hiddenByDialog();
    const now=performance.now();
    syncLight(y<openingEnd && y+height>openingTop);
    bar.inert=false;
    let selected=0, film=null;
    for (const [i,chapter] of chapters.entries()) {
      const {node,start}=chapter, end=chapters[i+1]?.start ?? sequenceEnd;
      if(start<=focus)selected=i;
      const visible=top+height>start && top<end;
      const focused=available && start<=focus && focus<end;
      node.toggleAttribute('data-pinned',on && visible);
      if(!visible && !chapter.demoActive)continue;
      const progress=chapter===finale?finaleProgress(top):clamp((top-start+height*.12)/Math.max(1,height*.82));
      const run=on?progress:.82;
      const hold=clamp((run-.22)/.46);
      if(!scrollTimelines && visible && chapter.fallbackStep!==Math.round(run*60)) {
        chapter.fallbackStep=Math.round(run*60);
        node.style.setProperty('--run',run.toFixed(3));
        node.style.setProperty('--hold',hold.toFixed(3));
        if(node.id==='scene-scarab')node.style.setProperty('--dusk',on?clamp((run-.10)/.68).toFixed(3):'1');
      }
      if(node.id==='scene-scarab') {
        node.toggleAttribute('data-dark',!on || run>.14);
        node.toggleAttribute('data-dark-type',!on || run>.55);
      }
      if(focused && on && chapter.canvas && !scrolling)pose(chapter,run,hold);
      if(node===coopNode || chapter.labRoot) {
        // Don't initialize a renderer or open a video just to pass through its chapter.
        // A demo already on screen can keep following a slow drag.
        if(focused && (!scrolling || (chapter.demoActive && now-chapter.lastDemo>=65))) {
          if(chapter.labRoot) {
            chapter.lab??=mountLab(chapter.labRoot);
            chapter.lab.update(run,on,true);
          } else {
            coop.update(true,on,run);
          }
          chapter.demoActive=true;
          chapter.lastDemo=now;
        } else if(!focused && chapter.demoActive) {
          if(chapter.lab)chapter.lab.update(run,on,false);
          else coop.update(false,on,run);
          chapter.demoActive=false;
        }
      }
      if(focused && (node===coopNode?coop.wantsFilm():on))film=chapter.video;
    }
    selectChapter(selected);
    if(!scrollTimelines || !on) {
      const progress=clamp((top-chapters[0].start)/Math.max(1,sequenceEnd-height-chapters[0].start));
      meter.style.transform='scaleX('+progress.toFixed(3)+')';
    }
    changeFilm(scrolling && film!==player ? null : film);
  }
  function update() {
    pending=0;
    if(!measured) measure();
    const y=window.scrollY, vh=window.innerHeight, on=moving();
    if(touchLayout.matches) { updateTouch(y,on);return; }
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
      if(chapter.node===coopNode || chapter.labRoot) {
        const focused=focus>=chapter.start && focus<end && !document.hidden && !hiddenByDialog();
        const progress=chapter===finale?finaleProgress(worldY):clamp((worldY-chapter.start)/Math.max(1,end-span*.74-chapter.start));
        if(chapter.node===coopNode)coop.update(focused,on,progress);
        else {
          if(inFrame && !chapter.lab)chapter.lab=mountLab(chapter.labRoot);
          chapter.lab?.update(progress,on,focused);
        }
      }
      if(!inFrame && (chapter.start>y+vh+80 || end<y-80)) continue;
      const entry=on?clamp((chapter.start-worldY)/Math.max(1,span)):0;
      const exit=on && chapter!==finale?clamp((worldY-end+span)/Math.max(1,span)):0;
      const run=on?clamp((worldY-chapter.start)/Math.max(1,end-span*.74-chapter.start)):.82;
      if(on && inFrame && chapter!==finale) chapter.node.style.setProperty('--pin',((i===0?y:worldY)-chapter.start).toFixed(1)+'px');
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
      if(on && chapter.canvas)pose(chapter,run,hold);
    }
    selectChapter(selected);
    const current=chapters[active];
    const inShow=worldY>chapters[0].start-span && focus<sequenceEnd;
    const end=chapters[active+1]?.start || sequenceEnd;
    const local=clamp((y+rail-current.start)/Math.max(1,end-current.start));
    bar.style.setProperty('--sequence-progress',((active+local)/chapters.length).toFixed(4));
    sequence.classList.toggle('staged',on);
    if(on) sequence.style.setProperty('--ending',clamp((worldY-sequenceEnd+span)/Math.max(1,span)).toFixed(4));
    const showFilm=current.node===coopNode ? coop.wantsFilm() : on;
    changeFilm(inShow && showFilm && !document.hidden && !hiddenByDialog()?current.video:null);
  }
  function schedule() { if(!pending) pending=requestAnimationFrame(update); }
  function invalidate() { measured=false;schedule(); }
  function setMotion() {
    const on=moving();
    if(!scrollTimelines)for(const chapter of chapters)chapter.fallbackStep=null;
    document.documentElement.classList.toggle('touch-showcase',touchLayout.matches);
    meter.style.removeProperty('transform');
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
  function settled() {
    clearTimeout(restTimer);
    scrolling=false;
    schedule();
  }
  function onScroll() {
    if(touchLayout.matches) {
      scrolling=true;
      if(!('onscrollend' in document)) {
        clearTimeout(restTimer);
        restTimer=setTimeout(settled,150);
      }
    }
    schedule();
  }
  touchLayout.addEventListener('change',()=>{
    settled();
    for(const prop of ['--travel','--intro-pin','--mast-gap'])opening.style.removeProperty(prop);
    bar.style.removeProperty('--rail-visible');
    bar.style.removeProperty('--sequence-progress');
    sequence.style.removeProperty('--ending');
    coop.update(false,moving(),0);
    for(const chapter of chapters) {
      for(const prop of ['--entry','--away','--run','--hold','--pin','--dusk'])chapter.node.style.removeProperty(prop);
      chapter.lab?.update(0,moving(),false);
      chapter.demoActive=false;
    }
    setMotion();
  });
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
  window.addEventListener('resize',()=>{
    if(!touchLayout.matches || lastWidth!==innerWidth)invalidate();
    lastWidth=innerWidth;
  });
  document.addEventListener('scrollend',()=>{if(scrolling)settled();});
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('hashchange',checkPlay);
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('pageshow',invalidate);
  checkPlay();setMotion();
}
