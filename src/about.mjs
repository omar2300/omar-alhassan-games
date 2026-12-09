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
    <figure class="signature">
      <div class="signature-stage"><img src="../media/omar-dragon.webp" width="448" height="448" alt="Omar’s purple dragon curled into a gold letter O" data-animated-logo="https://64.media.tumblr.com/1c201394616087060c25f035fd29f72c/45b04d619271c71e-37/s540x810/c612c1b63f2388df34fda347d69e7403d320aad9.gifv"></div>
      <figcaption>
        <h2>Omar the Dragon</h2>
        <p>The name stuck after a Tekken 7 tournament. I drew the dragon into the O in my name and animated the mark in After Effects.</p>
        <a class="text-link logo-play" data-logo-play href="${retrospectiveURL}">Play logo animation</a>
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
  <section class="early-work" aria-labelledby="early-title">
    <h2 id="early-title">From the archive<span>.</span></h2>
    <dl>
      <div><dt>Frog Driver</dt><dd>A USB racing wheel and pedals controlled our cross between Frogger and golf. I programmed the Unity prototype while my teammate made the 3D models.</dd></div>
      <div><dt>The missing vending machine</dt><dd>Our school’s vending machine went missing in a point-and-click mystery. We built the whole adventure in PowerPoint while working remotely.</dd></div>
      <div><dt><a href="../projects/scarab/">Scarab</a></dt><dd>I worked on game design, composed the music, made the sound effects, and designed some of the levels. Our team won Judge’s Choice at DM i spiludvikling in 2019. <a class="text-link" href="../projects/scarab/">Explore Scarab</a></dd></div>
    </dl>
    <a class="text-link" href="${blogURL}">Browse Almost Pro Gamer</a>
  </section>
</article>`;
