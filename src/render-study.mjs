// The first two shots come from dof_vs_xbox360.png in the project notes.
// The three shadow crops come from the same replay in shadow_filter_fixed.png.
const shots = [
  {
    key: 'garden', title: 'Garden', width: 584, height: 280,
    alt: 'Asura and two figures in a sunlit garden, with trees behind them.',
    versions: [['xbox', 'Xbox 360'], ['emulated', 'Emulated GPU'], ['native', 'Native PC']],
    caption: 'Watch the leaves behind the characters. The emulated GPU keeps them unusually sharp. The native renderer restores the depth of field visible in the Xbox 360 recording.',
    source: 'https://www.youtube.com/watch?v=zobFYGkU9F0&t=177s'
  },
  {
    key: 'steps', title: 'Palace steps', width: 584, height: 280,
    alt: 'An ornate bronze vessel in focus in front of a flight of stone steps.',
    versions: [['emulated', 'Emulated GPU'], ['early', 'Early native build'], ['native', 'Revised native build']],
    caption: 'Follow a stair edge behind the bronze vessel. An early native build softened it too much. Tuning the depth-of-field filter brought the edge back while keeping the camera focused on the vessel.'
  },
  {
    key: 'shadow', title: 'Cast shadow', width: 468, height: 224,
    alt: 'A close-up of the shadow cast by Asura’s hair on Durga’s shoulder.',
    versions: [['1x', '1× shadows'], ['4x-before', '4× before the fix'], ['4x-fixed', '4× after the fix']],
    caption: 'Look at the tips of Asura’s hair in the shadow on Durga’s shoulder. Raising the shadow resolution alone barely changed them. Once the filter sampled the larger shadow map correctly, each spike cast its own silhouette.'
  }
];

export function renderStudy(prefix, inDialog = false) {
  const sceneButtons = shots.map(({key, title}, index) =>
    `<button type="button" data-render-pick="${key}" aria-controls="shot-${key}" aria-pressed="${index === 0}">${title}</button>`
  ).join('');
  const figures = shots.map((shot, index) => {
    const layers = shot.versions.map(([file], layer) =>
      `<img class="render-layer layer-${layer}" src="${prefix}media/asura-${shot.key}-${file}.webp" width="${shot.width}" height="${shot.height}" alt="${layer === 2 ? shot.alt : ''}" draggable="false" loading="lazy" decoding="async">`
    ).join('');
    const dividers = [0, 1].map(edge =>
      `<div class="render-divider divider-${edge}" data-divider="${edge}" role="slider" tabindex="0" aria-label="${shot.versions[edge][1]} and ${shot.versions[edge + 1][1]} divider" aria-orientation="horizontal" aria-valuemin="${edge === 0 ? 0 : 33}" aria-valuemax="${edge === 0 ? 67 : 100}" aria-valuenow="${edge === 0 ? 33 : 67}" hidden><span class="divider-grip" aria-hidden="true"></span></div>`
    ).join('');
    return `<figure class="render-shot" id="shot-${shot.key}" data-render-shot="${shot.key}"${index ? ' hidden' : ''}>
      <div class="render-window" role="group" aria-label="${shot.title} comparison" aria-describedby="render-hint">${layers}${dividers}</div>
      <figcaption><ol class="render-legend" aria-label="Versions from left to right">${shot.versions.map(([,label]) => '<li>' + label + '</li>').join('')}</ol>
      <p>${shot.caption}${shot.source ? ` <a href="${shot.source}">Xbox 360 reference footage ↗</a>` : ''}</p></figcaption>
    </figure>`;
  }).join('');
  return `<section class="render-study" data-render-study id="comparison" aria-labelledby="render-title">
    <div class="render-toolbar"><div><h2 id="render-title">Compare the renders</h2><p id="render-hint">Read each shot from left to right.</p></div>
    ${inDialog ? '<button class="render-close" type="button" data-render-close aria-label="Close frame comparison">×</button>' : ''}</div>
    <div class="render-picker" role="group" aria-label="Comparison scene" hidden>${sceneButtons}</div>
    ${figures}
  </section>`;
}

export function renderDialog() {
  return `<dialog class="render-dialog" aria-label="Asura’s Wrath frame comparison"><template>${renderStudy('', true)}</template></dialog>`;
}
