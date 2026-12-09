export function gallery(projects, escape, getPoster, reelLink) {
  const first = projects[0];
  const layers = projects.map((project, index) => {
    const cover = getPoster(project, '');
    const beetle = project.slug === 'scarab' ? '<img class="gallery-beetle" src="media/scarab-beetle.webp" alt="">' : '';
    return `<div class="gallery-screen" data-screen data-title="${escape(project.title)}" data-format="${escape(project.format)}"
      data-route="projects/${project.slug}/" data-accent="${project.color}" aria-hidden="true"
      style="--screen-accent:${project.color}" ${index ? '' : 'data-front'}>
      <img class="gallery-art" src="${cover}" alt="" decoding="async" ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>
      ${beetle}<span class="screen-glass"></span>
    </div>`;
  }).join('');
  const dots = projects.map((p, index) => `<button type="button" class="gallery-dot" data-project-index="${index}" aria-label="Show ${escape(p.title)}" aria-pressed="${index === 0}"><span></span></button>`).join('');
  const gates = projects.map(p => `<button class="flight-gate" type="button" data-route="projects/${p.slug}/" data-name="${escape(p.title)}" aria-label="Grapple to ${escape(p.title)}"><img loading="lazy" src="${getPoster(p,'')}" alt=""><span>${escape(p.title)}</span></button>`).join('');
  return `<section class="experience" aria-labelledby="name">
    <div class="experience-pin">
      <div class="experience-image"></div><canvas class="light-field" aria-hidden="true"></canvas>
      <div class="experience-wrap">
        <div class="experience-copy">
          <p class="eyebrow"><i></i> Game developer <span>/</span> Copenhagen</p>
          <h1 id="name"><span class="name-line"><b>Omar</b></span><span class="name-line"><b>Alhassan<em>.</em></b></span></h1>
          <p class="experience-intro">I build games about movement, competition,<br class="wide-break"> and playing together.</p>
          <div class="hero-actions"><a class="primary" data-flight-open href="#projects">Play the archive</a><a class="reel-link" href="#projects"><span aria-hidden="true">↓</span> Browse projects</a>${reelLink}</div>
        </div>
        <div class="gallery-console" role="region" aria-label="Interactive project gallery" aria-roledescription="carousel">
          <div class="gallery-space" tabindex="0" aria-label="Project gallery. Drag or use the left and right arrow keys.">
            <div class="gallery-orbit">${layers}</div><a class="gallery-hit" tabindex="-1" aria-label="Explore ${escape(first.title)}" href="projects/${first.slug}/"></a>
          </div>
          <div class="gallery-caption">
            <div aria-live="polite" aria-atomic="true"><p class="gallery-format">${escape(first.format)}</p><a class="gallery-title" href="projects/${first.slug}/"><span>${escape(first.title)}</span><i aria-hidden="true">↗</i></a></div>
            <div class="gallery-controls"><button type="button" data-step="-1" aria-label="Previous project">←</button><button type="button" data-step="1" aria-label="Next project">→</button></div>
          </div>
          <div class="gallery-track" aria-label="Select a project">${dots}</div>
        </div>
      </div>
      <a class="scroll-cue" href="#projects" aria-label="Scroll to the project archive"><span aria-hidden="true"></span>Project archive</a>
    </div>
  </section>
  <dialog class="flight-dialog" id="grapple" aria-labelledby="flight-title">
    <header><div><h2 id="flight-title">Grapple the archive<span>.</span></h2><p>Tap a project to fire the grapple. Use the arrow keys to steer.</p></div><button class="flight-close" type="button" aria-label="Close playable archive">×</button></header>
    <div class="flight-board" role="group" aria-label="Project map">
      <canvas aria-hidden="true"></canvas>
      <div class="flight-gates">${gates}</div><img class="flight-dragon" src="media/omar-dragon.webp" width="32" height="32" alt="">
    </div>
    <footer><div aria-live="polite"><small data-flight-count>0 of 8 reached</small><strong data-flight-name>Choose a project</strong></div><div class="flight-actions"><button type="button" data-release disabled>Release</button><a data-flight-destination class="primary" href="#projects" hidden>Open project</a></div></footer>
  </dialog>`;
}
