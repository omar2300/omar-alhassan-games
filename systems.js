import {createVoiceSpace,radioCheck,fullDistance,silentDistance} from './voice-space.js';

const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

function mountVoice(root) {
  const map=root.querySelector('[data-voice-map]'),slider=root.querySelector('[data-speaker-x]');
  const sound=root.querySelector('[data-audio-check]'),status=root.querySelector('[role=status]');
  const level=root.querySelector('[data-signal]'),stack=root.querySelector('[data-stack]');
  const sourceLabel=root.querySelector('[data-position-source]'),intro=root.querySelector('.detector-intro');
  const plateImage=intro.querySelector('img');
  const duration=2450,mapSpan=1000/2.6,overlap=16;
  let audio,space,buffer,gain,timer,stopAt,active=false,press=null;
  let scanFrame=0,scanElapsed=0,scanStart=0,finished=false,scanVisible=false,scanReady=false;
  let point=[-65,-13],lastKnown=[...point],separateAt=[...point],held=false;
  let lastRun=0,manualAt=null;

  function place(right,depth){
    const x=clamp(Math.round(right),-165,165),z=clamp(Math.round(depth),-165,165);
    const covered=Math.hypot(x,z)<overlap;
    if(!covered){
      lastKnown=[x,z];
      if(Math.hypot(x,z)>35)separateAt=[x,z];
    }else if(!held){
      // A drag or the stack shortcut can cross the whole portrait between
      // pointer events. Sample the last visible point on that approach.
      const dx=point[0]-x,dz=point[1]-z,a=dx*dx+dz*dz,b=x*dx+z*dz;
      const t=a?(-b+Math.sqrt(Math.max(0,b*b-a*(x*x+z*z-overlap*overlap))))/a:0;
      lastKnown=[x+t*dx,z+t*dz];
    }
    point=[x,z];held=covered;
    const [sx,sz]=lastKnown,distance=Math.hypot(sx,sz);
    const volume=clamp((silentDistance-distance)/(silentDistance-fullDistance)),percent=Math.round(volume*100);
    const side=Math.abs(sx)<4?(sz>3?'Behind':sz< -3?'Ahead':'Center'):(sx<0?'Left':'Right');
    slider.value=String(x);
    slider.setAttribute('aria-valuetext',(covered?'Last known position, ':'')+side+' of Anivia, '+percent+' percent audible');
    root.toggleAttribute('data-held',covered);stack.setAttribute('aria-pressed',String(covered));
    stack.textContent=covered?'Separate':'Stack icons';
    sourceLabel.textContent=covered?'Samira · Last known':'Samira · '+side;
    root.style.setProperty('--source-x',(50+x/mapSpan*100)+'%');
    root.style.setProperty('--source-y',(50+z/mapSpan*100)+'%');
    root.toggleAttribute('data-far-left',x< -125);root.toggleAttribute('data-far-right',x>125);
    root.toggleAttribute('data-far-north',z< -120);
    root.style.setProperty('--wire-length',(distance/mapSpan*100)+'%');
    root.style.setProperty('--wire-angle',(Math.atan2(sz,sx)*180/Math.PI)+'deg');
    root.style.setProperty('--gain',volume.toFixed(3));level.textContent=percent+'%';
    root.toggleAttribute('data-out-of-range',percent===0);
    space?.move(sx,sz);
  }

  function finishIntro(){
    if(finished)return;
    cancelAnimationFrame(scanFrame);scanFrame=0;finished=true;intro.hidden=true;
    root.removeAttribute('data-scanning');root.style.removeProperty('--map-in');
  }
  function advanceScan(now){
    const progress=clamp((scanElapsed+now-scanStart)/duration);
    root.style.setProperty('--scan',progress.toFixed(4));
    root.style.setProperty('--map-in',clamp((progress-.74)/.26).toFixed(4));
    if(progress>=1){finishIntro();return;}
    scanFrame=requestAnimationFrame(advanceScan);
  }
  function pauseScan(){
    if(!scanFrame)return;
    scanElapsed+=performance.now()-scanStart;
    cancelAnimationFrame(scanFrame);scanFrame=0;
  }
  function startScan(){
    if(finished||!scanReady||!scanVisible||scanFrame)return;
    scanStart=performance.now();advanceScan(scanStart);
  }
  function manual(x,z){finishIntro();manualAt=lastRun;place(x,z);}
  root.addEventListener('focusin',finishIntro);
  slider.addEventListener('input',()=>manual(Number(slider.value),point[1]));
  stack.addEventListener('click',()=>{
    const separate=held;
    manual(...(separate?separateAt:[0,0]));
    status.textContent=separate?'Separate detections resumed.':'Portraits overlap. Samira stays audible at her last known position.';
  });
  const arrows={ArrowLeft:[-6,0],ArrowRight:[6,0],ArrowUp:[0,-6],ArrowDown:[0,6]};
  map.addEventListener('keydown',event=>{
    const step=arrows[event.key];if(!step)return;
    event.preventDefault();manual(point[0]+step[0],point[1]+step[1]);
    status.textContent=slider.getAttribute('aria-valuetext');
  });
  function fromPointer(event){
    const b=map.getBoundingClientRect();
    manual(((event.clientX-b.left)/b.width-.5)*mapSpan,((event.clientY-b.top)/b.height-.5)*mapSpan);
  }
  map.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    const dragging=event.pointerType!=='touch'||!!event.target.closest('.talker');
    press={id:event.pointerId,x:event.clientX,y:event.clientY,dragging};
    if(dragging){map.setPointerCapture(event.pointerId);fromPointer(event);}
  });
  map.addEventListener('pointermove',event=>{if(press?.id===event.pointerId&&press.dragging)fromPointer(event);});
  map.addEventListener('pointerup',event=>{
    if(press?.id===event.pointerId&&!press.dragging&&Math.hypot(event.clientX-press.x,event.clientY-press.y)<10)fromPointer(event);
    press=null;
  });
  map.addEventListener('pointercancel',()=>{press=null;});
  function stopSound(){
    clearInterval(timer);clearTimeout(stopAt);active=false;
    if(gain)gain.gain.setTargetAtTime(0,audio.currentTime,.015);
    sound.setAttribute('aria-pressed','false');sound.textContent='Test sound';
  }
  function pulse(){
    const sample=audio.createBufferSource();sample.buffer=buffer;sample.connect(space.input);
    sample.onended=()=>sample.disconnect();sample.start();
  }
  sound.addEventListener('click',async()=>{
    if(active){stopSound();return;}
    try{
      if(!audio){
        const Audio=window.AudioContext||window.webkitAudioContext;
        audio=new Audio();space=createVoiceSpace(audio);buffer=radioCheck(audio);
        gain=audio.createGain();space.input.connect(gain);gain.connect(audio.destination);
      }
      active=true;await audio.resume();
      if(!active||document.hidden){stopSound();return;}
      manual(...point);
      gain.gain.cancelScheduledValues(audio.currentTime);gain.gain.setTargetAtTime(.8,audio.currentTime,.01);
      sound.setAttribute('aria-pressed','true');sound.textContent='Stop sound';
      status.textContent='Listening from Anivia. Move Samira around the map to hear her position.';
      pulse();timer=setInterval(pulse,880);stopAt=setTimeout(stopSound,9600);
    }catch{stopSound();status.textContent='Audio is unavailable in this browser. The meter shows the same falloff.';}
  });
  root.querySelector('figcaption').hidden=false;
  root.dataset.scanning='';intro.hidden=false;place(...point);
  plateImage.loading='eager';
  if(plateImage.complete){scanReady=plateImage.naturalWidth>0;if(!scanReady)finishIntro();}
  else{
    plateImage.addEventListener('load',()=>{scanReady=true;startScan();},{once:true});
    plateImage.addEventListener('error',finishIntro,{once:true});
  }
  return {
    update(progress,motion,visible,introInView=true){
      scanVisible=visible&&introInView;
      if(!visible){if(active)stopSound();pauseScan();manualAt=null;return;}
      lastRun=progress;
      if(!motion)finishIntro();
      if(!finished){
        if(scanVisible)startScan();else pauseScan();
        return;
      }
      if(!motion||progress<0||active)return;
      if(manualAt!==null&&Math.abs(progress-manualAt)<.13)return;
      manualAt=null;
      place(-65+Math.sin(clamp(progress/.76)*Math.PI*.56)*215,-13);
    }
  };
}

function mountLevel(root,standalone) {
  const slider=root.querySelector('[data-level-time]'),button=root.querySelector('[data-level-play]');
  const caption=root.querySelector('[data-phase-name]'),canvas=root.querySelector('canvas'),chapter=root.closest('.chapter');
  const backdrop=chapter||root.closest('.level-detail')||root;
  const tools=root.querySelector('figcaption');
  const key=root.querySelector('.ghost-key'),result=root.querySelector('[data-ghost-result]');
  let seconds,replayAt,nightLevel;
  let draw,phaseName,ready,visible=false,motion=true,played=false,playing=false,frame=0,dwell=0;
  let progress=0,lastRun=0,manualAt=null,start=0,lastFrame=0,lastShade=-1;
  function paint(value) {
    progress=clamp(value);
    if(!draw)return;
    const name=phaseName(progress);
    if(caption.textContent!==name)caption.textContent=name;
    slider.value=String(Math.round(progress*1000));slider.setAttribute('aria-valuetext',name);
    const shade=Math.round(nightLevel(progress)*100);
    if(shade!==lastShade){
      backdrop.style.setProperty('--night',shade+'%');
      backdrop.toggleAttribute('data-dark-field',shade>58);
      root.toggleAttribute('data-night',shade>58);
      lastShade=shade;
    }
    const counts=draw(progress);
    key.hidden=!counts;
    if(counts){
      const state=counts.stopped+' stopped · '+counts.finished+' at goal';
      if(result.textContent!==state)result.textContent=state;
      slider.setAttribute('aria-valuetext',name+', '+state);
    }
  }
  function label() {
    button.setAttribute('aria-pressed',String(playing));
    button.textContent=playing?'Pause reveal':progress>.995?'Replay reveal':progress>.01?'Resume reveal':'Play reveal';
  }
  function stop() {
    clearTimeout(dwell);cancelAnimationFrame(frame);frame=0;dwell=0;playing=false;label();
  }
  function animate(now) {
    const t=clamp((now-start)/(seconds*1000));
    if(now-lastFrame>=32||t===1){paint(t);lastFrame=now;}
    if(t<1 && visible && !document.hidden)frame=requestAnimationFrame(animate);
    else stop();
  }
  function play() {
    stop();played=true;manualAt=lastRun;
    if(progress>=.995)paint(0);
    start=performance.now()-progress*seconds*1000;playing=true;lastFrame=0;label();frame=requestAnimationFrame(animate);
  }
  function automatic() {
    if(!visible||!motion||played||playing||!draw||dwell||manualAt!==null)return;
    if(standalone||lastRun<.05)dwell=setTimeout(()=>{dwell=0;if(visible && motion)play();},1100);
  }
  function load() {
    ready??=import('./level-reveal.js').then(async module=>{
      phaseName=module.phaseName;seconds=module.duration;replayAt=module.replayStart;nightLevel=module.nightLevel;
      draw=await module.levelRenderer(canvas,root.dataset.source);
      root.dataset.ready='';tools.hidden=false;paint(progress);label();automatic();
    }).catch(()=>{caption.textContent='Unity level cutaway';});
  }
  slider.addEventListener('input',()=>{stop();played=true;manualAt=lastRun;paint(Number(slider.value)/1000);label();});
  button.addEventListener('click',()=>{manualAt=lastRun;if(playing)stop();else play();});
  root.querySelector('[data-ghost-replay]').addEventListener('click',()=>{paint(replayAt);play();});
  return {
    update(run,on,shown) {
      if(!shown){
        if(visible){stop();played=false;manualAt=null;}
        visible=false;return;
      }
      const entered=!visible;visible=true;
      if(motion && !on){stop();manualAt=null;}
      motion=on;lastRun=run;load();
      if(manualAt!==null && (standalone||Math.abs(run-manualAt)<.085)){return;}
      if(manualAt!==null){stop();manualAt=null;}
      if(!standalone || entered){
        if(!on)paint(1);
        else paint(standalone?0:run);
        label();
      }
      if(run>.05&&!standalone){clearTimeout(dwell);dwell=0;}
      automatic();
    }
  };
}

export function mountLab(root,standalone=false) {
  return root.hasAttribute('data-voice-lab')?mountVoice(root):mountLevel(root,standalone);
}
for(const root of document.querySelectorAll('.detail .field-lab')){
  const lab=mountLab(root,true);
  let visible=false,introInView=false;
  const refresh=()=>lab.update(-1,!reduced.matches,visible&&!document.hidden,introInView);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;introInView=entry.intersectionRatio>=.48;refresh();
  },{threshold:[0,.48]}).observe(root);
  reduced.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pagehide',()=>lab.update(-1,false,false));
}
for(const study of document.querySelectorAll('[data-detector]')){
  study.querySelector('.detector-controls').hidden=false;
  const buttons=[...study.querySelectorAll('[data-choose]')],panels=[...study.querySelectorAll('[data-sample]')];
  for(const button of buttons)button.addEventListener('click',()=>{
    for(const p of panels)p.hidden=p.dataset.sample!==button.dataset.choose;
    for(const b of buttons)b.setAttribute('aria-pressed',String(b===button));
  });
  study.querySelector('[data-show-boxes]').addEventListener('change',event=>study.toggleAttribute('data-hide-boxes',!event.target.checked));
}
