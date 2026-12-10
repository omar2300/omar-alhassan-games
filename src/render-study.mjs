export function renderStudy(prefix, inDialog = false) {
  const media = prefix + 'media/';
  return `<section class="render-study" data-render-study id="comparison" aria-labelledby="render-title">
    <div class="render-toolbar"><div><h2 id="render-title">Xbox 360 to native PC</h2><p id="render-hint">The same Episode 2 shots, from two builds of the game.</p></div>
    ${inDialog ? '<button class="render-close" type="button" data-render-close aria-label="Close frame comparison">×</button>' : ''}</div>
    <figure class="render-shot">
      <div class="render-window" role="group" aria-label="Episode 2 render comparison" aria-describedby="render-hint">
        <img class="render-layer render-native" src="${media}asura-compare-pc.webp" width="960" height="480" loading="lazy" decoding="async" draggable="false" alt="An Episode 2 shot rendered by the native PC build.">
        <img class="render-layer render-original" src="${media}asura-compare-xbox.webp" width="960" height="480" loading="lazy" decoding="async" draggable="false" alt="">
        <video class="render-stream" data-compare-film="${media}asura-compare.mp4" preload="none" playsinline muted loop aria-hidden="true"></video>
        <canvas class="render-output" width="960" height="480" aria-hidden="true" hidden></canvas>
        <div class="render-divider" role="slider" tabindex="0" aria-label="Xbox 360 and native PC divider" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" hidden><span class="divider-grip" aria-hidden="true"></span></div>
      </div>
      <figcaption><div class="render-legend"><span>Xbox 360</span><span>Native PC <small>Max settings</small></span></div>
      <div class="render-transport" hidden><button type="button" class="render-play">Play comparison</button><span class="render-time" aria-hidden="true"></span><span class="render-feedback" role="status"></span></div>
      <p>I recorded the Windows release at its 5K render setting with 4× shadows and 16× texture filtering. The Xbox 360 footage was played by PillsOfDeath for <a href="https://longplays.org/">World of Longplays</a>. <a href="https://www.youtube.com/watch?v=zJBL8kkg1zY">Watch the Xbox recording ↗</a></p></figcaption>
    </figure>
  </section>`;
}

export function renderDialog() {
  return `<dialog class="render-dialog" aria-label="Asura’s Wrath render comparison"><template>${renderStudy('', true)}</template></dialog>`;
}
