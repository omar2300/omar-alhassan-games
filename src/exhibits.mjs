const dust = [
  [5,17,5,17],[12,64,3,13],[22,76,6,21],[28,22,4,15],[36,57,3,19],
  [43,12,6,23],[47,83,4,16],[55,38,3,17],[61,60,6,22],[69,17,4,15],
  [73,80,5,19],[78,42,3,13],[86,69,6,20],[92,23,4,18],[96,53,3,16]
];

export function gameplayFilm(slug,prefix='',preview=false) {
  if(slug==='movement-shooter')return `${prefix}media/movement-shooter.mp4?cut=3`;
  if(!preview)return `${prefix}media/${slug}-hd.mp4`;
  const cut=slug==='vampire-survive-together'?'?cut=2':'';
  return `${prefix}media/${slug}.mp4${cut}`;
}

export const coopCues = {tether:7.4, damage:19.03};

export function coopArena(poster,recording) {
  const view=(slot,label)=>`<figure class="camera-view view-${slot}"><figcaption>${label}</figcaption><div class="camera-picture"><canvas width="648" height="426"></canvas></div></figure>`;
  return `<div class="range-ground"></div>
    <div class="range-rig">
      <div class="range-orbit orbit-outer"></div><div class="range-orbit orbit-inner"></div>
      <div class="range-pawn pawn-far"><img src="media/coop.webp" width="1200" height="840" alt="" loading="lazy"><span>P2</span></div>
      <canvas class="range-beam"></canvas>
      <div class="damage-readout"><span class="damage-caption">Tether damage</span><div class="damage-digits"><span class="damage-echo">160</span><strong data-coop-total>160</strong></div></div>
      <div class="damage-ticks"><i>4</i><i>4</i><i>4</i></div>
      <div class="range-pawn pawn-near"><img src="media/coop.webp" width="1200" height="840" alt="" loading="lazy"><span>P1</span></div>
    </div>
    <div class="coop-feeds" data-start-at="${coopCues.tether}" style="--still:url('${poster}')">${recording}${view('one','Player 01')}${view('two','Player 02')}</div>`;
}

export function scarabPortrait(prefix) {
  const media = prefix + 'media/';
  const motes = dust.map(([x,y,size,period],i) =>
    `<i style="--x:${x}%;--y:${y}%;--size:${size}px;--period:${period}s;--lag:-${i*3.1+2}s"></i>`).join('');
  return `<div class="scarab-portrait" aria-hidden="true">
    <div class="scarab-plane day-plane"><div class="scarab-grain"></div><img class="paper-actor" src="${media}scarab-flower.webp" width="653" height="754" alt=""></div>
    <div class="scarab-rim"></div>
    <div class="scarab-plane dusk-plane"><div class="scarab-grain"></div><img class="paper-actor" src="${media}scarab-beetle.webp" width="573" height="660" alt=""><div class="scarab-dust">${motes}</div></div>
  </div>`;
}

export function scarabExhibit(prefix) {
  return `<section class="scarab-study" id="board" data-scarab-demo aria-label="Scarab artwork in light and dark">
    <div class="scarab-window">${scarabPortrait(prefix)}<div class="scarab-inscription"><span data-side aria-live="polite">Light side</span>
    <button type="button" data-flip hidden>Turn to dark</button></div></div>
  </section>`;
}

export function logoMark(prefix, opening = false) {
  const alt = opening ? '' : "Omar's purple dragon curled into a gold letter O";
  return `<div class="ident-mark${opening ? ' opening-crest' : ''}">
    <img src="${prefix}media/omar-dragon-hd.webp" width="810" height="810" alt="${alt}"${opening ? ' fetchpriority="high"' : ''}>
    <canvas class="dragon-film" data-logo-film="${prefix}media/dragon-light.mp4" width="384" height="384" aria-hidden="true"></canvas>
  </div>`;
}

export function logoButton(prefix) {
  return `<a class="ident-control" data-logo-play href="${prefix}media/dragon-ident.mp4"><i aria-hidden="true"></i><span>Play logo animation</span></a>`;
}
