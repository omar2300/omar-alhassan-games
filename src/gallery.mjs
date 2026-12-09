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
  return `<section class="experience" aria-labelledby="name">
    <div class="experience-pin">
      <div class="experience-image"></div><canvas class="light-field" aria-hidden="true"></canvas>
      <div class="experience-wrap">
        <div class="experience-copy">
          <p class="eyebrow"><i></i> Game developer <span>/</span> Copenhagen</p>
          <h1 id="name"><span class="name-line"><b>Omar</b></span><span class="name-line"><b>Alhassan<em>.</em></b></span></h1>
          <p class="experience-intro">I build games about movement, competition,<br class="wide-break"> and playing together.</p>
          <div class="hero-actions"><a class="primary" href="#projects">Explore my projects</a>${reelLink}</div>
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
  </section>`;
}
