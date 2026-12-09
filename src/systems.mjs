import {readFileSync} from 'node:fs';

const validation = JSON.parse(readFileSync(new URL('./detections.json',import.meta.url),'utf8'));

export function voiceLab(prefix='') {
  const media=prefix+'media/';
  return `<figure class="voice-lab field-lab" data-voice-lab aria-label="ProxiLeague spatial voice demonstration">
    <div class="voice-face">
      <div class="voice-views" hidden role="group" aria-label="ProxiLeague views">
        <button type="button" data-view="scan" aria-pressed="false"><img src="${media}proxileague-detections.webp" width="32" height="22" alt="">Detector scan</button>
        <button type="button" data-view="voice" aria-pressed="true"><i aria-hidden="true"></i>Voice map</button>
      </div>
      <div class="voice-map" data-voice-map style="--rift:url('${media}proxi-rift.webp')" aria-hidden="true">
        <div class="voice-radius"></div><div class="voice-near"></div><div class="voice-line"></div>
        <div class="voice-person talker"><img src="${media}proxi-samira.webp" width="56" height="56" alt=""><b>Samira</b></div>
        <div class="voice-person listener"><img src="${media}proxi-anivia.webp" width="56" height="56" alt=""><b>Anivia</b></div>
        <div class="tracker-scope"><img class="tracker-image" loading="lazy" decoding="async" src="${media}proxileague-detections.webp" alt=""><div class="scan-sweep"></div></div>
      </div>
      <div class="voice-signal"><span data-position-source>Samira’s voice</span><i aria-hidden="true"><em></em></i><strong data-signal>54%</strong></div>
      <div class="scan-signal" hidden><span>YOLO validation</span><strong>4 minimaps</strong></div>
    </div>
    <div class="scan-tools" hidden><label><span>Scan position</span><input type="range" min="0" max="100" step="1" value="0" aria-label="Scan the four validation maps" data-scan-at></label></div>
    <figcaption class="voice-tools" hidden>
      <label><span>Move Anivia</span><input type="range" min="-165" max="165" value="-65" step="1" data-ears aria-label="Move Anivia relative to Samira"></label>
      <div class="voice-buttons"><button class="field-button" type="button" data-stack aria-pressed="false">Stack icons</button><button class="field-button" type="button" data-audio-check aria-pressed="false">Test sound</button></div>
      <span class="sr-only" role="status"></span>
    </figcaption>
  </figure>`;
}

export function levelLab(prefix='') {
  const media=prefix+'media/';
  return `<figure class="level-lab field-lab" data-level-lab data-source="${media}simulation-course.json" aria-label="Interactive cutaway of the Movement Simulation level">
    <div class="level-screen">
      <img class="level-poster" src="${media}simulation.webp" width="1200" height="720" loading="lazy" alt="The Unity test corridor, obstacle and tree from above">
      <canvas data-level-render aria-hidden="true"></canvas>
      <div class="level-corners" aria-hidden="true"></div>
      <div class="level-state"><i></i><span data-phase-name>Level cutaway</span></div>
      <div class="ghost-key" hidden><span>Earlier ghosts</span><span>Winning run</span><strong data-ghost-result></strong></div>
    </div>
    <figcaption class="level-tools" hidden>
      <button type="button" class="field-button" data-level-play aria-pressed="false">Play reveal</button>
      <label><span class="sr-only">Explore the simulation stages</span><input type="range" min="0" max="1000" step="5" value="0" data-level-time aria-label="Explore the simulation stages"></label>
      <button type="button" class="field-button" data-ghost-replay>Race the ghosts</button>
    </figcaption>
  </figure>`;
}

export function detectorStudy(prefix) {
  const panels=validation.map((ex,i)=>{
    const boxes=ex.rows.map(([name,score,x,y,w,h])=>`<i style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" title="${name}"></i>`).join('');
    const scores=ex.rows.map(([name,score])=>`<li><span>${name}</span><b>${score===100?'&gt;99':score}%</b></li>`).join('');
    const finding=i===0?'Seven champions share this patch of map. Six have a new detection. Bard’s portrait is covered. If he was last seen with this group, his voice stays within earshot while the portraits overlap.':'All five portraits have a corresponding detection, including Anivia and Samira.';
    return `<div class="detection-panel" data-sample="${i}"${i?' hidden':''}>
      <div class="detection-image"><img src="${prefix}media/proxi-${ex.source}.webp" width="520" height="520" alt="${ex.label} from a held-out synthetic minimap"><div class="detection-boxes" aria-hidden="true">${boxes}</div></div>
      <div class="detection-results"><p>Model confidence</p><ul>${scores}</ul><p class="detection-finding">${finding}</p></div>
    </div>`;
  }).join('');
  return `<section class="exhibit detector-study" id="detections" data-detector><h2>What YOLO actually saw</h2>
    <p>These are two held-out images from my dataset. The boxes come from running my trained model on each image.</p>
    <div class="detector-controls" hidden role="group" aria-label="Inspect the detections">
      <button type="button" data-choose="0" aria-pressed="true">Teamfight</button><button type="button" data-choose="1" aria-pressed="false">Open map</button>
      <label><input type="checkbox" checked data-show-boxes> Detection boxes</label></div>${panels}
      <p class="caption"><a class="text-link" href="${prefix}media/proxileague-detections.webp">View the original validation sheet</a></p>
  </section>`;
}
