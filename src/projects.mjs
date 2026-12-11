export const gameURL = process.env.GAME_URL || 'https://tikitakalol-live.omaralhassan90-d2a.workers.dev/';
export const github = 'https://github.com/omar2300';

// Each cover uses project media. The arcade photograph belongs to the home page.
export const projects = [
  {
    slug: 'scarab', title: 'Scarab', category: 'Games', format: 'Puzzle · Windows',
    color: '#ffc16e', cover: 'scarab-day.webp', alt: 'The warm paper from the light side of the Scarab puzzle board.', art: 'scarab',
    summary: "A puzzle about beetles and flowers that my team made for the 2019 Danish Game Development Championship.",
    role: 'Game design, music, sound effects, and level design', tools: 'Unity', context: "2019 Danish Game Development Championship",
    action: ['Download on itch.io','https://venelyx.itch.io/scarab'],
    intro: "We wanted one small board to hold a whole puzzle. Our rule was that you could see the flowers you needed to match in daylight, but you could only move them after dark. I helped design the game and some of its levels, composed the music and made the sound effects.",
    sections: [
      ["Flowers by day, beetles by night", "Flip the board and each flower becomes a beetle. Moving a beetle changes where its flower will be when daylight returns. That gave us a way to make new levels by changing the starting positions while keeping the same rule."],
      ["Winning the national jam", "We won the 2019 Danish Game Development Championship game jam, taking first place in Judge’s Choice. The judges also ranked Scarab first for Fun, Feel and Use of Theme."]
    ],
    module: 'realms', extra: ['Official jam results','https://itch.io/jam/dm-i-spiludvikling-2019/results']
  },
  {
    slug: 'tikitakalol', title: 'TikiTakaLoL', category: 'Games', format: 'Online multiplayer · Browser',
    color: '#87d5c6', cover: 'tikitakalol.jpg', alt: 'League of Legends artwork used in TikiTakaLoL.', art: 'tiki',
    summary: 'Claim the grid with your League of Legends champion knowledge.',
    role: 'Game development', tools: 'JavaScript', context: 'Browser game',
    action: ['Play TikiTakaLoL',gameURL],
    intro: "I wanted a short game I could send to another League player. Tic-tac-toe gave us a board we both understood. Making every square a question about a champion gave us something new to compete over.",
    sections: [
      ["Knowing the answer changes the move", "Each row is a lane and each column a region. To claim Ionia and Support, for example, you can name Karma. A wrong answer passes the turn, so choosing a square means weighing the move you want against the champions you can remember."],
      ["From a board to a match", "I built a browser game with private match codes, random opponents and a rematch vote. The server keeps both players on the same board. That makes a rematch quick when somebody thinks of the champion they needed one turn too late."]
    ],
    module: 'tiki', extra: ['Original project on GitHub',github+'/tikitakalol']
  },
  {
    slug: 'movement-shooter', title: 'Movement Shooter', category: 'Games', format: 'Action FPS · Unity',
    color: '#ffaa55', cover: 'movement-boss.webp', alt: 'The giant robot from the FPS boss scene, with dark armor, a cyan visor and red weak points.', art: 'movement',
    summary: 'A first-person playground for grinding, grappling, and keeping momentum.',
    role: 'Gameplay programming', tools: 'Unity / C#', context: 'Movement prototype',
    intro: "I built this Unity FPS to see how long I could keep a player making decisions in the air. A grapple could get you off the ground. Giving you a second one meant you could change the launch itself.",
    sections: [
      ["Two hooks, one launch", "Each grapple has its own slot. Attaching both lines to static anchors lets the player build tension and slingshot out. An enemy can also be an anchor, which turns a target below you into a way back into the fight."],
      ["A course for testing momentum", "I built an obstacle course with high anchors, rails and walls so I could test the transitions between a swing, a grind and a wall-run. The prototype also has tutorial and boss scenes. In the combat build I can grapple between towers, shoot a target below me and switch weapons before landing."]
    ],
    module: 'course'
  },
  {
    slug: 'feellab', title: 'FeelLab', category: 'Experiments', format: "Vehicle handling · Unity",
    color: '#d3a7ff', cover: 'feellab-car.webp', alt: 'The red test vehicle built in the original FeelLab Unity scene.', art: 'feel',
    summary: "A driving prototype for Cops vs Underground, my idea for an open-world game about underground racers and the police chasing them.",
    role: 'Vehicle programming', tools: 'Unity / C#', context: "Handling prototype for a street-racing vertical slice",
    intro: "Need for Speed got me interested in street racing. I wanted to make a vertical slice of my own open-world cops-and-racers concept, with a car that felt believable on either side of a chase. Before building a whole city, I wanted to know whether taking the same corner twice could feel different just because I used the throttle differently.",
    sections: [
      ["The same bend at 80 km/h", "I drive the same corner twice. On the first pass I ease onto the gas and try to hold my line. On the second I lift, get back on the throttle and try to bring the rear around. I want to be able to tell from the car’s response when to countersteer and when the tires have caught."],
      ["A handling model I can test", "I built a way to switch setups mid-corner while keeping the speed, gear and steering angle. I can replay the same inputs and compare how long the nose takes to turn after I countersteer. That gives me a handling framework to build the open-world pursuit game on. The city and its cops-and-racers systems are the longer-term design."]
    ],
    module: 'car'
  },
  {
    slug: 'sonic-lost-runners', title: 'Sonic Lost Runners', category: 'Games', format: 'Endless runner · Browser',
    color: '#7fa9ff', cover: 'https://img.itch.zone/aW1nLzE3MDM0Nzg1LnBuZw==/315x250%23c/vlta%2Ff.png', alt: 'The official itch.io cover of Sonic Lost Runners, with Sonic running along a white track.', art: 'sonic',
    summary: "A Sonic fan game about keeping a combo going at speed on an endless course.",
    role: 'Game code', tools: 'Godot', context: 'Fan prototype',
    action: ['Play on itch.io','https://omar23000.itch.io/sonic-lost-runners'],
    intro: "The mobile Sonic games I played left out some of what I loved most about moving as Sonic. I wanted an endless runner where seeing a wall or an enemy ahead would make me think about the move I could chain into next.",
    sections: [
      ["Building a route out of moves", "I designed the runner around parkour, wall-running and homing attacks. A wall gives Sonic another surface to run along. An enemy gives him a target to launch toward. The point of a combo is to carry that speed into the next part of the course."],
      ["The playable prototype", "I programmed the fan game in Godot and released a browser build on itch.io. It uses the arrow keys, Space and E. The Sonic characters, models and assets belong to Sega."]
    ]
  },
  {
    slug: 'asuras-wrath', title: 'Asura’s Wrath', category: 'Game engineering', format: 'Xbox 360 to PC · Recompilation',
    color: '#ffc38b', cover: 'asura-native.webp', alt: 'Asura with his arms folded against a starfield, captured in the native PC renderer.', art: 'recomp',
    summary: 'The Xbox 360 game recompiled for PC, with a native renderer, higher frame rates and remappable keyboard and mouse controls.',
    role: 'Native renderer, frame timing and PC controls', tools: 'C++ / ReXGlue / DirectX 12 / Vulkan', context: 'Independent fan port',
    action: ['Windows release', 'https://github.com/omar2300/asuras-wrath-pc/releases/latest'],
    extra: ['Linux test build ↗', 'https://github.com/omar2300/asuras-wrath-pc/releases/tag/linux-test-2026.11.08.2131'],
    intro: "I wanted Asura’s Wrath to feel at home on PC while keeping the timing of the Xbox 360 fights. I built on Paulo Ubirajara’s recompilation and ReXGlue, which translate the original PowerPC executable into C++. My part was getting that game logic to draw through a native PC renderer, respond to PC controls and keep its rhythm above 30 FPS.",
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
    summary: "A League of Legends voice-chat prototype that uses champion positions on the minimap to decide where each voice comes from.",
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
    summary: "An online survival prototype built around attacks that take two players to pull off.",
    role: 'Gameplay and networking', tools: 'Unity / Netcode', context: 'Co-op prototype',
    intro: "I wanted surviving a wave to depend on what my teammate and I did together. Giving us each a weapon and a pile of enemies wouldn’t get me there. So I started with two questions. Where does my partner need me to stand? What can they do with the attack I just sent their way?",
    sections: [
      ["A grapple takes two positions", "The grapple stretches a damaging tether between us. If I move around one side of a wave and my partner takes the other, we can catch enemies along the line. Either of us can aim it by moving, so we both have a reason to watch where the other is going."],
      ["A rally worth keeping alive", "With Juggle Ball, a clean return sends the ball to the other player 20% faster and adds 50 damage to the eventual burst. I can set up a stronger attack, but now my teammate has a harder return. I want to extend that idea into a class system where one player’s abilities create openings for another."],
      ["Testing on school Wi-Fi", "I put a lot of work into keeping combat smooth on a poor connection. The server resolves hits and tracks the juggle, while each player controls their own camera. I took the build to school for a live multiplayer test on our notoriously unreliable Wi-Fi. The session played smoothly throughout."]
    ]
  },
  {
    slug: 'movement-simulation', title: 'Movement Simulation', category: 'Experiments', format: 'Unity AI · Game design experiment',
    color: '#85c5ff', cover: 'simulation.webp', alt: 'An overhead view of the test corridor and obstacles from the Unity simulation scene.', art: 'sim',
    summary: "A playable Unity experiment where each failed run gives you another clue to the shape of an unseen level.",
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
