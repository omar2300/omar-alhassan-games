const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

function mountVoice(root,standalone) {
  const map=root.querySelector('[data-voice-map]'),slider=root.querySelector('[data-ears]');
  const sound=root.querySelector('[data-audio-check]'),status=root.querySelector('[role=status]');
  const level=root.querySelector('[data-signal]');
  const stack=root.querySelector('[data-stack]'),sourceLabel=root.querySelector('[data-position-source]');
  const views=root.querySelector('.voice-views'),scanInput=root.querySelector('[data-scan-at]');
  const viewButtons=[...views.querySelectorAll('button')];
  const voiceTools=root.querySelector('.voice-tools'),scanTools=root.querySelector('.scan-tools');
  let view=null,picked=false,motionEnabled=!reduced.matches,scanFrame=0;
  let audio,panner,buffer,timer,stopAt,gain,active=false,manualAt=null,lastRun=0,press=null;
  const span=1000/2.6, yOffset=.03*span;
  let lastKnown=[0,0],separateAt=-65;
  function position(value) {
    const x=clamp(Math.round(value),-165,165);
    const source=[5*Math.sin(x/46),2*(Math.cos(x/53)-1)];
    const covered=Math.hypot(x-source[0],yOffset-source[1])<21;
    // The sample drops its observation under the foreground portrait.
    // Retain the last good coordinates for the speaker, as the voice client does.
    if(!covered){lastKnown=source;if(Math.abs(x)>35)separateAt=x;}
    const dx=x-lastKnown[0],dy=yOffset-lastKnown[1],distance=Math.hypot(dx,dy);
    const volume=clamp((120-distance)/100),percent=Math.round(volume*100);
    slider.value=String(x);slider.setAttribute('aria-valuetext',(covered?'Overlapping icons, last known position':(x<0?'West':'East')+' of Samira')+', '+percent+' percent audible');
    root.toggleAttribute('data-held',covered);stack.setAttribute('aria-pressed',String(covered));
    stack.textContent=covered?'Separate':'Stack icons';sourceLabel.textContent=covered?'Samira · last known':'Samira’s voice';
    root.style.setProperty('--source-x',(50+lastKnown[0]/span*100)+'%');
    root.style.setProperty('--source-y',(45+lastKnown[1]/span*100)+'%');
    root.style.setProperty('--ears-x',(50+x/span*100)+'%');
    root.style.setProperty('--wire-length',(distance/span*100)+'%');
    root.style.setProperty('--wire-angle',(Math.atan2(dy,dx)*180/Math.PI)+'deg');
    root.style.setProperty('--gain',volume.toFixed(3));level.textContent=percent+'%';
    root.toggleAttribute('data-out-of-range',percent===0);
    if(panner){
      // Same relative positions as moving the listener in the original client.
      panner.positionX.value=-dx;panner.positionY.value=-dy;panner.positionZ.value=0;
    }
  }
  const manual=value=>{manualAt=lastRun;position(value);};
  function setScan(value) {
    const scan=clamp(value);
    root.style.setProperty('--scan',scan.toFixed(3));scanInput.value=String(Math.round(scan*100));
  }
  function changeView(next,animate=false) {
    if(next===view)return;
    view=next;
    const scanning=view==='scan';
    root.toggleAttribute('data-scanning',scanning);
    voiceTools.hidden=scanning;scanTools.hidden=!scanning;
    root.querySelector('.voice-signal').hidden=scanning;root.querySelector('.scan-signal').hidden=!scanning;
    for(const button of viewButtons)button.setAttribute('aria-pressed',String(button.dataset.view===view));
    cancelAnimationFrame(scanFrame);scanFrame=0;
    if(!scanning)return;
    if(active)stopSound();
    setScan(motionEnabled?0:1);
    if(!animate||!motionEnabled)return;
    const start=performance.now();
    function sweep(now){
      const progress=clamp((now-start)/3200);
      setScan(progress);
      if(progress<1&&!document.hidden)scanFrame=requestAnimationFrame(sweep);
    }
    scanFrame=requestAnimationFrame(sweep);
  }
  for(const button of viewButtons)button.addEventListener('click',()=>{picked=true;changeView(button.dataset.view,true);});
  scanInput.addEventListener('input',()=>{picked=true;cancelAnimationFrame(scanFrame);setScan(Number(scanInput.value)/100);});
  slider.addEventListener('input',()=>manual(Number(slider.value)));
  stack.addEventListener('click',()=>{
    const separate=stack.getAttribute('aria-pressed')==='true';
    manual(separate?separateAt:0);
    status.textContent=separate?'Separate detections resumed.':'Portraits overlap. Samira stays audible at her last known position.';
  });
  function fromPointer(event) {
    const b=map.getBoundingClientRect();manual(((event.clientX-b.left)/b.width-.5)*span);
  }
  map.addEventListener('pointerdown',event=>{
    if(event.button!==0||view==='scan')return;
    press={id:event.pointerId,x:event.clientX,y:event.clientY};
    if(event.pointerType!=='touch'){map.setPointerCapture(event.pointerId);fromPointer(event);}
  });
  map.addEventListener('pointermove',event=>{
    if(press?.id===event.pointerId && event.pointerType!=='touch')fromPointer(event);
  });
  map.addEventListener('pointerup',event=>{
    if(press?.id===event.pointerId && event.pointerType==='touch' && Math.hypot(event.clientX-press.x,event.clientY-press.y)<10)fromPointer(event);
    press=null;
  });
  map.addEventListener('pointercancel',()=>{press=null;});
  function stopSound() {
    clearInterval(timer);clearTimeout(stopAt);active=false;
    if(audio && gain)gain.gain.setTargetAtTime(0,audio.currentTime,.015);
    sound.setAttribute('aria-pressed','false');sound.textContent='Test sound';
  }
  function pulse() {
    const source=audio.createBufferSource();source.buffer=buffer;source.connect(panner);
    source.onended=()=>source.disconnect();source.start();
  }
  sound.addEventListener('click',async()=>{
    if(active){stopSound();return;}
    try {
      if(!audio){
        const Audio=window.AudioContext||window.webkitAudioContext;
        audio=new Audio();panner=audio.createPanner();panner.panningModel='HRTF';
        panner.distanceModel='linear';panner.refDistance=20;panner.maxDistance=120;panner.rolloffFactor=1;
        gain=audio.createGain();panner.connect(gain);gain.connect(audio.destination);
        const samples=Math.ceil(audio.sampleRate*.29);buffer=audio.createBuffer(1,samples,audio.sampleRate);
        const channel=buffer.getChannelData(0);
        // A short two-click radio check, generated locally and never recorded.
        let seed=3391,low=0;
        for(let i=0;i<samples;i++){
          seed=(Math.imul(seed,1664525)+1013904223)>>>0;
          low=.76*low+.24*(seed/2147483648-1);
          const t=i/audio.sampleRate,attack=t<.115?t:t-.115;
          channel[i]=low*Math.min(1,attack/.003)*Math.exp(-attack*34)*.78;
        }
      }
      active=true;await audio.resume();
      if(!active||document.hidden){stopSound();return;}
      manualAt=lastRun;position(Number(slider.value));
      gain.gain.cancelScheduledValues(audio.currentTime);gain.gain.setTargetAtTime(.8,audio.currentTime,.01);
      sound.setAttribute('aria-pressed','true');sound.textContent='Stop sound';
      status.textContent='Sound check playing from Samira. Move Anivia to change the distance.';
      pulse();timer=setInterval(pulse,920);stopAt=setTimeout(stopSound,9200);
    }catch{stopSound();status.textContent='Audio is unavailable in this browser. The meter shows the same falloff.';}
  });
  views.hidden=false;changeView(standalone?'voice':'scan');position(-65);
  return {
    update(progress,motion,visible){
      motionEnabled=motion;
      if(!visible){if(active)stopSound();cancelAnimationFrame(scanFrame);manualAt=null;return;}
      lastRun=progress;
      if(!motion)cancelAnimationFrame(scanFrame);
      if(!standalone&&!picked){
        changeView(motion&&progress<.29?'scan':'voice');
        if(view==='scan')setScan(progress/.28);
      }
      if(view==='scan')return;
      if(!motion||progress<0)return;
      if(manualAt!==null && (active||Math.abs(progress-manualAt)<.13))return;
      manualAt=null;position(-65+Math.sin(clamp(progress/.75)*Math.PI*.56)*215);
    }
  };
}

function mountLevel(root,standalone) {
  const slider=root.querySelector('[data-level-time]'),button=root.querySelector('[data-level-play]');
  const caption=root.querySelector('[data-phase-name]'),canvas=root.querySelector('canvas'),chapter=root.closest('.chapter');
  const tools=root.querySelector('figcaption');
  const key=root.querySelector('.ghost-key'),result=root.querySelector('[data-ghost-result]');
  let seconds,replayAt;
  let draw,phaseName,ready,visible=false,motion=true,played=false,playing=false,frame=0,dwell=0;
  let progress=0,lastRun=0,manualAt=null,start=0,lastFrame=0;
  function paint(value) {
    progress=clamp(value);
    if(!draw)return;
    const name=phaseName(progress);
    caption.textContent=name;slider.value=String(Math.round(progress*1000));slider.setAttribute('aria-valuetext',name);
    const ink=clamp((progress*seconds-3.85)/.58);
    (chapter||root).style.setProperty('--night',Math.round(ink*100)+'%');
    (chapter||root).toggleAttribute('data-dark-field',ink>.5);
    root.toggleAttribute('data-night',ink>.5);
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
      phaseName=module.phaseName;seconds=module.duration;replayAt=module.replayStart;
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
        else paint(standalone?0:clamp(run/.77));
        label();
      }
      if(run>.05&&!standalone){clearTimeout(dwell);dwell=0;}
      automatic();
    }
  };
}

export function mountLab(root,standalone=false) {
  return root.hasAttribute('data-voice-lab')?mountVoice(root,standalone):mountLevel(root,standalone);
}
for(const root of document.querySelectorAll('.detail .field-lab')){
  const lab=mountLab(root,true);
  let visible=false;
  const refresh=()=>lab.update(-1,!reduced.matches,visible&&!document.hidden);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh();},{threshold:.1}).observe(root);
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
