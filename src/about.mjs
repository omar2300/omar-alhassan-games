import { logoMark, logoButton } from './exhibits.mjs';

export const blogURL = 'https://www.tumblr.com/almost-pro-gamer';
export const retrospectiveURL = blogURL + '/742291732404781056/what-iv-been-doing';

export const aboutBody = `
<article class="wrap profile">
  <header class="profile-head">
    <div>
      <p class="eyebrow"><i></i> About the developer</p>
      <h1>Omar<br>Alhassan<span>.</span></h1>
      <p class="profile-intro">I make games in Copenhagen. I like building things you can feel in your hands, from the joystick on an arcade cabinet to the swing of a grapple.</p>
    </div>
    <figure class="signature" data-ident>
      <div class="signature-stage">${logoMark('../')}</div>
      <figcaption>
        <h2>Omar the Dragon</h2>
        <p>The name stuck after a Tekken 7 tournament. I drew the dragon into the O in my name and animated the mark in After Effects.</p>
        ${logoButton('../')}
      </figcaption>
    </figure>
  </header>
  <section class="devlog-feature" aria-labelledby="devlog-title">
    <figure>
      <img loading="lazy" src="../media/galaxy-cabinet.webp" width="640" height="853" alt="The painted GALAXY arcade cabinet with its space shooter running and a player at the red joystick">
      <figcaption>GALAXY running on the cabinet our team built.</figcaption>
    </figure>
    <div class="devlog-copy">
      <p class="eyebrow"><i></i> Almost Pro Gamer</p>
      <h2 id="devlog-title">Before<br>university<span>.</span></h2>
      <p>I kept a game development blog through school. One project I still love is GALAXY. We built and painted the cabinet, then made a multiplayer space shooter in GameMaker for people to play on it. It won our school’s arcade competition.</p>
      <a class="text-link" href="${retrospectiveURL}">Read the original devlog</a>
    </div>
  </section>
  <section class="workshop-story archive-story" id="workshop" aria-labelledby="workshop-title">
    <div class="archive-heading"><p class="eyebrow"><i></i> Workshop journal · 2018</p><h2 id="workshop-title">Building an<br>arcade cabinet</h2>
    <p>In May we drew the cabinet on paper. By June we were screwing the support pieces into the shell and working out where the screen would sit.</p></div>
    <div class="workshop-spread">
      <figure><a href="${blogURL}/174013964149/arcade"><img src="../media/workshop-plan.webp" loading="lazy" width="640" height="480" alt="The cabinet's pencilled front, side and angled views on a sheet of paper"></a><figcaption><time datetime="2018-05-18">18 May</time><a href="${blogURL}/174013964149/arcade">The drawings ↗</a></figcaption></figure>
      <figure><a href="${blogURL}/175132669029/arcade-so-this-week-we-put-most-of-the-cabinet"><img src="../media/workshop-shell.webp" loading="lazy" width="640" height="853" alt="The open wooden shell with its internal crosspiece and corner supports"></a><figcaption><time datetime="2018-06-22">22 June</time><a href="${blogURL}/175132669029/arcade-so-this-week-we-put-most-of-the-cabinet">The assembly ↗</a></figcaption></figure>
    </div>
  </section>
  <section class="frog-story archive-story" id="frog-driver" aria-labelledby="frog-title">
    <div class="frog-spread" data-frog-playtest>
<figure><div class="frog-screen"><video data-frog-game controls muted playsinline preload="none" width="512" height="288" poster="../media/frog-driver-game.webp?cut=2" src="../media/frog-road.mp4?cut=2" aria-label="Frog Driver gameplay and synchronized steering-wheel view"></video><button type="button" class="frog-start" data-frog-start hidden>Play run</button></div><figcaption>The playtest <span>Steering into the river crossing</span></figcaption></figure>
<figure><video data-frog-wheel="../media/frog-hands.mp4?cut=2" muted playsinline preload="none" width="310" height="276" poster="../media/frog-driver-wheel.webp?cut=2" aria-hidden="true"></video><figcaption>At the wheel</figcaption></figure>
    </div>
    <div class="archive-heading"><p class="eyebrow"><i></i> Alternative controls · Unity</p><h2 id="frog-title">Frog Driver</h2>
    <p>What would Frogger crossed with golf feel like on a racing wheel? We built it to find out. I programmed the game and hooked up the USB wheel and pedals. My teammate made the 3D models.</p>
    <a class="text-link" href="${retrospectiveURL}">Read the original devlog</a></div>
  </section>
  <nav class="archive-end" aria-label="More from Omar"><a class="text-link" href="../projects/scarab/">Inside our winning jam game ↗</a><a class="text-link" href="${blogURL}">Browse Almost Pro Gamer ↗</a></nav>
</article>`;
