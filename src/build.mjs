import { scarabExhibit, gameplayFilm, coopCues, juggleExhibit } from './exhibits.mjs';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { projects, gameURL, github } from './projects.mjs';

import { aboutBody, retrospectiveURL } from './about.mjs';
import { gallery } from './gallery.mjs';
import {voiceLab,levelLab,detectorStudy} from './systems.mjs';
import {renderStudy} from './render-study.mjs';
const checkout = fileURLToPath(new URL('../',import.meta.url));
const dist = existsSync(path.join(checkout,'media')) ? checkout : path.join(checkout,'dist');
const origin = (process.env.PORTFOLIO_URL || 'https://omar-alhassan-games.omaralhassan90-d2a.workers.dev').replace(/\/$/,'');
const escape = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const homeTitle = 'Omar Alhassan — Games & interactive work';
const homeIntro = 'Game developer in Copenhagen. A collection of playable games, movement prototypes, and experiments in how things feel.';
const imageExists = filename => existsSync(path.join(dist, 'media', filename));
const locationFor = p => 'projects/' + p.slug + '/';
const section = (name, body) => '<section class="story-section"><h2>' + name + '</h2><p>' + body + '</p></section>';

function frame({title, description, prefix, route, active, body, shareImage='arcade.jpg'}) {
  const labCase=route==='projects/proxileague/'||route==='projects/movement-simulation/';
  const coopCase=route==='projects/vampire-survive-together/';
  const renderAssets=route===''||route==='projects/asuras-wrath/'
    ? `<link rel="stylesheet" href="${prefix}render-study.css"><script type="module" src="${prefix}render-study.js"></script>` : '';
  const nav = (label, href, key) => '<a href="'+href+'"'+(key===active?' aria-current="page"':'')+'>'+label+'</a>';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title><meta name="description" content="${escape(description)}"><meta name="theme-color" content="#301347">
<link rel="canonical" href="${origin}/${route}"><meta property="og:type" content="website"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:image" content="${origin}/media/${shareImage}"><meta property="og:url" content="${origin}/${route}">
<link rel="icon" type="image/webp" href="${prefix}media/omar-dragon.webp"><link rel="preload" href="${prefix}fonts/headline.ttf" as="font" type="font/ttf" crossorigin><link rel="stylesheet" href="${prefix}style.css"><link rel="stylesheet" href="${prefix}cinema.css"><link rel="stylesheet" href="${prefix}sequence.css">${renderAssets}
<link rel="stylesheet" href="${prefix}exhibits.css">${route===''||coopCase?`<link rel="stylesheet" href="${prefix}coop.css">`:''}${coopCase?`<script type="module" src="${prefix}juggle.js"></script>`:''}${labCase||route===''?`<link rel="stylesheet" href="${prefix}systems.css">`:''}${labCase?`<script type="module" src="${prefix}systems.js"></script>`:''}<script type="module" src="${prefix}ui.js"></script><script type="module" src="${prefix}cinema.js"></script></head><body>
<a class="skip" href="#main">Skip to content</a>
<header class="mast"><div class="wrap mast-inner"><a class="identity" href="${prefix}" aria-label="Omar Alhassan home"><img class="brand-mark" src="${prefix}media/omar-dragon.webp" width="40" height="40" alt=""><span class="identity-name">Omar Alhassan</span></a>
<nav aria-label="Main">${nav('Projects',prefix+'#projects','projects')}${nav('Play',prefix+'#play','play')}${nav('About',prefix+'about/','about')}</nav>
<a class="git-link" href="${github}">GitHub</a></div></header>
<main id="main">${body}</main>
<footer><div class="wrap foot"><a class="identity" href="${prefix}"><img class="brand-mark" src="${prefix}media/omar-dragon.webp" width="40" height="40" alt=""> Omar Alhassan</a><div><a href="${prefix}about/">About</a><a href="${github}">GitHub</a><a href="${prefix}credits/">Credits</a></div></div></footer>
</body></html>`;
}

function artwork(p, prefix, mode='cover') {
  const media=prefix+'media/';
  const external=p.cover.startsWith('https://');
  const has=external||imageExists(p.cover);
  const img = has ? `<img class="poster-img" src="${external?p.cover:media+p.cover}" alt="${escape(p.alt)}" ${mode==='hero'?'fetchpriority="high"':'loading="lazy"'} decoding="async">` : '';

  const typeTreatment = !has ? `<span aria-hidden="true" class="type-cover">${escape(p.title)}</span>` : '';
  return `<div class="poster poster-${p.art} ${has?'':'type-only'}" style="--project:${p.color};view-transition-name:poster-${p.slug}">${img}${typeTreatment}</div>`;
}

function write(route, html) {
  const folder=path.join(dist,route);
  mkdirSync(folder,{recursive:true});
  writeFileSync(path.join(folder,'index.html'),html);
}
const sequenceOrder = ['movement-shooter','scarab','tikitakalol','feellab','vampire-survive-together','sonic-lost-runners','asuras-wrath','proxileague','movement-simulation'];
const sequence = sequenceOrder.map(slug => projects.find(project => project.slug === slug));
const filmProjects=sequence.filter(p=>imageExists(p.slug+'.mp4'));
function portraitClip(slug,prefix='') {
  if(slug!=='vampire-survive-together')return '';
  return ` data-portrait-clip="${gameplayFilm('vampire-duo-portrait',prefix)}" data-portrait-poster="${prefix}media/vampire-duo-portrait.webp"`;
}
function filmPoster(project, prefix) {
  const still = project.slug + '-still.webp';
  if (imageExists(still)) return prefix + 'media/' + still;
  return project.cover.startsWith('https://') ? project.cover : prefix + 'media/' + project.cover;
}
const clipDescriptions = {
  'asuras-wrath': 'In Episode 1 I fly through the orbital battle, lock onto enemies and hit the timed strike. Recorded in the native PC port.',
  'movement-shooter': 'I grapple between the towers, fire at a target below me, then switch weapons on the move.',
  'feellab': 'The red test car slides around a left-hand bend, straightens up, then drifts into the next turn.',
  'vampire-survive-together': 'Follow the tether from either player’s camera. In the last exchange, individual hits appear in red while the white damage total climbs past 1,000.',
  'sonic-lost-runners': 'Sonic jumps between walls and races past the red obstacles above the islands.'
};
const reelLink=filmProjects.length?`<a class="reel-link" data-open-reel href="${locationFor(filmProjects[0])}#gameplay"><span class="reel-play-icon" aria-hidden="true"></span>Watch highlights</a>`:'';
const reelTracks=filmProjects.map((p,i)=>
  `<button type="button" data-clip="${gameplayFilm(p.slug)}"${portraitClip(p.slug)} data-poster="${filmPoster(p,'')}" aria-pressed="${i===0}">${escape(p.title)}</button>`
).join('');
const reel=filmProjects.length?`<dialog class="reel-dialog" aria-labelledby="reel-title"><header><h2 id="reel-title">Gameplay highlights</h2><button class="reel-close" type="button" aria-label="Close highlights">×</button></header><video playsinline controls muted preload="none" poster="${filmPoster(filmProjects[0],'')}"></video><div class="reel-track" role="group" aria-label="Choose a project">${reelTracks}</div></dialog>`:'';
const homeBody = gallery(sequence, escape, filmPoster, filmProjects, reelLink) + reel;
write('',frame({title: homeTitle, description: homeIntro, prefix:'./', route:'', active:'projects', body:homeBody}));

function special(p) {
  if(p.slug==='vampire-survive-together')return juggleExhibit('../../');
  if(p.slug==='proxileague') return detectorStudy('../../');
  if(p.module==='realms') return `<section class="exhibit"><h2>Scarab in motion</h2><div class="trailer-shell"><div class="trailer-cover"><img src="../../media/scarab-day.webp" alt=""><img class="trailer-flower" src="../../media/scarab-flower.webp" alt=""><a class="trailer-play" data-scarab-video href="https://www.youtube.com/watch?v=BOE7a6gGEw4" aria-label="Watch Scarab on YouTube"><span aria-hidden="true">▶</span> Watch Scarab</a></div></div><p class="caption"><a class="text-link" href="https://www.youtube.com/watch?v=BOE7a6gGEw4">Open video on YouTube</a></p></section>`;
  if(p.module==='car'||p.module==='course') {
    const model=p.module==='car'?'feellab-car':'movement-course';
    return `<section class="exhibit"><h2>${p.module==='car'?'Inspect the test car':'Explore the course'}</h2><div class="model-frame"><canvas data-model="../../media/${model}.json" data-subject="${p.module}" data-fallback="../../media/${model}.webp" style="background:center/contain no-repeat url(../../media/${model}.webp)" aria-label="Rotatable view of the original Unity ${p.module==='car'?'car':'course'} geometry"></canvas></div><div class="exhibit-toolbar"><label for="orbit">Rotate model</label><input id="orbit" disabled data-rotation aria-label="Model rotation" type="range" min="0" max="360" value="${p.module==='car'?330:56}"></div></section>`;
  }
  if(p.module==='tiki') return `<section class="exhibit sample-board"><div><p class="eyebrow"><i></i> A sample square</p><h2>Ionia × Support</h2><p>Which champion fits both? Try a square, then launch the full game.</p></div><div class="sample-choices" role="group" aria-label="Pick a champion"><button data-answer="false">Garen</button><button data-answer="true">Karma</button><button data-answer="false">Ashe</button></div><p class="sample-feedback" role="status"></p></section>`;
  return '';
}

function gameplayExhibit(project) {
  const name = project.slug;
  const hasVideo = imageExists(name + '.mp4');
  const hasStill = imageExists(name + '-still.webp');
  if (!hasVideo && !hasStill) return '';
  const poster = filmPoster(project, '../../');
  const title = hasVideo ? 'Gameplay highlights' : 'In game';
  let picture = hasVideo
    ? `<video controls muted playsinline preload="none" poster="${poster}" aria-label="${escape(project.title)} gameplay highlight"><source src="${gameplayFilm(name,'../../')}" type="video/mp4"></video>`
    : `<img class="gameplay-still" loading="lazy" src="${poster}" width="960" height="540" alt="${escape(stillCaptions[name] || project.summary)}">`;
  const caption = hasVideo ? clipDescriptions[name] : stillCaptions[name];
  if(hasVideo && name==='vampire-survive-together'){
    picture = `<video controls muted playsinline preload="none" poster="${poster}"${portraitClip(name,'../../')} aria-label="Both player cameras in Vampire Survive Together">
      <source media="(max-width:740px) and (orientation:portrait)" src="${gameplayFilm('vampire-duo-portrait','../../')}" type="video/mp4">
      <source src="${gameplayFilm(name,'../../')}" type="video/mp4">
    </video>`;
  }
  let cues='';
  if(hasVideo && name==='vampire-survive-together'){
    cues=`<div class="film-cues" aria-label="Jump to a gameplay moment" role="group" hidden><button type="button" data-film-cue="${coopCues.tether}">Player tether</button><button type="button" data-film-cue="${coopCues.damage}">Damage numbers</button></div>`;
  }
  return `<section class="exhibit" id="gameplay"><h2>${title}</h2>${picture}${cues}<p class="caption">${escape(caption || project.summary)}</p></section>`;
}
const stillCaptions = {
  'movement-shooter': 'A grapple line stretches across the neon test arena during an airborne run.',
  'feellab': 'The red test car slides around a left-hand bend on the city course.',
  'vampire-survive-together': 'Two players’ attacks land in the middle of a wave.',
  'sonic-lost-runners': 'Sonic threads between obstacles on the elevated track.'
};

const bossExhibit = `<section class="exhibit boss-exhibit" id="boss">
  <h2>Inside the boss</h2>
  <div class="model-frame boss-frame"><canvas data-model="../../media/movement-boss.json" data-subject="boss" data-fallback="../../media/movement-boss.webp" style="background:center/contain no-repeat url(../../media/movement-boss.webp)" aria-label="Interactive model of the giant robot from Omar’s Unity scene"></canvas></div>
  <div class="boss-controls">
    <label>Rotate<input disabled data-rotation type="range" min="0" max="360" value="326"></label>
    <label>Explode view<input disabled data-explode type="range" min="0" max="100" value="0"></label>
    <button type="button" disabled data-weak-points aria-pressed="false">Highlight weak points</button>
  </div>
  <p class="caption">Drag to orbit the 64-part robot. Pull it apart to find the six targets on its head, chest, shoulders, and knees.</p>
  <details class="boss-film"><summary>Watch the turntable</summary><video controls playsinline loop muted preload="none" poster="../../media/movement-boss.webp" src="../../media/movement-boss.webm"></video></details>
</section>`;

for(const p of projects) {
  const other=projects[(projects.indexOf(p)+1)%projects.length];
  const playable=p.action ? `<a class="primary" href="${p.action[1]}">${escape(p.action[0])}</a>`:'';
  const headerAction=playable || (p.slug==='vampire-survive-together' ? '<a class="primary" data-juggle-link hidden href="#juggle">Try Juggle Ball ↓</a>' : '');
  const studio = p.slug==='movement-shooter' ? bossExhibit : p.slug==='feellab' ? '<section class="exhibit"><h2>Countersteer telemetry</h2><a href="../../media/feellab-drift-evidence.webp"><img loading="lazy" src="../../media/feellab-drift-evidence.webp" alt="Three recorded countersteers, comparing the steering input with the rate the car turns"></a><p class="caption">Read each example from the bottom up. The stick input is below. Above it, the three traces show how quickly the nose changes direction after the driver countersteers.</p></section>' : '';
  const clip = gameplayExhibit(p);
  const isVoice=p.slug==='proxileague',isLevel=p.slug==='movement-simulation';
  const isRecomp=p.slug==='asuras-wrath';
  const heroArt=isRecomp?renderStudy('../../'):isVoice?voiceLab('../../'):isLevel?levelLab('../../'):p.slug==='scarab'?scarabExhibit('../../'):artwork(p,'../../','hero');
  const heroCaption=isVoice?'You listen from Anivia, facing the top of the map. Turn on Test sound and move Samira around her. Stack the portraits to hear how her last known position keeps her in the conversation.':isLevel?'A sonar pulse outlines the wall you hit. The second ghost adds a checkered trail along the wall. By the third iteration, LiDAR can pick out surfaces ahead of you. Race the ghosts to see all six simulated runs together on my Unity level.':'';
  const story=`<article class="detail${isRecomp?' recomp-case':''}" style="--project:${p.color}"><div class="wrap"><a class="back" href="../../#scene-${p.slug}">Back to the showcase</a><header class="detail-head"><div><p class="eyebrow"><i></i> ${escape(p.category)} <span>/</span> ${escape(p.format)}</p><h1 style="view-transition-name:title-${p.slug}">${escape(p.title)}</h1><p>${escape(p.summary)}</p></div>${headerAction}</header><div class="detail-art${isVoice?' voice-detail':isLevel?' level-detail':isRecomp?' render-detail':''}">${heroArt}</div>${heroCaption?`<p class="field-caption">${escape(heroCaption)}</p>`:''}
  <div class="story-grid"><aside class="facts"><dl><dt>Contribution</dt><dd>${escape(p.role)}</dd><dt>Built with</dt><dd>${escape(p.tools)}</dd><dt>Project</dt><dd>${escape(p.context)}</dd></dl>${p.extra?'<a class="text-link" href="'+p.extra[1]+'">'+escape(p.extra[0])+'</a>':''}</aside><div class="story"><p class="story-intro">${escape(p.intro)}</p>${clip}${section(escape(p.sections[0][0]),escape(p.sections[0][1]))}${studio}${special(p)}${p.sections.slice(1).map(([name,body])=>section(escape(name),escape(body))).join('')}${playable}</div></div><div class="next"><span>Next project</span><a href="../../${locationFor(other)}">${escape(other.title)}</a></div></div></article>`;
  write(locationFor(p),frame({title:p.title+' — Omar Alhassan',description:p.summary,prefix:'../../',route:locationFor(p),active:'projects',body:story,shareImage:imageExists(p.cover)?p.cover:'arcade.jpg'}));
}
write('about/',frame({title:'About – Omar Alhassan',description:'Explore Omar’s game design archive, from the GALAXY cabinet to a racing wheel that steers a frog.',route:'about/',prefix:'../',active:'about',shareImage:'galaxy-cabinet.webp',body:aboutBody}));
write('credits/',frame({title:'Credits — Omar Alhassan',description:'Project and photography credits.',route:'credits/',prefix:'../',active:'',body:`<div class="wrap editorial"><p class="eyebrow"><i></i> Portfolio</p><h1>Credits<span>.</span></h1><div class="credit-list">
<p><b>Dragon mark and early project archive</b><a href="${retrospectiveURL}">Omar Alhassan on Almost Pro Gamer</a></p>
<p><b>Homepage arcade photograph</b><a href="https://unsplash.com/photos/m3hn2Kn5Bns">Carl Raw on Unsplash</a></p>
<p><b>Asura’s Wrath</b>Original game by CyberConnect2 and Capcom. Omar’s PC port builds on <a href="https://github.com/PauloUbirajara/asuras-wrath-recomp">Paulo Ubirajara’s recompilation</a> and <a href="https://github.com/rexglue/rexglue-sdk">ReXGlue</a>. Native comparison footage was captured in the Windows release 2026.11.01.1627. Xbox 360 footage was played by PillsOfDeath for <a href="https://longplays.org/">World of Longplays</a>. <a href="https://www.youtube.com/watch?v=zJBL8kkg1zY">Original recording on the World of Longplays channel ↗</a></p>
<p><b>Scarab</b><a href="https://venelyx.itch.io/scarab">The 2019 Scarab jam team</a></p><p><b>Sonic Lost Runners</b>Code by Omar Alhassan. Sonic characters and assets belong to Sega.</p><p><b>TikiTakaLoL and ProxiLeague</b>Fan projects. League of Legends, its characters and game artwork belong to Riot Games.</p><p><b>Unity project exhibits</b>Project visuals, model geometry and validation output from the original projects.</p><p><b>Typography</b><a href="../fonts/OFL.txt">Barlow Condensed · SIL Open Font License</a></p></div></div>`}));
writeFileSync(path.join(dist,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['','about/',...projects.map(locationFor)].map(s=>'<url><loc>'+origin+'/'+s+'</loc></url>').join('')+'</urlset>');
