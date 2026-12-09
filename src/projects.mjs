export const gameURL = process.env.GAME_URL || 'https://tikitakalol-live.omaralhassan90-d2a.workers.dev/';
export const github = 'https://github.com/omar2300';

// Each cover uses project media. The arcade photograph belongs to the home page.
export const projects = [
  {
    slug: 'scarab', title: 'Scarab', category: 'Games', format: 'Puzzle · Windows',
    color: '#ffc16e', cover: 'scarab-day.webp', alt: 'The warm paper from the light side of the Scarab puzzle board.', art: 'scarab',
    summary: 'Turn one board between light and dark. Move the beetles on the dark side to match their flowers on the light side.',
    role: 'Game design, music, sound effects, and level design', tools: 'Unity', context: 'DM i spiludvikling · 2019',
    action: ['Download on itch.io','https://venelyx.itch.io/scarab'],
    intro: 'Scarab is the game my friends and I made for DM i spiludvikling in 2019. I worked on the game design, composed the music, made the sound effects, and designed some of the levels.',
    sections: [
      ['One board, two worlds', 'In the light, you can see which flowers need to meet. Flip to the dark side and each flower becomes a beetle you can move. Its flower follows that move when you flip back. Soft white dust drifts across the dark side and fades into the paper.'],
      ['A weekend with the team', 'Scarab placed first in Judge’s Choice. The judges also ranked it first for Fun, Feel, and Use of Theme. The Windows build is still available on our team’s itch.io page.']
    ],
    module: 'realms', extra: ['Official jam results','https://itch.io/jam/dm-i-spiludvikling-2019/results']
  },
  {
    slug: 'tikitakalol', title: 'TikiTakaLoL', category: 'Games', format: 'Online multiplayer · Browser',
    color: '#87d5c6', cover: 'tikitakalol.jpg', alt: 'League of Legends artwork used in TikiTakaLoL.', art: 'tiki',
    summary: 'Claim the grid with your League of Legends champion knowledge.',
    role: 'Game development', tools: 'JavaScript', context: 'Browser game',
    action: ['Play TikiTakaLoL',gameURL],
    intro: 'Pick a square. Read its region and lane. Name a champion who fits both to claim it. Three in a row wins.',
    sections: [
      ['A board built from champion data', 'Rows are lanes and columns are regions. The game reads a champion dataset and checks the intersection for the square you choose. A missed answer passes the turn.'],
      ['A game to send to a friend', 'You can share the game’s own address, enter a private match code, or find a random opponent. The shared board and the rematch vote belong to the match server.']
    ],
    module: 'tiki', extra: ['Original project on GitHub',github+'/tikitakalol']
  },
  {
    slug: 'movement-shooter', title: 'Movement Shooter', category: 'Games', format: 'Action FPS · Unity',
    color: '#ffaa55', cover: 'movement-boss.webp', alt: 'The giant robot from the FPS boss scene, with dark armor, a cyan visor and red weak points.', art: 'movement',
    summary: 'A first-person playground for grinding, grappling, and keeping momentum.',
    role: 'Gameplay programming', tools: 'Unity / C#', context: 'Movement prototype',
    intro: 'This prototype started with a question about movement. How much can you do between leaving the ground and touching it again?',
    sections: [
      ['Two hooks, one launch', 'Each grapple has its own slot. Attaching both lines to static anchors lets the player build tension and slingshot out. Hooking an enemy creates a different opportunity for an aerial engagement.'],
      ['Building a course for the controller', 'The obstacle course gives jumping, wall-running, grinding and grappling their own geometry. Rotate the actual course layout to see how the anchors sit above the platforms. The project also has tutorial and boss scenes.']
    ],
    module: 'course'
  },
  {
    slug: 'feellab', title: 'FeelLab', category: 'Experiments', format: 'Steering prototype · Unity',
    color: '#d3a7ff', cover: 'feellab-car.webp', alt: 'The red test vehicle built in the original FeelLab Unity scene.', art: 'feel',
    summary: 'My Unity prototype for getting the steering right in a larger street-racing game.',
    role: 'Vehicle programming', tools: 'Unity / C#', context: 'Steering prototype',
    intro: 'Cops vs Underground is the working title for a game I’m designing where underground racers and police share a city. Whether you’re racing or giving chase, I want the first ten seconds behind the wheel to feel good. That work starts here, with one car and a bend I know well.',
    sections: [
      ['One bend, two intentions', 'I take the same bend at about 80 km/h. On one pass I ease onto the gas and expect the car to hold its line. On the next I lift and get back on the throttle to bring the rear around. Then I steer against the slide and feel for the moment the tires catch.'],
      ['Catching the slide', 'I can switch handling setups mid-corner and keep the car’s speed, gear and steering angle. If the nose hesitates when I steer the other way, I replay the same inputs and look at when the car actually starts to turn. Then I take the corner again.']
    ],
    module: 'car'
  },
  {
    slug: 'sonic-lost-runners', title: 'Sonic Lost Runners', category: 'Games', format: 'Endless runner · Browser',
    color: '#7fa9ff', cover: 'https://img.itch.zone/aW1nLzE3MDM0Nzg1LnBuZw==/315x250%23c/vlta%2Ff.png', alt: 'The official itch.io cover of Sonic Lost Runners, with Sonic running along a white track.', art: 'sonic',
    summary: 'A browser-playable fan prototype about speed and movement timing.',
    role: 'Game code', tools: 'Godot', context: 'Fan prototype',
    action: ['Play on itch.io','https://omar23000.itch.io/sonic-lost-runners'],
    intro: 'I built this infinite runner in Godot to explore the mechanics of Sonic Runners. The prototype runs directly in a browser.',
    sections: [
      ['A playable movement test', 'The itch.io build uses the arrow keys, Space and E. Open the game on a keyboard to try the timing for yourself.'],
      ['Credits', 'The programming is mine. The Sonic characters, models and assets used in this fan prototype are Sega’s.']
    ]
  },
  {
    slug: 'asuras-wrath', title: 'Asura’s Wrath', category: 'Game engineering', format: 'Xbox 360 to PC · Recompilation',
    color: '#ffc38b', cover: 'asura-native.webp', alt: 'Asura with his arms folded against a starfield, captured in the native PC renderer.', art: 'recomp',
    summary: 'The Xbox 360 game recompiled for PC, with a native renderer, higher frame rates and remappable keyboard and mouse controls.',
    role: 'Native renderer, frame timing and PC controls', tools: 'C++ / ReXGlue / DirectX 12 / Vulkan', context: 'Independent fan port',
    action: ['Windows release', 'https://github.com/omar2300/asuras-wrath-pc/releases/latest'],
    extra: ['Linux test build ↗', 'https://github.com/omar2300/asuras-wrath-pc/releases/tag/linux-test-2026.11.08.2131'],
    intro: 'I started with Paulo Ubirajara’s Asura’s Wrath recompilation and ReXGlue. At build time, the recompiler translates the original Xbox 360 PowerPC executable into C++. The compiled game logic runs natively on PC. My work started with what happens next, when that code asks the GPU to draw a frame.',
    sections: [
      ['Drawing the frame', 'I intercept the game’s Xbox Direct3D calls, translate its shaders and draw the scene through DirectX 12 or Vulkan. That gives the port control over rendering resolution, supersampling and shadow detail. I used captures from the game to check that changes to the renderer still respected the lighting and focus of each shot.'],
      ['Playing above 30 FPS', 'An uncapped frame rate also changes how often the game checks its inputs. One button-mashing sequence drained progress faster at 60 FPS. Fixing its timing lets the fight keep its original rhythm as the renderer draws more frames.'],
      ['Keyboard, mouse and controller', 'You can rebind the keyboard and mouse controls. The game shows the matching prompts during play, including quick-time events, and switches prompts when you pick up a controller.'],
      ['Windows and Linux', 'The Windows release offers DirectX 12 and Vulkan. There is also a native x86-64 Linux test build that uses Vulkan. Both install from your own Xbox 360 copy of the game.']
    ]
  },
  {
    slug: 'proxileague', title: 'ProxiLeague', category: 'Experiments', format: 'Spatial voice · Computer vision',
    color: '#73e6b2', cover: 'proxileague-detections.webp', alt: 'Four real validation frames with champion detections from the ProxiLeague minimap model.', art: 'proxi',
    summary: 'Proximity chat for League of Legends, built around the minimap each player can already see.',
    role: 'Vision, networking and spatial audio', tools: 'Python / YOLO / WebRTC / Web Audio', context: 'Multiplayer voice prototype',
    intro: 'I wanted a conversation in lane to fade as someone walked toward the river. Each player runs a Python client. It reads the game resolution and minimap scale, crops that corner of the screen and asks League’s local Live Client Data API which champion and form to look for.',
    sections: [
      ['Who is on top in a teamfight?', 'I built 8,000 synthetic training maps and held out another 2,000 for validation. My generator draws allies first, enemies next and the local player last. Some samples pack the portraits into a single fight. The detector has to recognize a champion even when another icon covers most of it.'],
      ['From one screen to everyone’s headphones', 'Each client sends its champion’s normalized position and confidence to a shared WebSocket relay. The relay broadcasts the combined map about 30 times a second. The browser carries the voices over WebRTC and places each voice in a 3D audio scene. A nearby player is at full volume. Move away and their voice pans and fades.'],
      ['Keeping a conversation together', 'When portraits pile up, a champion can disappear under someone else. The voice client holds their last known position until a new detection comes in. If the players were already together, they can keep talking through the fight.'],
      ['When a champion changes the rules', 'Kayn and Mega Gnar have alternate portraits. Viego can move a possessed player’s voice to his own location. Living and dead players normally hear their own group, but I let Yorick hear both.']
    ],
    extra: ['Explore the source',github+'/prxoileague']
  },
  {
    slug: 'vampire-survive-together', title: 'Vampire Survive Together', category: 'Games', format: 'Co-op survival · Unity',
    color: '#f5a1aa', cover: 'coop.webp', alt: 'The Unity player prefab, with a white capsule, translucent cyan sword and reactive aim ring.', art: 'coop',
    summary: 'A co-op survival prototype with Steam lobbies and networked combat.',
    role: 'Gameplay and networking', tools: 'Unity / Netcode', context: 'Co-op prototype',
    intro: 'Bringing a second player into a survival game changes ordinary details, from who controls the camera to when a hit becomes visible.',
    sections: [
      ['Getting into the same session', 'The lobby manager handles Steam lobby creation, invites and joining. The player camera follows its owner while combat is resolved on the server.'],
      ['Making damage readable', 'Ten tether hits land every second. Individual hits appear in red. A larger white number adds the damage together so you can read it while moving. I built that tally in world space with UI Toolkit. When the hits stop, it hangs for a beat, counts back down and drops out of view.']
    ]
  },
  {
    slug: 'movement-simulation', title: 'Movement Simulation', category: 'Experiments', format: 'Unity AI · Game design experiment',
    color: '#85c5ff', cover: 'simulation.webp', alt: 'An overhead view of the test corridor and obstacles from the Unity simulation scene.', art: 'sim',
    summary: 'You play a training bot that has to learn a level before it can see it.',
    role: 'Game design and prototyping with Unity’s AI assistant', tools: 'Unity / C# / shaders', context: 'AI-assisted development experiment',
    intro: 'I wanted to find out what Unity’s AI assistant could handle, so I gave it a game I thought would be hard to build. You control the bot yourself. The opening view is white. A collision is your first clue that there’s a wall in front of you.',
    sections: [
      ['Learning a room by touch', 'The clock starts at five seconds. Getting closer to the goal buys more time. The game records your movement on each iteration and replays earlier runs beside you. A ghost stopping in the white space gives you a reference point for your next try.'],
      ['What a collision leaves behind', 'Brush a wall and a checkered ribbon follows the surface you touched. Jump along it and the ribbon traces the arc. On contact or landing, a sonar pulse travels across the floor and up the nearby faces. For a moment you can read the shape of the room.'],
      ['Earning another sense', 'Training data comes from beating your closest-ever approach to the goal. At the next mutation you can choose jump, dash, wall-run or LiDAR. LiDAR sends sixteen raycasts into a cone ahead of you. The dots mark where those rays hit a surface.'],
      ['The winning run changes the camera', 'At the goal, the game switches to a spectator replay. Half-unit voxels form the corridor and tree. A cyan laser sweeps upward to expose their surfaces. Now all the ghosts start together. You can watch each one reach the spot where its run ended while the red winner goes on to the goal.']
    ]
  }
];
