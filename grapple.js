// The project gates act as the two grapple anchors in this playable version of the portfolio.
export function mountGrapple(dialog) {
  const board=dialog.querySelector('.flight-board'), dragon=board.querySelector('.flight-dragon');
  const canvas=board.querySelector('canvas'), ctx=canvas.getContext('2d');
  const gates=[...board.querySelectorAll('.flight-gate')];
  const selectors=[...dialog.querySelectorAll('[data-hook]')];
  const releaseButton=dialog.querySelector('[data-release]'), destination=dialog.querySelector('[data-flight-destination]');
  const targetName=destination.querySelector('[data-flight-target]');
  const meter=board.querySelector('meter'),loadLabel=board.querySelector('[data-tension-value]');
  const status=dialog.querySelector('[data-flight-status]'), tally=dialog.querySelector('[data-flight-count]');
  const desktop=[[.13,.22],[.36,.18],[.62,.17],[.85,.26],[.81,.69],[.57,.76],[.66,.47],[.24,.74],[.42,.45]];
  const mobile=[[.16,.16],[.48,.13],[.82,.21],[.78,.47],[.85,.76],[.51,.80],[.50,.39],[.19,.74],[.21,.46]];
  const colors=['#dda0ff','#ffd072'], labels=['Left','Right'];
  const hooks=[null,null], pressed=new Set(), visited=new Set(), trail=[];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const still=()=>reduced.matches || document.documentElement.classList.contains('motion-off') || !ctx;
  let w=0,h=0,x=0,y=0,vx=0,vy=0,active=0,targets=[],frame=0,last=0;
  let heading=[0,-1],burst=0,nearest=-1,charge=0;
  const pulseDuration=.36;
  let pull=null,aim=null,pulse=null,spaceHeld=false;
  const clamp=(value,low,high)=>Math.max(low,Math.min(high,value));

  function resize() {
    const width=board.clientWidth,height=board.clientHeight;
    if(!width || !height || (width===w && height===h)) return;
    cancelPull();clearPulse();aim=null;
    x=w?x*width/w:width*.48;y=h?y*height/h:height*.55;
    if(w) for(const hook of hooks) if(hook) hook.length*=width/w;
    w=width;h=height;
    const dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx?.setTransform(dpr,0,0,dpr,0,0);
    const layout=w<560?mobile:desktop;
    targets=layout.map(([a,b],i)=>{
      gates[i].style.left=(a*100)+'%';gates[i].style.top=(b*100)+'%';
      return [a*w,b*h];
    });
    trail.length=0;paint();
  }
  function select(slot) {
    active=slot;
    selectors.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));
  }
  function sync() {
    const attached=hooks.filter(Boolean).length;
    if(!attached)charge=0;
    dialog.dataset.rig=String(attached);releaseButton.disabled=attached===0;
    gates.forEach((g,i)=>{
      const slot=hooks.findIndex(hook=>hook?.index===i);
      g.setAttribute('aria-pressed',String(slot>=0));
      if(slot>=0) g.dataset.slot=slot===0?'l':'r'; else delete g.dataset.slot;
    });
  }
  function offer(index) {
    if(nearest>=0)delete gates[nearest].dataset.nearest;
    nearest=index;gates[index].dataset.nearest='';
    destination.href=gates[index].dataset.route;
    targetName.textContent=gates[index].dataset.name;
    destination.setAttribute('aria-label','Open '+gates[index].dataset.name);
    destination.removeAttribute('aria-disabled');destination.tabIndex=0;
  }
  function updateReadout(){
    if(!targets.length)return;
    let closest=0,best=Infinity;
    targets.forEach(([tx,ty],i)=>{
      const distance=(tx-x)**2+(ty-y)**2;
      if(distance<best){best=distance;closest=i;}
    });
    if(closest!==nearest)offer(closest);
    if(best<18*18)markReached(closest);
    const draw=pull?.moved?Math.min(1,Math.hypot(pull.x-x,pull.y-y)/pull.limit):0;
    const percent=Math.round(100*(charge+(1-charge)*draw));
    if(meter.value!==percent){meter.value=percent;loadLabel.textContent=percent+'%';}
  }
  function markReached(index) {
    if(visited.has(index))return;
    visited.add(index);gates[index].dataset.reached='true';
    tally.textContent=visited.size+' of '+gates.length+' reached';
  }
  function anchor(index,slot) {
    resize();if(!targets[index])return;
    cancelPull();
    const occupied=hooks.findIndex(hook=>hook?.index===index);
    if(occupied>=0) {
      hooks[occupied]=null;select(occupied);
      status.textContent=labels[occupied]+' hook released.';sync();paint();run();return;
    }
    const [tx,ty]=targets[index], dx=tx-x,dy=ty-y, span=Math.hypot(dx,dy)||1;
    const old=hooks[1-slot];
    hooks[slot]={index,length:Math.max(14,span*(slot===0?.52:.27))};
    heading=[dx/span,dy/span];
    if(!old) {
      vx-=dy/span*38;vy+=dx/span*38;select(1-slot);
      status.textContent=labels[slot]+' attached. Pull back or choose a second anchor.';
    }else{
      status.textContent='Both hooks attached. Fire to wind them tighter.';
    }
    if(still() && !old){x=tx;y=ty;markReached(index);}
    sync();paint();run();
  }
  function launch() {
    if (releaseButton.disabled) return;
    const [left,right]=hooks;
    const held=detachPointer();
    let fired=false;
    const drawn=held?.moved && Math.hypot(held.x-x,held.y-y)>=4;
    if(drawn) {
      const dx=held.x-x,dy=held.y-y,distance=Math.hypot(dx,dy);
      heading=[dx/distance,dy/distance];
      const speed=(.45+2.35*distance/held.limit)*(1+.80*charge)*Math.min(w,h);
      vx=heading[0]*speed;vy=heading[1]*speed;burst=1;fired=true;
      if(still()){
        x=clamp(x+dx*2.7*(1+charge*.8),12,w-12);y=clamp(y+dy*2.7*(1+charge*.8),12,h-12);
      }
    }else if((left && right) || charge>0) {
      const a=targets[(left||right).index],b=targets[(right||left).index];
      const spread=Math.hypot(a[0]-b[0],a[1]-b[1]);
      const dx=(a[0]+b[0])/2-x,dy=(a[1]+b[1])/2-y,distance=Math.hypot(dx,dy);
      const unit=distance>2?[dx/distance,dy/distance]:heading;
      const stretch=Math.min(1,distance/Math.max(30,spread));
      const speed=Math.min(w,h)*(.83+.8*stretch+1.8*charge);
      vx=unit[0]*speed;vy=unit[1]*speed;burst=1;fired=true;
      if(still()){
        x=clamp(x+vx*.25,12,w-12);y=clamp(y+vy*.25,12,h-12);
      }
    }
    hooks.fill(null);select(0);sync();
    status.textContent=fired?'Launched. Tap the field or press F to fire.':'Hooks released. Choose another anchor.';
    dialog.dataset.lastRelease=drawn?'drag':fired?'slingshot':'coast';
    last=performance.now();
    paint();run();
  }
  function localPoint(event){
    const rect=board.getBoundingClientRect();
    return [event.clientX-rect.left-board.clientLeft,event.clientY-rect.top-board.clientTop];
  }
  function detachPointer(){
    const prior=pull;pull=null;delete board.dataset.pulling;
    if(prior && board.hasPointerCapture(prior.id))board.releasePointerCapture(prior.id);
    return prior;
  }
  function cancelPull(){
    const held=detachPointer();
    if(!held)return;
    x=held.x;y=held.y;last=performance.now();paint();run();
  }
  function movePull(point){
    if(!pull || !pull.attached)return;
    let dx=point[0]-pull.start[0],dy=point[1]-pull.start[1];
    const distance=Math.hypot(dx,dy);
    if(!pull.moved && distance<6)return;
    pull.moved=true;board.dataset.pulling='';
    const scale=Math.min(1,pull.limit/(distance||1));
    x=clamp(pull.x+dx*scale,12,w-12);y=clamp(pull.y+dy*scale,12,h-12);
    paint();
  }
  function clearPulse(){
    if(pulse?.gate>=0)delete gates[pulse.gate].dataset.pulseHit;
    pulse=null;
  }
  function shoot(point){
    if(!w||!h)return;
    const dx=point?point[0]-x:heading[0],dy=point?point[1]-y:heading[1],len=Math.hypot(dx,dy);
    const ux=len>.1?dx/len:heading[0],uy=len>.1?dy/len:heading[1];
    let distance=Math.min(ux>0?(w-x)/ux:ux<0?-x/ux:Infinity,uy>0?(h-y)/uy:uy<0?-y/uy:Infinity),gate=-1;
    const radius=w<560?14:21;
    targets.forEach(([tx,ty],i)=>{
      const along=(tx-x)*ux+(ty-y)*uy;
      if(along>10 && along<distance && Math.abs((tx-x)*uy-(ty-y)*ux)<radius){distance=along;gate=i;}
    });
    clearPulse();
    const attached=hooks.some(Boolean),kick=Math.min(w,h)*(attached ? .44 : .30);
    vx-=ux*kick;vy-=uy*kick;
    if(attached){
      charge=Math.min(1,charge+1/3);
      for(const hook of hooks)if(hook)hook.length=Math.max(7,hook.length*.89);
    }
    const hit=gate>=0?'Hit '+gates[gate].dataset.name+'. ':'';
    status.textContent=hit+(attached?'Tension '+Math.round(charge*100)+'%. Space to fling.':'Recoil. Hook a project to build tension.');
    if(still()){
      if(!pull?.moved){x=clamp(x-ux*kick*.08,12,w-12);y=clamp(y-uy*kick*.08,12,h-12);}
      vx=0;vy=0;paint();return;
    }
    pulse={from:[x,y],to:[x+ux*distance,y+uy*distance],gate,life:pulseDuration};
    if(gate>=0)gates[gate].dataset.pulseHit='';
    paint();run();
  }
  function paint() {
    updateReadout();
    dragon.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%) rotate('+Math.max(-20,Math.min(20,vx*.035))+'deg)';
    if(!ctx)return;
    ctx.clearRect(0,0,w,h);
    if(trail.length>1){
      ctx.beginPath();trail.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));
      ctx.strokeStyle=burst>.1?'rgba(255,215,126,.86)':'rgba(210,152,255,.62)';ctx.lineWidth=2;ctx.stroke();
    }
    hooks.forEach((hook,i)=>{
      if(!hook)return;
      const [tx,ty]=targets[hook.index], dx=tx-x,dy=ty-y;
      const span=Math.hypot(dx,dy)||1,slack=Math.max(0,hook.length-span);
      const wave=pulse ? Math.sin((1-pulse.life/pulseDuration)*Math.PI*2)*pulse.life/pulseDuration*Math.min(20,span*.18) : 0;
      ctx.beginPath();ctx.moveTo(x+(i?3:-3),y);
      ctx.quadraticCurveTo(x+dx*.5-dy/span*wave,y+dy*.5+dx/span*wave+Math.min(24,slack*.55),tx,ty);
      ctx.lineWidth=2+charge*2;ctx.strokeStyle=colors[i];ctx.stroke();
      ctx.beginPath();ctx.arc(tx,ty,5,0,Math.PI*2);ctx.stroke();
    });
    if(pull?.moved){
      const dx=pull.x-x,dy=pull.y-y,length=Math.hypot(dx,dy)||1;
      ctx.save();ctx.strokeStyle='#ffdc8d';ctx.lineWidth=1.5;
      ctx.setLineDash([3,5]);ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+dx*2.7,y+dy*2.7);ctx.stroke();ctx.setLineDash([]);
      ctx.beginPath();ctx.arc(x,y,21,-Math.PI/2,-Math.PI/2+Math.PI*2*length/pull.limit);ctx.stroke();ctx.restore();
    }
    if(pulse){
      ctx.save();ctx.globalAlpha=pulse.life/pulseDuration;ctx.strokeStyle='#b8fff0';ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(...pulse.from);ctx.lineTo(...pulse.to);ctx.stroke();
      ctx.beginPath();ctx.arc(...pulse.to,4+(pulseDuration-pulse.life)*35,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
  }
  function run(){if(!frame && dialog.open && !document.hidden && !still())frame=requestAnimationFrame(tick);}
  function tick(now) {
    frame=0;if(!dialog.open || document.hidden || still())return;
    const dt=Math.min(.028,(now-last)/1000||.016);last=now;
    if(pulse){pulse.life-=dt;if(pulse.life<=0)clearPulse();}
    if(pull?.attached){paint();if(pulse)run();return;}
    const attached=hooks.filter(Boolean).length;
    let ax=0,ay=0;
    for(let i=0;i<hooks.length;i++){
      const hook=hooks[i];if(!hook)continue;
      const [tx,ty]=targets[hook.index],dx=tx-x,dy=ty-y, distance=Math.hypot(dx,dy)||1;
      if(attached===1) hook.length=Math.max(7,hook.length-dt*(i===0?36:78));
      const stretch=Math.max(0,distance-hook.length), force=stretch*(attached===2?9:17)*(1+.65*charge);
      ax+=dx/distance*force;ay+=dy/distance*force;
    }
    const horizontal=Number(pressed.has('ArrowRight')||pressed.has('d'))-Number(pressed.has('ArrowLeft')||pressed.has('a'));
    const vertical=Number(pressed.has('ArrowDown')||pressed.has('s'))-Number(pressed.has('ArrowUp')||pressed.has('w'));
    const damping=Math.exp(-dt*(attached?2.45:.73));
    vx=(vx+(ax+horizontal*635)*dt)*damping;vy=(vy+(ay+vertical*635)*dt)*damping;
    x+=vx*dt;y+=vy*dt;
    if(x<12||x>w-12){x=Math.max(12,Math.min(w-12,x));vx*=-.48;}
    if(y<12||y>h-12){y=Math.max(12,Math.min(h-12,y));vy*=-.48;}
    burst=Math.max(0,burst-dt*1.1);
    trail.push([x,y]);if(trail.length>25)trail.shift();
    paint();
    if(pressed.size || Math.hypot(vx,vy)>.8 || attached || burst || pulse)run();
    else {trail.length=0;paint();}
  }
  gates.forEach((g,i)=>{
    g.addEventListener('click',()=>anchor(i,active));
    g.addEventListener('contextmenu',event=>{event.preventDefault();anchor(i,1);});
  });
  board.addEventListener('pointerdown',event=>{
    if(event.button!==0 || !event.isPrimary || pull || event.target.closest('.flight-gate'))return;
    event.preventDefault();
    aim=localPoint(event);
    pull={id:event.pointerId,start:aim,x,y,attached:hooks.some(Boolean),moved:false,limit:Math.min(w,h)*.36};
    board.setPointerCapture(event.pointerId);
  });
  board.addEventListener('pointermove',event=>{
    if(!event.isPrimary)return;
    aim=localPoint(event);
    if(pull?.id===event.pointerId)movePull(aim);
  });
  board.addEventListener('pointerup',event=>{
    if(pull?.id!==event.pointerId)return;
    aim=localPoint(event);movePull(aim);
    if(pull.moved){launch();return;}
    const tapped=Math.hypot(aim[0]-pull.start[0],aim[1]-pull.start[1])<7;
    detachPointer();if(tapped)shoot(aim);last=performance.now();run();
  });
  for(const event of ['pointercancel','lostpointercapture'])board.addEventListener(event,e=>{if(pull?.id===e.pointerId)cancelPull();});
  board.addEventListener('dragstart',e=>e.preventDefault());
  selectors.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
  releaseButton.addEventListener('click',launch);
  dialog.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey)return;
    const key=event.key.length===1?event.key.toLowerCase():event.key;
    if(key==='1'||key==='2'){select(Number(key)-1);return;}
    if(key===' ' && (hooks.some(Boolean) || spaceHeld)){
      event.preventDefault();spaceHeld=true;if(!event.repeat)launch();return;
    }
    if(key==='r' && !event.repeat){launch();return;}
    if(key==='f' && !event.repeat){event.preventDefault();shoot(aim);return;}
    if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','w','a','s','d'].includes(key))return;
    event.preventDefault();pressed.add(key);run();
  });
  window.addEventListener('keyup',event=>{
    if(event.key===' ' && spaceHeld){event.preventDefault();spaceHeld=false;}
    pressed.delete(event.key.length===1?event.key.toLowerCase():event.key);
  });
  function stop(){cancelPull();clearPulse();spaceHeld=false;pressed.clear();cancelAnimationFrame(frame);frame=0;last=0;paint();}
  window.addEventListener('blur',stop);
  window.addEventListener('focus',run);
  dialog.addEventListener('close',stop);
  document.addEventListener('visibilitychange',()=>document.hidden?stop():run());
  new ResizeObserver(resize).observe(board);
  return ()=>{resize();last=0;sync();paint();run();};
}
