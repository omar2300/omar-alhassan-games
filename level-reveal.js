// Orthographic cutaway of the exported Unity scene. Each brick size comes
// from its original decorator. Reuse projected sprites while the blocks fall.
import {courseReplay,replayPainter,sonarSurface} from './course-replay.js';
const clamp = n => Math.max(0, Math.min(1, n));
const ease = n => { n=clamp(n); return n*n*(3-2*n); };
const mix = (a,b,t) => a+(b-a)*t;
const dot = (a,b) => a.reduce((sum,n,i)=>sum+n*b[i],0);
const sub = (a,b) => a.map((n,i)=>n-b[i]);
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit = a => a.map(n=>n/(Math.hypot(...a)||1));
const right=[.76,0,-.65], down=[.35,-.84,.41], eye=unit(cross(down,right));
const light=unit([-.38,1,.54]), pivot=[0,1.6,-12];
export const duration=17.8;
const pullBackAt=4.55,assemblyAt=6,sweepAt=9,spectatorAt=10.5;
export const replayStart=spectatorAt/duration;
const ground=[[-7,0,5],[7,0,5],[7,0,-29],[-7,0,-29]];
const iterations=[
  {start:0,count:1,from:.86,rate:.68,look:[-3.1,1.25,-5.7],zoom:2.55,senses:'Sonar'},
  {start:1.2,count:2,from:1.38,rate:.56,look:[-1.85,1.25,-7.1],zoom:2.55,senses:'Sonar + Trail'},
  {start:2.55,count:3,from:1.02,rate:.45,look:[-.1,1.35,-7.6],zoom:2.05,senses:'Sonar + Trail + LiDAR'}
];
const iterationAt=t=>t<iterations[1].start?iterations[0]:t<iterations[2].start?iterations[1]:iterations[2];
const runTime=(shot,t)=>shot.from+(t-shot.start)*shot.rate;
// The scan brings the room into spectator lighting as the finished course appears.
export const nightLevel=progress=>ease((progress*duration-sweepAt)/(spectatorAt+2-sweepAt));

export function phaseName(progress) {
  const t=progress*duration;
  if(t<assemblyAt){
    const shot=iterationAt(t);
    return 'Iteration '+shot.count+' · '+shot.senses;
  }
  return t<sweepAt?'Voxel assembly':t<spectatorAt?'Laser sweep':'Spectator replay';
}
function primitive(shape) {
  const faces=[];
  if(shape==='box'){
    const v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(p=>p.map(n=>n/2));
    for(const f of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]]) faces.push(f.map(i=>v[i]));
  }else if(shape==='cylinder'){
    const ring=Array.from({length:18},(_,i)=>[Math.cos(i*Math.PI/9)/2,Math.sin(i*Math.PI/9)/2]);
    const a=ring.map(([x,z])=>[x,1,z]), b=ring.map(([x,z])=>[x,-1,z]);
    faces.push(a,b);
    for(let i=0;i<18;i++) faces.push([a[i],a[(i+1)%18],b[(i+1)%18],b[i]]);
  }else{
    const at=(i,j)=>{const a=i*Math.PI/8, b=j*Math.PI/8-Math.PI/2;return [Math.cos(a)*Math.cos(b)/2,Math.sin(b)/2,Math.sin(a)*Math.cos(b)/2];};
    for(let i=0;i<16;i++)for(let j=0;j<8;j++){
      const points=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];
      if(j===0)points.shift(); if(j===7)points.pop();
      faces.push(points);
    }
  }
  return faces;
}
function color(rgb,normal,ambient=1) {
  const shade=(.58+.40*Math.max(0,dot(normal,light)))*ambient;
  return 'rgb('+rgb.map(c=>Math.round(clamp((.12+.92*Math.pow(c,.78))*shade)*255)).join(',')+')';
}
function surface(points,center,rgb) {
  const mid=points[0].map((_,i)=>points.reduce((s,p)=>s+p[i],0)/points.length);
  let normal=unit(cross(sub(points[1],points[0]),sub(points[2],points[0])));
  if(dot(normal,sub(mid,center))<0) normal=normal.map(v=>-v);
  if(dot(normal,eye)<.005)return null;
  return {points,depth:dot(mid,eye),fill:color(rgb,normal),low:Math.min(...points.map(p=>p[1])),high:Math.max(...points.map(p=>p[1]))};
}
function prepare(parts) {
  const surfaces=[],bricks=[],groups=[],receivers=[sonarSurface(ground)];
  let seed=7621;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(const part of parts){
    const m=part.matrix, center=m.slice(12,15);
    const transform=p=>[0,1,2].map(i=>m[i]*p[0]+m[i+4]*p[1]+m[i+8]*p[2]+m[i+12]);
    for(const face of primitive(part.shape)){
      const points=face.map(transform);
      receivers.push(sonarSurface(points));
      const f=surface(points,center,part.color);
      if(f){f.cutWall=part.name.includes('RightWall/');f.ground=part.name.startsWith('Ground/');surfaces.push(f);}
    }
    if(!part.grid)continue;
    const {low,step,cells}=part.grid, packed=atob(cells), group=groups.length;
    groups.push({step:step.map(v=>v*.96),color:part.color});
    for(let i=0;i<packed.length;i+=3){
      const p=step.map((d,k)=>low[k]+(packed.charCodeAt(i+k)+.5)*d);
      bricks.push({p,depth:dot(p,eye),delay:random(),group});
    }
  }
  return {surfaces,bricks,groups,receivers};
}
function belowPlane(points,y) {
  const below=[],edge=[];
  let prev=points.at(-1);
  for(const p of points){
    if((prev[1]<y)!==(p[1]<y)){
      const t=(y-prev[1])/(p[1]-prev[1]);
      const cut=[mix(prev[0],p[0],t),y,mix(prev[2],p[2],t)];
      below.push(cut);edge.push(cut);
    }
    if(p[1]<y)below.push(p);
    prev=p;
  }
  return {below,edge};
}
// Sixteen rays per sample, clipped against the actual training walls,
// obstacle and floor. These are illustrative sensor samples in the web view.
function sensorReturns(replay,shot) {
  const boxes=[[[-5.5,0,-20],[-4.5,5,0]],[[4.5,0,-20],[5.5,5,0]],[[-1.5,0,-10.5],[1.5,2,-9.5]],[[-50,-.05,-50],[50,0,50]]];
  const scans=[];
  for(let at=shot.from;at<runTime(shot,assemblyAt);at+=.16){
    const burst=scans.length,origin=replay.pose(replay.runs[shot.count-1],at),hits=[];
    for(let i=0;i<16;i++){
      const angle=i*2.39996+burst*.8, radius=.48*Math.sqrt((i+.5)/16);
      const ray=unit([Math.cos(angle)*radius-.12+(burst%6)*.06,Math.sin(angle)*radius-.22,-1]);
      let nearest=15;
      for(const [low,high] of boxes){
        let enter=0,exit=15;
        for(let k=0;k<3;k++){
          const a=(low[k]-origin[k])/ray[k],b=(high[k]-origin[k])/ray[k];
          enter=Math.max(enter,Math.min(a,b));exit=Math.min(exit,Math.max(a,b));
        }
        if(enter<exit && enter<nearest)nearest=enter;
      }
      if(nearest<15) hits.push(ray.map((c,k)=>origin[k]+c*nearest));
    }
    scans.push({at,origin,hits});
  }
  return scans;
}

export async function levelRenderer(canvas,url) {
  const ctx=canvas.getContext('2d');
  if(!ctx)throw Error('Canvas unavailable');
  const response=await fetch(url);
  if(!response.ok)throw Error('Scene unavailable');
  const {parts}=await response.json();
  const {surfaces,bricks,groups,receivers}=prepare(parts);
  const replay=courseReplay(parts);
  const scans=sensorReturns(replay,iterations[2]);
  let width=0,height=0,scale=1,ox=0,oy=0,dpr=1,sprites=[],last=0;
  let look=pivot,zoom=1;
  const xy=p=>[ox+dot(sub(p,look),right)*scale*zoom,oy+dot(sub(p,look),down)*scale*zoom];
  const ghosts=replayPainter(ctx,xy,replay,receivers);
  function path(context,points) {
    context.beginPath();points.forEach(([x,y],i)=>{if(i)context.lineTo(x,y);else context.moveTo(x,y);});
  }
  function poly(points,fill) {
    if(points.length<3)return;
    path(ctx,points.map(xy));ctx.closePath();ctx.fillStyle=fill;ctx.fill();
    ctx.strokeStyle=fill;ctx.lineWidth=.42;ctx.stroke();
  }
  function line(a,b,stroke,weight) {
    path(ctx,[xy(a),xy(b)]);ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke();
  }
  function drawLidar(time,dark) {
    const latest=scans.findLastIndex(scan=>scan.at<=time);
    const beam=dark?'rgba(89,224,233,.44)':'rgba(0,89,108,.42)';
    for(let j=Math.max(0,latest-2);j<=latest;j++){
      const {origin,hits}=scans[j],fresh=j===latest;
      const tint=fresh?(dark?'#ceffff':'#176679'):(dark?'#55b6c8':'#59848b');
      hits.forEach((p,i)=>{
        if(fresh && i%4===0)line(origin,p,beam,1);
        const [x,y]=xy(p);ctx.beginPath();ctx.arc(x,y,Math.max(1.7,scale*.087),0,Math.PI*2);
        ctx.fillStyle=tint;ctx.fill();
      });
    }
  }
  function brickSprite(group,rgb) {
    const faces=primitive('box').map(face=>surface(face.map(p=>p.map((n,i)=>n*group.step[i])),[0,0,0],rgb)).filter(Boolean);
    const extent=Math.ceil(scale*Math.hypot(...group.step)*.62+2), size=extent*2;
    const img=document.createElement('canvas');img.width=img.height=Math.ceil(size*dpr);
    const cc=img.getContext('2d');cc.scale(dpr,dpr);
    for(const f of faces){
      path(cc,f.points.map(p=>[extent+dot(p,right)*scale,extent+dot(p,down)*scale]));
      cc.closePath();cc.fillStyle=f.fill;cc.fill();cc.strokeStyle=f.fill;cc.lineWidth=.45;cc.stroke();
    }
    return {img,r:extent,size};
  }
  function draw(progress) {
    last=progress;
    if(!width||!height)return;
    const time=progress*duration;
    const shot=iterationAt(time),wide=ease((time-pullBackAt)/(assemblyAt-pullBackAt));
    look=shot.look.map((n,k)=>mix(n,pivot[k],wide));zoom=mix(shot.zoom,1,wide);
    ctx.clearRect(0,0,width,height);
    if(time<assemblyAt){
      const elapsed=runTime(shot,time),dark=nightLevel(progress)>.5;
      if(shot.count===3)drawLidar(elapsed,dark);
      ghosts(elapsed,{count:shot.count,trails:shot.count>=2,dark});
      return;
    }
    const assembly=ease((time-assemblyAt)/(sweepAt-assemblyAt)), scan=mix(-2,15,clamp((time-sweepAt)/(spectatorAt-sweepAt)));
    const daylight=ease((time-spectatorAt)/3), layers=[];
    const plate=[[-7,-.22,5],[7,-.22,5],[7,-.22,-29],[-7,-.22,-29]];
    const base=clamp((time-assemblyAt)/1.3);
    ctx.globalAlpha=base;
    poly(plate,'rgb('+[mix(32,158,daylight),mix(56,174,daylight),mix(66,170,daylight)].map(Math.round).join(',')+')');
    for(let z=4;z>=-28;z-=2)line([-7,-.21,z],[7,-.21,z],'rgba(145,198,188,.18)',.65);
    for(let x=-6;x<=6;x+=2)line([x,-.21,5],[x,-.21,-29],'rgba(145,198,188,.18)',.65);
    ctx.globalAlpha=1;
    if(time>sweepAt) {
      ctx.save();
      path(ctx,plate.map(xy));ctx.closePath();ctx.clip();ctx.beginPath();
      for(const f of surfaces){
        if(f.ground)continue;
        // Union the projected silhouettes before applying the shadow opacity.
        const points=f.points.map(([x,y,z])=>xy([x+.4*y,-.20,z-.47*y]));
        const winding=points.reduce((s,p,i)=>{const q=points[(i+1)%points.length];return s+p[0]*q[1]-q[0]*p[1];},0);
        if(winding<0)points.reverse();
        points.forEach(([x,y],i)=>{if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});ctx.closePath();
      }
      ctx.fillStyle='rgba(24,49,54,'+(daylight*.23)+')';ctx.fill();ctx.restore();
      for(const f of surfaces){
        if(f.low>=scan)continue;
        const cut=f.high<scan?{below:f.points,edge:[]}:belowPlane(f.points,scan);
        layers.push({depth:f.depth,points:cut.below,edge:cut.edge,fill:f.fill,cutWall:f.cutWall});
      }
    }
    if(time<spectatorAt) {
      for(const b of bricks){
        if(b.p[1]<scan)continue;
        const p=clamp(assembly*3-b.delay*2);
        if(p<=0)continue;
        const fall=20*(1-p)**3;
        const [x,y]=xy([b.p[0],b.p[1]+fall,b.p[2]]);
        if(y< -30||y>height+30)continue;
        layers.push({depth:b.depth+fall*eye[1],x,y,sprite:sprites[b.group][p<.98?0:1]});
      }
    }
    layers.sort((a,b)=>a.depth-b.depth);
    for(const item of layers){
      if(item.sprite){const {img,r,size}=item.sprite;ctx.drawImage(img,item.x-r,item.y-r,size,size);}
      else {
        if(item.cutWall)ctx.globalAlpha=1-.77*ease((time-9.75)/1.1);
        poly(item.points,item.fill);
        ctx.globalAlpha=1;
        if(item.edge.length>=2){
          line(item.edge[0],item.edge[1],'rgba(0,218,255,.44)',Math.max(4,scale*.32));
          line(item.edge[0],item.edge[1],'#bdffff',Math.max(1.8,scale*.10));
        }
      }
    }
    if(time>=spectatorAt){
      const elapsed=clamp((time-spectatorAt-.25)/(duration-spectatorAt-1.05))*replay.finish;
      return ghosts(elapsed,{spectator:true,dark:true});
    }
  }
  function resize() {
    width=canvas.clientWidth;height=canvas.clientHeight;if(!width||!height)return;
    dpr=Math.min(devicePixelRatio||1,1.8);
    canvas.width=Math.ceil(width*dpr);canvas.height=Math.ceil(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
    scale=Math.min(width/34,height/23);ox=width*.48;oy=height*.57;
    sprites=groups.map(g=>[brickSprite(g,[.06,.88,1]),brickSprite(g,g.color)]);
    draw(last);
  }
  new ResizeObserver(resize).observe(canvas);resize();return draw;
}
