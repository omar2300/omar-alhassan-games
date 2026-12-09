const dust = [
  [5,17,5,17],[12,64,3,13],[22,76,6,21],[28,22,4,15],[36,57,3,19],
  [43,12,6,23],[47,83,4,16],[55,38,3,17],[61,60,6,22],[69,17,4,15],
  [73,80,5,19],[78,42,3,13],[86,69,6,20],[92,23,4,18],[96,53,3,16]
];

export function gameplayFilm(slug,prefix='',preview=false) {
  if(slug==='movement-shooter')return prefix+(preview?'media/movement-shooter.mp4?cut=3':'media/movement-shooter-reel.mp4');
  if(!preview)return `${prefix}media/${slug}-hd.mp4`;
  const cut=slug==='vampire-survive-together'?'?cut=2':'';
  return `${prefix}media/${slug}.mp4${cut}`;
}

export const coopCues = {tether:7.4, damage:19.03};

export function juggleExhibit(prefix) {
  const receiver=n=>`<span class="juggle-receiver receiver-${n}"><img src="${prefix}media/coop.webp" loading="lazy" alt=""><b>P${n}</b></span>`;
  return `<section class="exhibit juggle-exhibit" id="juggle" aria-labelledby="juggle-title">
    <h2 id="juggle-title">Juggle Ball</h2>
    <p>Every clean return sends the ball back 20% faster and adds 50 damage to its burst. Miss and the ball slows down and loses two damage tiers.</p>
    <div class="juggle-game" data-juggle hidden>
      <div class="juggle-score"><dl><div><dt>Ball speed</dt><dd data-juggle-speed>1.0×</dd></div><div><dt>Burst damage</dt><dd data-juggle-damage>50</dd></div></dl><button type="button" class="juggle-pause" disabled>Pause</button></div>
      <button type="button" class="juggle-pad" data-target="2" aria-label="Serve the juggle ball" aria-describedby="juggle-help">
        <span class="juggle-stage" aria-hidden="true">${receiver(1)}${receiver(2)}<span class="juggle-flight"><i></i></span></span>
        <span class="juggle-cue" aria-hidden="true">Serve the ball</span>
      </button>
      <p class="juggle-help" id="juggle-help">You play both ends. Tap the court or press Space when the ball reaches the lit player.</p>
      <p class="juggle-call" role="status" aria-live="polite"></p>
    </div>
  </section>`;
}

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
  return `<a class="ident-mark${opening ? ' opening-crest' : ''}" data-logo-play data-lightning="${prefix}media/dragon-bolts.webp"
      href="${prefix}media/dragon-ident.mp4?cut=lightning" aria-label="Play Omar's dragon logo animation">
    <img class="ident-art" src="${prefix}media/omar-dragon-hd.webp" width="810" height="810" alt=""${opening ? ' fetchpriority="high"' : ''}>
  </a>`;
}
