const trailer=document.querySelector('[data-scarab-video]');
const study=document.querySelector('[data-scarab-demo]');
if(study){
  const flip=study.querySelector('[data-flip]'),side=study.querySelector('[data-side]');
  let dark=false;
  flip.addEventListener('click',()=>{
    dark=!dark;
    study.style.setProperty('--dusk',dark?'1':'0');
    study.toggleAttribute('data-dark',dark);
    flip.textContent=dark?'Turn to light':'Turn to dark';
    side.textContent=dark?'Dark side':'Light side';
  });
  flip.hidden=false;
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>study.toggleAttribute('data-in-view',entry.isIntersecting)).observe(study);
}
if(trailer)trailer.addEventListener('click',e=>{
  e.preventDefault();
  const frame=document.createElement('iframe');
  frame.title='Scarab game video';
  frame.src='https://www.youtube-nocookie.com/embed/BOE7a6gGEw4?autoplay=1&rel=0';
  frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen=true;
  frame.referrerPolicy='strict-origin-when-cross-origin';
  trailer.closest('.trailer-shell').replaceChildren(frame);
  frame.focus();
});
for (const button of document.querySelectorAll('[data-answer]')) button.addEventListener('click', () => {
  for (const choice of document.querySelectorAll('[data-answer]')) choice.setAttribute('aria-pressed', String(choice === button));
  document.querySelector('.sample-feedback').textContent = button.dataset.answer === 'true' ? 'Square claimed. Karma is an Ionian support.' : button.textContent + ' misses this square. Try another champion.';
});
const canvases = document.querySelectorAll('canvas[data-model]');
const portraitScreen=matchMedia('(max-width:740px) and (orientation:portrait)');
const dualPlayer=document.querySelector('#gameplay video[data-portrait-poster]');
if(dualPlayer){
  const widePoster=dualPlayer.poster;
  function choosePoster(){
    dualPlayer.poster=portraitScreen.matches?dualPlayer.dataset.portraitPoster:widePoster;
  }
  choosePoster();
  portraitScreen.addEventListener('change',()=>{
    if(dualPlayer.paused && dualPlayer.currentTime===0){choosePoster();dualPlayer.load();}
  });
}
const reel=document.querySelector('.reel-dialog');
if(reel && typeof reel.showModal==='function'){
  const player=reel.querySelector('video');
  const launcher=document.querySelector('[data-open-reel]');
  const tracks=[...reel.querySelectorAll('[data-clip]')];
  let selected=0;
  function playTrack(index){
    selected=index;
    tracks.forEach((t,i)=>t.setAttribute('aria-pressed',String(i===index)));
    const track=tracks[index];
    player.setAttribute('aria-label',track.textContent+' gameplay highlight');
    const portrait=portraitScreen.matches && track.dataset.portraitClip;
    player.poster=portrait?track.dataset.portraitPoster:track.dataset.poster;
    player.src=portrait || track.dataset.clip;
    player.play().catch(()=>{});
  }
  launcher.addEventListener('click',e=>{e.preventDefault();reel.showModal();playTrack(0)});
  tracks.forEach((t,i)=>t.addEventListener('click',()=>playTrack(i)));
  player.addEventListener('ended',()=>{if(reel.open && player.ended && selected+1<tracks.length)playTrack(selected+1)});
  reel.querySelector('.reel-close').addEventListener('click',()=>reel.close());
  reel.addEventListener('close',()=>{
    if(reel.open)return;
    player.pause();player.removeAttribute('src');player.load();
    launcher.focus({preventScroll:true});
  });
  reel.addEventListener('click',e=>{if(e.target===reel){const box=reel.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)reel.close();}});
}
for (const canvas of canvases) {
  import('./model.js').then(module => module.mountModel(canvas)).catch(() => {
    const fallback = document.createElement('img');
    fallback.alt = canvas.getAttribute('aria-label');
    fallback.src = canvas.dataset.fallback;
    const section = canvas.closest('.exhibit');
    canvas.replaceWith(fallback);
    for (const control of section.querySelectorAll('input,button')) control.disabled = true;
  });
}
