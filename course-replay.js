// Steering inputs for the portfolio's example runs. Record their resulting poses
// once against the scene colliders so every scrub reproduces the same contacts.
const controls=[
  [[1.06,-1,-.60],[.81,-.62,-1],[.55,-1,0]],
  [[1.70,0,-1],[.48,.30,-1],[.45,0,-1]],
  [[1.10,.8,-1],[1.35,.25,-1],[.65,1,0]],
  [[1.12,-.6,-1],[1.56,.13,-1,true],[.50,-.8,-1],[.38,-1,0]],
  [[1.17,.50,-1],[1.65,0,-1],[.82,.16,-1,true],[.39,0,-1]],
  [[.88,1,-.6],[.78,.38,-1],[.32,0,0],[.45,0,-1],[.52,-.3,-1,true],[.50,-.45,-1],[.26,0,0],[.66,-.83,-1],[.82,-.15,-1]]
];
const fps=30, radius=.5, halfHeight=1;
const between=(v,a,b)=>v>=a&&v<=b;

function boxOf(part) {
  const m=part.matrix;
  const size=[0,1,2].map(i=>(Math.abs(m[i])+Math.abs(m[i+4])+Math.abs(m[i+8]))/2);
  const low=size.map((s,i)=>m[12+i]-s),high=size.map((s,i)=>m[12+i]+s);
  const box={low,high,faces:[]};
  for(const axis of [0,2])for(const side of [-1,1]){
    const tangent=2-axis;
    box.faces.push({axis,tangent,side,plane:side<0?low[axis]:high[axis],min:low[tangent],max:high[tangent],height:high[1]});
  }
  return box;
}

function record(inputs,walls,goal) {
  let pos=[0,1,0],vy=0,time=0,won=false,stopTime=0,touch=null,strip;
  const poses=[pos],ribbons=[],pulses=[];
  function wallContact(face,point) {
    if(touch!==face){
      if(touch&&strip.points.length)pulses.push({t:time,p:strip.points.at(-1).p,face:touch});
      touch=face;
      if(!face)return;
      strip={face,points:[]};ribbons.push(strip);
      pulses.push({t:time,p:point,face});
    }
    if(!face)return;
    const previous=strip.points.at(-1)?.p;
    if(!previous||Math.hypot(...point.map((n,i)=>n-previous[i]))>=.15)strip.points.push({t:time,p:point});
  }
  for(const [seconds,x,z,jump] of inputs){
    if(jump&&pos[1]<=halfHeight+.01)vy=Math.sqrt(2*2*19.62);
    const length=Math.hypot(x,z)||1,step=[x/length*6/fps,0,z/length*6/fps];
    for(let i=0;i<Math.round(seconds*fps)&&!won;i++){
      const next=[...pos];
      time+=1/fps;vy-=19.62/fps;next[1]=Math.max(halfHeight,pos[1]+vy/fps);
      if(next[1]===halfHeight){
        if(pos[1]>halfHeight)pulses.push({t:time,p:[pos[0],0,pos[2]],face:null});
        vy=0;
      }
      for(const axis of [0,2]){
        next[axis]+=step[axis];
        for(const wall of walls){
          const other=2-axis;
          if(next[1]-halfHeight>=wall.high[1]||!between(next[other],wall.low[other]-radius+.001,wall.high[other]+radius-.001))continue;
          if(step[axis]>0&&pos[axis]<=wall.low[axis]-radius+.001)next[axis]=Math.min(next[axis],wall.low[axis]-radius);
          if(step[axis]<0&&pos[axis]>=wall.high[axis]+radius-.001)next[axis]=Math.max(next[axis],wall.high[axis]+radius);
        }
      }
      let face;
      for(const wall of walls){
        if(next[1]-halfHeight>=wall.high[1])continue;
        face=wall.faces.find(f=>Math.abs(next[f.axis]-f.plane-f.side*radius)<.012&&between(next[f.tangent],f.min,f.max));
        if(face)break;
      }
      const point=[...next];
      if(face)point[face.axis]=face.plane+face.side*.08;
      wallContact(face??null,point);
      if(Math.hypot(...next.map((n,k)=>n-pos[k]))>.002)stopTime=time;
      pos=next;poses.push(pos);
      won=between(pos[0],goal.low[0]-radius,goal.high[0]+radius)&&between(pos[2],goal.low[2]-radius,goal.high[2]+radius);
    }
    if(won)break;
  }
  return {poses,ribbons,pulses,won,stopTime};
}

export function courseReplay(parts) {
  const walls=parts.filter(p=>/Wall_Decorator$|\/Obstacle$/.test(p.name)).map(boxOf);
  const goal=boxOf(parts.find(p=>p.name==='Goal'));
  const runs=controls.map(inputs=>record(inputs,walls,goal));
  const finish=Math.max(...runs.map(r=>r.stopTime));
  function pose(run,time) {
    const frame=Math.max(0,Math.min(time*fps,run.poses.length-1)),index=Math.floor(frame);
    const start=run.poses[index],end=run.poses[index+1]||start;
    return start.map((n,i)=>n+(end[i]-n)*(frame-index));
  }
  return {runs,finish,pose};
}

export function replayPainter(ctx,project,replay) {
  function path(points){
    ctx.beginPath();
    points.forEach((point,i)=>{const [x,y]=project(point);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});
  }
  function face(p,u,y) {
    const result=[0,y,0];
    result[p.axis]=p.plane+p.side*.08;result[p.tangent]=u;return result;
  }
  function ribbons(run,time,accent) {
    for(const strip of run.ribbons){
      const {face:f,points}=strip,visible=points.filter(p=>p.t<=time&&time-p.t<12);
      if(visible.length<2)continue;
      const top=visible.map(({p})=>face(f,p[f.tangent],p[1]+.6));
      const bottom=visible.map(({p})=>face(f,p[f.tangent],p[1]-.6));
      ctx.save();path([...top,...bottom.slice().reverse()]);ctx.closePath();
      ctx.fillStyle=accent+'45';ctx.fill();ctx.clip();
      // Draw the same grid in surface coordinates, so it remains on the
      // wall even after the runner has moved on or the view has pulled back.
      const from=Math.min(...visible.map(v=>v.p[f.tangent])),to=Math.max(...visible.map(v=>v.p[f.tangent]));
      const low=Math.max(0,Math.min(...visible.map(v=>v.p[1]))-.6),high=Math.max(...visible.map(v=>v.p[1]))+.6;
      ctx.strokeStyle=accent;ctx.lineWidth=.85;
      for(let u=Math.floor(from*4)/4;u<=to;u+=.25){path([face(f,u,low),face(f,u,high)]);ctx.stroke();}
      for(let y=Math.ceil(low*4)/4;y<=high;y+=.25){path([face(f,from,y),face(f,to,y)]);ctx.stroke();}
      ctx.restore();
      ctx.strokeStyle=accent;ctx.lineWidth=1.2;path(top);ctx.stroke();path(bottom);ctx.stroke();
    }
  }
  function sonar(pulse,age,accent) {
    const f=pulse.face,p=pulse.p,r=age*10;
    if(age<0||age>=.8||r<.04)return;
    const flat=(u,v)=>f?face(f,p[f.tangent]+u,p[1]+v):[p[0]+u,.03,p[2]+v];
    ctx.save();ctx.globalAlpha*=Math.sin(Math.min(1,age/.065)*Math.PI*.5)*(1-age/.8);
    if(f){
      path([face(f,f.min,0),face(f,f.max,0),face(f,f.max,f.height),face(f,f.min,f.height)]);
      ctx.closePath();ctx.clip();
    }
    // The Unity pulse shader uses max(|dx|,|dy|,|dz|), producing square rings.
    const ring=[[-r,-r],[r,-r],[r,r],[-r,r]].map(([u,v])=>flat(u,v));
    path(ring);ctx.closePath();ctx.strokeStyle=accent+'58';ctx.lineWidth=4.5;ctx.stroke();
    ctx.strokeStyle=accent;ctx.lineWidth=1.6;ctx.stroke();ctx.restore();
  }
  const cubeFaces=[[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],[[1,1,0],[1,1,1],[1,0,1],[1,0,0]],[[0,1,1],[0,0,1],[1,0,1],[1,1,1]]];
  function cube(pos,tints,edge,opacity,scale=1) {
    ctx.save();ctx.globalAlpha*=opacity;
    cubeFaces.forEach((corners,i)=>{
      path(corners.map(c=>c.map((n,k)=>pos[k]+(n-.5)*scale)));
      ctx.closePath();ctx.fillStyle=tints[i];ctx.fill();
      ctx.strokeStyle=edge;ctx.lineWidth=1;ctx.stroke();
    });
    ctx.restore();
  }
  const ghost=['#c9e6e2','#476e72','#79a6a7'],hero=['#ffad85','#b12f37','#fa554c'];
  return function paint(time,{spectator=false,blind=false,dark=false,show=6}={}) {
    const batch=replay.runs.slice(0,show);
    const poses=batch.map((run,i)=>({run,i,p:replay.pose(run,time)}));
    let stopped=0,finished=0;
    for(const {run,i} of poses){
      const accent=run.won?'#fb6553':dark?'#94e4e6':['#296a77','#466995','#356d69'][i%3];
      ribbons(run,time,accent);
      for(const pulse of run.pulses)sonar(pulse,time-pulse.t,accent);
    }
    if(blind)return;
    poses.sort((a,b)=>(a.p[0]+a.p[2])-(b.p[0]+b.p[2]));
    for(const {run,p} of poses){
      const ended=time>=run.stopTime-.001,isHero=spectator&&run.won;
      if(ended){if(run.won)finished++;else stopped++;}
      const tints=isHero?hero:ghost,edge=isHero?'#721f32':dark?'#26454d':'#31575a';
      if(!ended&&time>.12)cube(replay.pose(run,time-.13),tints,edge,.24,.8);
      cube(p,tints,edge,isHero?1:ended?.82:.87);
      if(!spectator||!ended)continue;
      const [x,y]=project([p[0],p[1]+.93,p[2]]);
      if(!run.won){
        ctx.strokeStyle=dark?'#dbf2ee':'#35565b';ctx.lineWidth=1.55;
        ctx.beginPath();ctx.moveTo(x-2.8,y-2.8);ctx.lineTo(x+2.8,y+2.8);ctx.moveTo(x+2.8,y-2.8);ctx.lineTo(x-2.8,y+2.8);ctx.stroke();
      }else{
        const label='GOAL',w=41,h=18;
        ctx.fillStyle='#542a2d';ctx.fillRect(x-w/2,y-h-6,w,h);
        ctx.strokeStyle='#ffae87';ctx.lineWidth=1;ctx.strokeRect(x-w/2,y-h-6,w,h);
        ctx.beginPath();ctx.moveTo(x,y-6);ctx.lineTo(x,y);ctx.stroke();
        ctx.fillStyle='#fff4dc';ctx.font='bold 10px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,x,y-h/2-6);
      }
    }
    return {stopped,finished};
  };
}
