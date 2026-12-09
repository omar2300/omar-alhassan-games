// A damped tether moves the dragon through a map of the real project pages.
export function mountGrapple(dialog) {
  const board = dialog.querySelector('.flight-board');
  const dragon = dialog.querySelector('.flight-dragon');
  const canvas = board.querySelector('canvas'), ctx = canvas.getContext('2d');
  const gates = [...dialog.querySelectorAll('.flight-gate')];
  const destination = dialog.querySelector('[data-flight-destination]');
  const releaseButton = dialog.querySelector('[data-release]');
  const count = dialog.querySelector('[data-flight-count]'), name = dialog.querySelector('[data-flight-name]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const visited = new Set(), keys = new Set();
  const wide = [[.13,.21],[.37,.17],[.63,.18],[.86,.28],[.82,.69],[.56,.75],[.23,.73],[.42,.47]];
  const narrow = [[.16,.14],[.47,.13],[.80,.21],[.72,.44],[.84,.70],[.54,.82],[.19,.77],[.23,.48]];
  let w=1,h=1,x=0,y=0,vx=0,vy=0,selected=-1,hooked=false,arrived=false;
  let frame=0,previous=0,path=[],points=[];

  function resize() {
    const oldW=w,oldH=h;
    w=Math.max(1,board.clientWidth); h=Math.max(1,board.clientHeight);
    if(w<2||h<2) return;
    const dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
    ctx?.setTransform(dpr,0,0,dpr,0,0);
    const layout=w<560?narrow:wide;
    points=layout.map(([a,b])=>[a*w,b*h]);
    gates.forEach((g,i)=>{g.style.left=layout[i][0]*100+'%';g.style.top=layout[i][1]*100+'%';});
    if(oldW<=1) { x=w*.48; y=h*.54; } else {x=x*w/oldW;y=y*h/oldH;}
    path=[];paint();
  }
  function reach() {
    if(arrived || selected<0) return;
    arrived=true;visited.add(selected);
    const g=gates[selected];
    g.dataset.reached='true';
    count.textContent=visited.size+' of '+gates.length+' reached';
    name.textContent=g.dataset.name;
    destination.href=g.dataset.route; destination.hidden=false;
  }
  function hook(index) {
    selected=index; hooked=true; arrived=false;
    const g=gates[index], [tx,ty]=points[index];
    const distance=Math.hypot(tx-x,ty-y)||1;
    vx-=(ty-y)/distance*85; vy+=(tx-x)/distance*85;
    name.textContent=g.dataset.name;
    destination.hidden=true; releaseButton.disabled=false;
    gates.forEach((gate,i)=>gate.setAttribute('aria-pressed',String(i===index)));
    if(reduce.matches||!ctx){x=tx;y=ty;vx=0;vy=0;reach();paint();}
    run();
  }
  function release() {
    hooked=false;releaseButton.disabled=true;run();
  }
  function paint() {
    dragon.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%) rotate('+Math.max(-18,Math.min(18,vx*.035)).toFixed(1)+'deg)';
    if(!ctx)return;
    ctx.clearRect(0,0,w,h);
    if(path.length>1) {
      ctx.lineWidth=2;ctx.strokeStyle='rgba(190,122,255,.55)';ctx.beginPath();
      path.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.stroke();
    }
    if(hooked && selected>=0) {
      const [tx,ty]=points[selected], span=Math.hypot(tx-x,ty-y);
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.quadraticCurveTo((tx+x)*.5-vy*.024,(ty+y)*.5+Math.min(24,span*.08)+vx*.018,tx,ty);
      ctx.lineWidth=2;ctx.strokeStyle='#ffcb6e';ctx.shadowColor='#f18f36';ctx.shadowBlur=8;ctx.stroke();ctx.shadowBlur=0;
    }
  }
  function run(){if(!frame&&dialog.open&&!document.hidden)frame=requestAnimationFrame(tick);}
  function tick(now) {
    frame=0;
    const dt=Math.min(.034,(now-previous)/1000||.016); previous=now;
    let ax=0,ay=0;
    if(hooked&&selected>=0){
      const [tx,ty]=points[selected];
      ax=(tx-x)*24-vx*7.1;ay=(ty-y)*24-vy*7.1;
      if(Math.hypot(tx-x,ty-y)<19)reach();
    }else{ax=-vx*1.1;ay=-vy*1.1;}
    const left=keys.has('ArrowLeft')||keys.has('a'),right=keys.has('ArrowRight')||keys.has('d');
    const up=keys.has('ArrowUp')||keys.has('w'),down=keys.has('ArrowDown')||keys.has('s');
    ax+=(Number(right)-Number(left))*470;ay+=(Number(down)-Number(up))*470;
    vx+=ax*dt;vy+=ay*dt;x+=vx*dt;y+=vy*dt;
    if(x<12||x>w-12){x=Math.max(12,Math.min(w-12,x));vx*=-.42;}
    if(y<12||y>h-12){y=Math.max(12,Math.min(h-12,y));vy*=-.42;}
    if(!hooked){const near=points.findIndex(([a,b])=>Math.hypot(a-x,b-y)<17);if(near>=0&&near!==selected){hook(near);reach();}}
    if(!reduce.matches){path.push([x,y]);if(path.length>26)path.shift();}
    paint();
    if(keys.size||Math.hypot(vx,vy)>.35||hooked&&!arrived)run();
  }
  function key(e,isDown) {
    const key=e.key.length===1?e.key.toLowerCase():e.key;
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(key)||e.altKey||e.ctrlKey||e.metaKey)return;
    e.preventDefault();
    if(isDown){keys.add(key);run();}else keys.delete(key);
  }
  gates.forEach((gate,i)=>gate.addEventListener('click',()=>hook(i)));
  releaseButton.addEventListener('click',release);
  dialog.addEventListener('keydown',e=>key(e,true));dialog.addEventListener('keyup',e=>key(e,false));
  window.addEventListener('blur',()=>keys.clear());
  document.addEventListener('visibilitychange',()=>{keys.clear();if(!document.hidden){previous=0;run();}});
  const observer=new ResizeObserver(()=>{if(dialog.open)resize();});observer.observe(board);
  dialog.addEventListener('close',()=>{cancelAnimationFrame(frame);frame=0;keys.clear();});
  return ()=>{resize();previous=0;run();};
}
