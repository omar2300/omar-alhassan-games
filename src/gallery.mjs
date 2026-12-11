import { scarabPortrait, logoMark, gameplayFilm, coopArena } from './exhibits.mjs';
import {voiceLab,levelLab} from './systems.mjs';
import {renderDialog} from './render-study.mjs';
// Each chapter stages media from its own game. Titles can break without splitting names in the index.
const chapters = {
  'movement-shooter': {
    title: ['Movement', 'Shooter'], kind: 'velocity', note: "Grind a rail, grapple an enemy and switch weapons in midair. I made a first-person shooter where you can combo movement and gunplay all the way through a fight.",
    link: 'Inside the FPS'
  },
  scarab: {
    title: ['Scarab'], kind: 'paper', note: "My friends and I won the 2019 Danish Game Development Championship with a puzzle about beetles and flowers. You can see the flowers you need to match by day, but you can only move them at night.",
    link: 'Meet the jam team’s game'
  },
  tikitakalol: {
    title: ['TikiTakaLoL'], kind: 'gridplay', note: "I turned the champion knowledge my friends and I use in League into a game of three in a row. Sometimes the square you need to block is the one you can’t think of a champion for.",
    link: 'How the matches work'
  },
  feellab: {
    title: ['FeelLab'], kind: 'drift', note: "Cops vs Underground is my idea for an open-world street racer. Your crew picks a spot to race after dark. When the police are already waiting at the start line, who told them where to find you?",
    link: "Inside Cops vs Underground"
  },
  'vampire-survive-together': {
    title: ['Vampire', 'Survive Together'], kind: 'twins', note: "I want a lobby full of strangers to start playing like a team. Catch a wave in a grapple line or keep Juggle Ball in the air, and you’ve already given each other a reason to run another round.",
    link: 'Inside the co-op prototype'
  },
  'sonic-lost-runners': {
    title: ['Sonic', 'Lost Runners'], kind: 'runner', note: "What if a wall in an endless runner was the fastest way forward? In Sonic Lost Runners you can run along it, launch into a homing attack and keep your speed when you hit the track again.",
    link: 'About the runner'
  },
  proxileague: {
    title: ['ProxiLeague'], kind: 'tracking', note: "I wanted to be able to talk to someone in lane and hear their voice fade as they walked into the river. I built a minimap detector and used the positions it found to place each player’s voice.",
    link: 'Inside the voice system'
  },
  'asuras-wrath': {
    title: ['Asura’s', 'Wrath'], kind: 'recomp',
    note: "I brought Asura’s Wrath to PC with a native renderer. Getting it to run faster was only half the job. A fight still had to feel right when a player doubled the frame rate or swapped a controller for a keyboard.",
    link: 'Inside the recomp'
  },
  'movement-simulation': {
    title: ['Movement', 'Simulation'], kind: 'ghost', note: "I tested Unity’s AI assistant with a game about learning a room you can’t see. You control the bot. Your first collision finds a wall, and the ghost of that run gives you a landmark on the next attempt.",
    link: 'Inside the experiment'
  }
};

function film(p, poster, files) {
  if (!files.has(p.slug)) return `<img class="scene-film" loading="lazy" decoding="async" src="${poster}" alt="">`;
  return `<video class="scene-film" data-film="${gameplayFilm(p.slug,'',true)}" muted playsinline loop preload="none" poster="${poster}" aria-hidden="true"></video>`;
}

function gameBoard() {
  const cells = ['', 'Ionia', 'Noxus', 'Demacia', 'Top', 'Irelia', '', '', 'Mid', 'Ahri', 'Swain', '', 'Support', 'Karma', '', 'Lux'];
  return '<div class="board-demo">' + cells.map((v,i) =>
    i < 4 || i % 4 === 0 ? '<small>'+v+'</small>' : '<i class="'+(v ? ([5,9,13].includes(i)?'win':'rival'):'')+'" style="--step:'+({5:0,10:1,9:2,15:3,13:4}[i]||0)+'"><span>'+v+'</span></i>'
  ).join('') + '</div>';
}

function stageMedia(p, poster, files) {
  switch (p.slug) {
    case 'movement-shooter':
    case 'feellab': {
      const boss=p.slug==='movement-shooter', model=boss?'movement-boss':'feellab-car';
      return film(p,poster,files) + `<figure class="cutaway"><canvas data-scroll-model="media/${model}.json" data-subject="${boss?'boss':'car'}" style="background-image:url(media/${model}.webp)"></canvas><figcaption>${boss?'Boss assembly · 64 parts':'Test vehicle · Unity mesh'}</figcaption></figure>`;
    }
    case 'scarab':
      return scarabPortrait('');
    case 'tikitakalol':
      return '<img class="scene-film splash" loading="lazy" decoding="async" src="media/tikitakalol-gallery.webp" alt="">' + gameBoard();
    case 'proxileague':
      return voiceLab();
    case 'asuras-wrath':
      return '<picture class="recomp-portrait"><source media="(max-width:740px) and (orientation:portrait)" srcset="media/asura-portrait.webp"><img class="scene-film" src="media/asura-native.webp" width="1920" height="911" loading="lazy" decoding="async" alt=""></picture>' +
        (files.has(p.slug) ? `<video class="scene-film recomp-film" data-film="${gameplayFilm(p.slug,'',true)}" muted playsinline loop preload="none" aria-hidden="true"></video>` : '');
    case 'movement-simulation':
      return levelLab();
    case 'vampire-survive-together':
      return coopArena(poster,film(p,poster,files));
    default:
      return film(p,poster,files);
  }
}

function scene(p, index, total, escape, getPoster, files) {
  const item=chapters[p.slug], number=String(index+1).padStart(2,'0');
  const route='projects/'+p.slug+'/';
  const action=p.slug==='asuras-wrath'
    ? `<a class="scene-action" data-open-comparison href="${route}#comparison">Compare the renders<i aria-hidden="true">↔</i></a>`
    : p.action ? `<a class="scene-action" href="${escape(p.action[1])}">${escape(p.action[0])}<i aria-hidden="true">↗</i></a>` : '';
  const focus=p.slug==='movement-shooter' ? '<a class="minor-link" data-flight-open href="projects/movement-shooter/#boss">Try the twin grapple<i aria-hidden="true">↗</i></a>' : '';
  const coop=p.slug==='vampire-survive-together';
  const lab=item.kind==='tracking'||item.kind==='ghost';
  const controls=coop ? '<div class="coop-controls" hidden role="group" aria-label="Explore the co-op prototype"><button type="button" data-coop-pulse>Fire tether</button><button type="button" data-coop-cameras aria-pressed="false">Both cameras</button><span class="sr-only" role="status"></span></div>' : '';
  return `<article id="scene-${p.slug}" class="chapter chapter-${item.kind}" data-chapter data-title="${escape(p.title)}" aria-labelledby="title-${p.slug}">
    <div class="chapter-frame">
      <div class="chapter-stage"${lab?'':' aria-hidden="true"'}>${stageMedia(p,getPoster(p,''),files)}</div><div class="chapter-scrim"></div>
      <div class="chapter-layout">
        <div class="chapter-heading"><p class="frame-id"><span>${number} / ${String(total).padStart(2,'0')}</span>${escape(p.format)}</p>
        <h2 id="title-${p.slug}" style="view-transition-name:title-${p.slug}" aria-label="${escape(p.title)}">${item.title.map(line=>'<span>'+escape(line)+'</span>').join('')}</h2></div>
        <div class="chapter-note"><p>${escape(item.note)}</p><div class="scene-links">${action}<a class="${action?'minor-link':'scene-action'}" href="${route}">${escape(item.link)}<i aria-hidden="true">↗</i></a>${focus}</div></div>
      </div>${controls}
    </div>
  </article>`;
}

function flight(projects, escape, thumbnail) {
  const gates = projects.map(p => `<button class="flight-gate" type="button" data-route="projects/${p.slug}/" data-name="${escape(p.title)}" aria-pressed="false"><img loading="lazy" src="${thumbnail(p)}" alt=""><span>${escape(p.title)}</span></button>`).join('');
  return `<dialog class="flight-dialog" id="grapple" aria-labelledby="flight-title">
    <header><div><h2 id="flight-title">Twin grapple</h2><p>Hook one or two projects. Tap the field or press F to fire and build tension. Drag back and let go to fling, or press Space to release both hooks. Arrows steer.</p></div><button class="flight-close" type="button" aria-label="Close twin grapple">×</button></header>
    <div class="flight-board" role="group" aria-label="Project anchors"><canvas aria-hidden="true"></canvas><div class="flight-gates">${gates}</div><img class="flight-dragon" draggable="false" src="media/omar-dragon.webp" width="32" height="32" alt=""><label class="rig-tension">Tension <meter min="0" max="100" value="0"></meter><span data-tension-value aria-hidden="true">0%</span></label></div>
    <div class="rig-controls"><div role="group" aria-label="Active hook"><button type="button" data-hook="0" aria-pressed="true">Left hook</button><button type="button" data-hook="1" aria-pressed="false">Right hook</button></div><button type="button" data-release aria-keyshortcuts="Space R" disabled>Release</button><a data-flight-destination role="link" aria-disabled="true" tabindex="-1"><span>Nearest project ↗</span><small data-flight-target></small></a></div>
    <div class="rig-readout"><span role="status" data-flight-status>Choose your first anchor.</span><small data-flight-count>0 of ${projects.length} reached</small></div>
  </dialog>`;
}

export function gallery(projects, escape, getPoster, filmProjects, reelLink) {
  const files=new Set(filmProjects.map(p=>p.slug));
  const thumbnail=p=>p.slug==='tikitakalol' ? 'media/tikitakalol-crest.webp' : p.slug==='asuras-wrath' ? 'media/asura-portrait.webp' : getPoster(p,'');
  const crest=['movement-shooter','scarab','tikitakalol','feellab'].map(slug=>{
    const poster=thumbnail(projects.find(p=>p.slug===slug));
    return `<img src="${poster}" alt="" decoding="async" width="360" height="360">`;
  }).join('');
  const options=projects.map(p=>`<li><a href="#scene-${p.slug}">${escape(p.title)}</a></li>`).join('');
  const play=projects.filter(p=>p.action).map(p=>`<a href="${escape(p.action[1])}">${escape(p.title)} <span aria-hidden="true">↗</span></a>`).join('');
  return `<section class="prologue" aria-labelledby="name"><div class="prologue-pin">
      <div class="arcade-wall" aria-hidden="true"></div><canvas class="prologue-light" aria-hidden="true"></canvas>
      <div class="crest-stage" data-ident><div class="crest-orbit" aria-hidden="true"></div>
      <div class="crest-reel" aria-hidden="true">${crest}</div>
      ${logoMark('',true)}</div>
      <div class="prologue-copy"><p class="byline">Game developer <span></span> Copenhagen</p>
      <h1 id="name"><span>Omar</span> <span>Alhassan</span></h1>
      <p class="prologue-intro">I make games.</p>
      <div class="opening-actions"><a class="show-link" href="#projects">Explore my projects <i aria-hidden="true">↓</i></a>${reelLink}</div></div>
      <div class="hero-baseline"><button type="button" class="motion-control" data-motion aria-pressed="false" hidden>Pause motion</button><a href="#projects">Scroll to explore <b aria-hidden="true">↓</b></a></div>
    </div></section>
    <section class="sequence" id="projects" aria-label="Project showcase">
      <nav class="chapter-nav" aria-label="Showcase navigation"><div class="chapter-nav-inner">
        <details class="chapter-index"><summary>Project index</summary><ol>${options}</ol></details>
        <span class="now-showing" aria-hidden="true"><b data-progress-number>01</b><i>/</i> ${String(projects.length).padStart(2,'0')} <strong data-progress-title>${escape(projects[0].title)}</strong></span>
        <button type="button" class="motion-control" data-motion aria-pressed="false" hidden>Pause motion</button></div>
        <div class="sequence-meter" aria-hidden="true"><i></i></div></nav>
      <aside class="play-shortcuts" id="play" aria-label="Play or download a game"><div><strong>Play a game</strong>${play}<a href="#projects" data-close-play>Back to showcase ↓</a></div></aside>
      ${projects.map((p,i)=>scene(p,i,projects.length,escape,getPoster,files)).join('')}
    </section>
    ${flight(projects,escape,thumbnail)}
    ${renderDialog()}
    <aside class="afterword"><div class="afterword-inner">
      <img loading="lazy" class="cabinet-photo" src="media/galaxy-cabinet.webp" alt="The GALAXY arcade cabinet my team built.">
      <div><p class="byline">Before university</p><h2>Behind<br>the games</h2>
      <p>We built a cabinet for our multiplayer shooter GALAXY. My devlog also follows a plywood cabinet from its first drawings and a Unity game played with a steering wheel.</p><a class="show-link" href="about/">From the devlog <i aria-hidden="true">↗</i></a><div class="archive-jumps"><a href="about/#workshop">Cabinet drawings</a><a href="about/#frog-driver">Frog Driver</a></div></div>
    </div></aside>`;
}
