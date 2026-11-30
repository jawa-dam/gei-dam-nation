var DAM = window.DAM || {};

DAM.COLORS = {
  BG_DARK: 0x0a1628,
  BG_MID: 0x0d2847,
  BG_LIGHT: 0x1a3a5c,
  WATER: 0x2196F3,
  WATER_LIGHT: 0x64B5F6,
  WATER_DARK: 0x1565C0,
  WATER_DEEP: 0x0D47A1,
  SKY_TOP: 0x1565C0,
  SKY_BOT: 0x87CEEB,
  EARTH: 0x8B6914,
  EARTH_DARK: 0x5D4037,
  GRASS: 0x4CAF50,
  GRASS_DARK: 0x2E7D32,
  STONE: 0x9E9E9E,
  STONE_DARK: 0x616161,
  GOLD: 0xFFD700,
  STAR: 0xFFC107,
  STAR_EMPTY: 0x546E7A,
  WILBERT: 0x8B4513,
  ACCENT: 0xFF6B35,
  SUCCESS: 0x4CAF50,
  DANGER: 0xF44336,
  UI_PANEL: 0x1B2838,
  UI_BORDER: 0x2A4A6B,
  WHITE: 0xFFFFFF,
  TEXT_LIGHT: 0xE0E0E0,
  TEXT_DIM: 0x90CAF9,
};

DAM.FONTS = {
  TITLE: 'Fredoka One',
  BODY: 'Nunito',
};

DAM.WORLD_DATA = [
  {
    id: 1, key: 'world1',
    name: 'The Beginning',
    subtitle: 'Water Separation',
    color: 0x2196F3,
    icon: 'droplet',
    description: 'Separate the waters! Guide tributaries to their proper channels.',
    levels: 5,
    unlockXP: 0,
    genesis: {
      day: 1,
      kjv: 'And God said, Let there be light: and there was light. And God saw the light, that it was good: and God divided the light from the darkness.',
      reference: 'Genesis 1:3-4 (KJV)',
      geiInterpretation: 'GEI explores whether "separation" in Genesis parallels the engineering concept of water separation — dividing water flows into distinct channels within a watershed system.',
      engineering: 'Watersheds naturally separate water into tributaries, streams, and rivers. Engineers design channels and diversions to control where water flows.',
      researchQuestion: 'Does the Hebrew concept of separation (badal) carry hydraulic engineering significance?',
      hebrew: [
        { word: 'בָּדַל', transliteration: 'badal', meaning: 'to separate, divide' },
        { word: 'מַיִם', transliteration: 'mayim', meaning: 'water, waters' },
        { word: 'רוּחַ', transliteration: 'ruach', meaning: 'spirit, wind, breath' },
      ]
    }
  },
  {
    id: 2, key: 'world2',
    name: 'The Great Barrier',
    subtitle: 'Build the Dam',
    color: 0x795548,
    icon: 'wall',
    description: 'Build a mighty dam to hold back the waters!',
    levels: 5,
    unlockXP: 500,
    genesis: {
      day: 2,
      kjv: 'And God said, Let there be a firmament in the midst of the waters, and let it divide the waters from the waters.',
      reference: 'Genesis 1:6 (KJV)',
      geiInterpretation: 'GEI proposes that the firmament could be understood as a dam-like containment structure — a barrier that separates upper waters (reservoir) from lower waters (downstream flow).',
      engineering: 'Dams are barriers built to contain water, creating reservoirs upstream and controlling flow downstream. This separation of waters is fundamental to hydraulic engineering.',
      researchQuestion: 'Does the Hebrew word raqia (firmament) describe a structure consistent with water containment?',
      hebrew: [
        { word: 'רָקִיעַ', transliteration: 'raqia', meaning: 'firmament, expanse' },
        { word: 'שָׁמַיִם', transliteration: 'shamayim', meaning: 'heaven, sky' },
      ]
    }
  },
  {
    id: 3, key: 'world3',
    name: 'The Reservoir',
    subtitle: 'Reveal Dry Land',
    color: 0x4CAF50,
    icon: 'mountain',
    description: 'Gather the waters and reveal the land beneath!',
    levels: 5,
    unlockXP: 1200,
    genesis: {
      day: 3,
      kjv: 'And God said, Let the waters under the heaven be gathered together unto one place, and let the dry land appear: and it was so.',
      reference: 'Genesis 1:9 (KJV)',
      geiInterpretation: 'GEI connects the gathering of waters to reservoir formation — when water collects in designated areas, dry land naturally becomes available for use.',
      engineering: 'Reservoirs gather water in controlled areas. When water is routed to collection points, surrounding terrain becomes usable dry land for agriculture and habitation.',
      researchQuestion: 'How does the Hebrew description of water gathering align with reservoir engineering principles?',
      hebrew: [
        { word: 'יַבָּשָׁה', transliteration: 'yabbashah', meaning: 'dry land' },
        { word: 'מִקְוֶה', transliteration: 'miqveh', meaning: 'gathering, collection' },
      ]
    }
  },
  {
    id: 4, key: 'world4',
    name: 'The Gates',
    subtitle: 'Control the Flow',
    color: 0xFF9800,
    icon: 'gate',
    description: 'Open and close the gates to control water flow!',
    levels: 5,
    unlockXP: 2000,
    genesis: {
      day: 4,
      kjv: 'And God said, Let there be lights in the firmament of the heaven to divide the day from the night; and let them be for signs, and for seasons, and for days, and years.',
      reference: 'Genesis 1:14 (KJV)',
      geiInterpretation: 'GEI explores whether the celestial timekeepers (sun, moon, stars) parallel the regulated timing of sluice gates — systems that release water on precise schedules tied to seasons and cycles.',
      engineering: 'Sluice gates control water release from dams. Modern dam operations follow strict schedules based on seasonal water levels, downstream needs, and environmental requirements.',
      researchQuestion: 'Is there a hydraulic engineering parallel between celestial timing and gate-regulated water release cycles?',
      hebrew: [
        { word: 'מְאוֹרֹת', transliteration: 'me\'orot', meaning: 'lights, luminaries' },
        { word: 'מוֹעֵד', transliteration: 'mo\'ed', meaning: 'appointed time, season' },
      ]
    }
  },
  {
    id: 5, key: 'world5',
    name: 'The Waterwheel',
    subtitle: 'Power & Movement',
    color: 0x9C27B0,
    icon: 'wheel',
    description: 'Harness the power of flowing water!',
    levels: 5,
    unlockXP: 3000,
    genesis: {
      day: 5,
      kjv: 'And God created great whales, and every living creature that moveth, which the waters brought forth abundantly.',
      reference: 'Genesis 1:21 (KJV)',
      geiInterpretation: 'GEI proposes a connection between the great creatures of the waters and waterwheel mechanisms — large moving structures powered by water flow. This is an interpretive proposal, not an established Hebrew translation.',
      engineering: 'Waterwheels convert the kinetic energy of flowing water into mechanical power. They were among the earliest machines used to grind grain, saw wood, and power industrial processes.',
      researchQuestion: 'Does the Hebrew description of great moving creatures in water have any engineering significance, or is this connection purely interpretive?',
      hebrew: [
        { word: 'תַּנִּין', transliteration: 'tannin', meaning: 'great sea creature, whale, serpent' },
        { word: 'רָמַשׂ', transliteration: 'ramas', meaning: 'to creep, move, swarm' },
      ]
    },
    disclaimer: 'The waterwheel connection to the great whales is a proposed GEI interpretation, not an established Hebrew translation.'
  },
  {
    id: 6, key: 'world6',
    name: 'Dam Nation',
    subtitle: 'The Living System',
    color: 0xE91E63,
    icon: 'city',
    description: 'Manage the entire hydraulic system to support life!',
    levels: 5,
    unlockXP: 4200,
    genesis: {
      day: 6,
      kjv: 'And God said, Let the earth bring forth the living creature after his kind, cattle, and creeping thing, and beast of the earth after his kind: and it was so.',
      reference: 'Genesis 1:24 (KJV)',
      geiInterpretation: 'GEI explores how the creation of living systems depends on established water infrastructure — just as a completed hydraulic system supports agriculture, habitation, and civilization.',
      engineering: 'Modern water management systems support entire ecosystems. Dams, reservoirs, canals, and irrigation networks work together to sustain agriculture, cities, and wildlife.',
      researchQuestion: 'How do interconnected water management systems parallel the biblical description of a world designed to support life?',
      hebrew: [
        { word: 'חַי', transliteration: 'chai', meaning: 'life, living' },
        { word: 'אָדָם', transliteration: 'adam', meaning: 'man, humanity' },
        { word: 'רָדָה', transliteration: 'radah', meaning: 'to rule, have dominion, steward' },
      ]
    }
  }
];

DAM.ACHIEVEMENTS = [
  { id: 'first_drop', name: 'First Drop', desc: 'Complete your first level', icon: 'droplet', xpReward: 50 },
  { id: 'stream_master', name: 'Stream Master', desc: 'Get 3 stars on any World 1 level', icon: 'star3', xpReward: 100 },
  { id: 'dam_builder', name: 'Dam Builder', desc: 'Complete World 2', icon: 'wall', xpReward: 200 },
  { id: 'land_ho', name: 'Land Ho!', desc: 'Reveal all dry land in World 3', icon: 'mountain', xpReward: 200 },
  { id: 'gate_keeper', name: 'Gate Keeper', desc: 'Perfect timing on 3 gates', icon: 'gate', xpReward: 200 },
  { id: 'power_up', name: 'Power Up!', desc: 'Generate max power in World 5', icon: 'wheel', xpReward: 200 },
  { id: 'nation_builder', name: 'Nation Builder', desc: 'Complete all 6 worlds', icon: 'city', xpReward: 500 },
  { id: 'scholar', name: 'Young Scholar', desc: 'Read 10 educational panels', icon: 'book', xpReward: 150 },
  { id: 'speed_demon', name: 'Speed Demon', desc: 'Complete any level under 30 seconds', icon: 'clock', xpReward: 150 },
  { id: 'perfectionist', name: 'Perfectionist', desc: 'Get 3 stars on 15 levels', icon: 'star3', xpReward: 300 },
  { id: 'explorer', name: 'Explorer', desc: 'Find 5 hidden discoveries', icon: 'gem', xpReward: 200 },
  { id: 'persistent', name: 'Persistent', desc: 'Retry a level and improve your score', icon: 'retry', xpReward: 100 },
];

DAM.RANKS = [
  { name: 'Water Drop', minXP: 0, icon: 'droplet' },
  { name: 'Stream Runner', minXP: 300, icon: 'stream' },
  { name: 'River Guide', minXP: 800, icon: 'river' },
  { name: 'Dam Apprentice', minXP: 1500, icon: 'wall' },
  { name: 'Reservoir Keeper', minXP: 2500, icon: 'reservoir' },
  { name: 'Gate Master', minXP: 4000, icon: 'gate' },
  { name: 'Hydro Engineer', minXP: 6000, icon: 'wheel' },
  { name: 'Water Sage', minXP: 8500, icon: 'sage' },
  { name: 'Dam Commander', minXP: 12000, icon: 'commander' },
  { name: 'Nation Architect', minXP: 16000, icon: 'architect' },
];

DAM.WILBERT_LINES = {
  welcome: [
    "Hey there, future engineer! I'm Wilbert, your DAM guide!",
    "Ready to build something amazing? Let's start with the basics!",
    "Welcome to DAM NATION! Water flows, dams hold, and YOU decide how!",
  ],
  hint: [
    "Try dragging the water to a different channel!",
    "Look at the colors — match them to the right basins!",
    "Timing is everything! Watch the flow pattern first.",
    "You're doing great! Keep experimenting!",
  ],
  victory: [
    "DAM good work! You nailed it!",
    "The water flows where YOU tell it! Impressive!",
    "Now THAT'S what I call hydraulic engineering!",
    "Wilbert approves! On to the next challenge!",
  ],
  fail: [
    "Oops! Water doesn't always cooperate. Try again!",
    "Even the best engineers need a few tries!",
    "Don't give up! Adjust your approach and go again!",
  ],
  worldIntro: {
    1: "Water wants to flow — your job is to tell it WHERE! Separate the streams!",
    2: "Time to build! Place blocks to hold back the mighty waters!",
    3: "The water needs somewhere to go. Create channels and reveal the land!",
    4: "Gates control timing. Open them at just the right moment!",
    5: "Flowing water has POWER! Position the wheels to harness it!",
    6: "Everything connects! Manage the whole system to support life!",
  },
  educational: {
    1: "Did you know? The word 'separate' in Hebrew is 'badal'. Water systems work by separation!",
    2: "GEI asks: could the firmament be like a dam? It separates waters above from waters below!",
    3: "When water gathers in one place, dry land appears. That's exactly how reservoirs work!",
    4: "The sun, moon, and stars mark times and seasons — just like gates regulate water on a schedule!",
    5: "Important note: The waterwheel idea is a GEI proposal, not what the Hebrew text literally says. Good researchers know the difference!",
    6: "A complete water system supports all living things. That's the vision of Day 6!",
  }
};

DAM.LEVEL_CONFIGS = {
  world1: [
    { level: 1, streams: 2, basins: 2, speed: 0.6, timeLimit: 60, title: 'Two Streams', desc: 'Separate two water flows into their basins' },
    { level: 2, streams: 3, basins: 3, speed: 0.7, timeLimit: 55, title: 'Triple Flow', desc: 'Three streams, three destinations' },
    { level: 3, streams: 3, basins: 3, speed: 0.85, timeLimit: 50, title: 'Swift Currents', desc: 'Faster water, sharper decisions' },
    { level: 4, streams: 4, basins: 4, speed: 0.9, timeLimit: 50, title: 'Branching Rivers', desc: 'Four tributaries need sorting' },
    { level: 5, streams: 5, basins: 5, speed: 1.0, timeLimit: 45, title: 'The Great Divide', desc: 'Master the watershed!' },
  ],
  world2: [
    { level: 1, width: 6, height: 8, pressure: 0.3, pieces: 3, timeLimit: 90, title: 'Foundation', desc: 'Build a small wall' },
    { level: 2, width: 7, height: 9, pressure: 0.5, pieces: 3, timeLimit: 80, title: 'Rising Waters', desc: 'Build higher, build stronger' },
    { level: 3, width: 8, height: 10, pressure: 0.65, pieces: 4, timeLimit: 75, title: 'Pressure Rising', desc: 'The water is pushing harder' },
    { level: 4, width: 8, height: 11, pressure: 0.8, pieces: 4, timeLimit: 70, title: 'Cracking Point', desc: 'Repair cracks while you build' },
    { level: 5, width: 9, height: 12, pressure: 1.0, pieces: 5, timeLimit: 65, title: 'The Firmament', desc: 'Build the ultimate barrier!' },
  ],
  world3: [
    { level: 1, gridW: 8, gridH: 8, waterCells: 15, treasures: 2, timeLimit: 75, title: 'Shallow Pool', desc: 'Drain the pool to find land' },
    { level: 2, gridW: 9, gridH: 9, waterCells: 22, treasures: 3, timeLimit: 70, title: 'Marshland', desc: 'Carve channels through the marsh' },
    { level: 3, gridW: 10, gridH: 10, waterCells: 30, treasures: 4, timeLimit: 65, title: 'Flood Plains', desc: 'Drain the flood to reveal the valley' },
    { level: 4, gridW: 10, gridH: 10, waterCells: 38, treasures: 5, timeLimit: 60, title: 'Deep Waters', desc: 'Deeper water, hidden wonders' },
    { level: 5, gridW: 12, gridH: 10, waterCells: 48, treasures: 6, timeLimit: 55, title: 'The Gathering', desc: 'Master the great gathering!' },
  ],
  world4: [
    { level: 1, gates: 2, targets: 2, speed: 0.5, timeLimit: 60, title: 'First Gates', desc: 'Open two gates at the right time' },
    { level: 2, gates: 3, targets: 3, speed: 0.6, timeLimit: 55, title: 'Three Gates', desc: 'More gates, more precision' },
    { level: 3, gates: 3, targets: 3, speed: 0.75, timeLimit: 50, title: 'Quick Release', desc: 'Faster flow, sharper timing' },
    { level: 4, gates: 4, targets: 4, speed: 0.85, timeLimit: 50, title: 'Chain Reaction', desc: 'Gates trigger other gates' },
    { level: 5, gates: 5, targets: 5, speed: 1.0, timeLimit: 45, title: 'Perfect Timing', desc: 'Master the flow schedule!' },
  ],
  world5: [
    { level: 1, wheels: 1, sources: 1, powerTarget: 50, timeLimit: 60, title: 'First Wheel', desc: 'Position one waterwheel' },
    { level: 2, wheels: 2, sources: 2, powerTarget: 120, timeLimit: 60, title: 'Double Power', desc: 'Two wheels working together' },
    { level: 3, wheels: 3, sources: 2, powerTarget: 200, timeLimit: 55, title: 'The Mill', desc: 'Power up the grain mill' },
    { level: 4, wheels: 3, sources: 3, powerTarget: 300, timeLimit: 55, title: 'Chain Drive', desc: 'Connect wheels for combo power' },
    { level: 5, wheels: 4, sources: 3, powerTarget: 450, timeLimit: 50, title: 'Hydro Master', desc: 'Maximum power generation!' },
  ],
  world6: [
    { level: 1, zones: 2, complexity: 0.3, timeLimit: 90, title: 'Small Village', desc: 'Support a small community' },
    { level: 2, zones: 3, complexity: 0.5, timeLimit: 85, title: 'Growing Town', desc: 'Balance water across three zones' },
    { level: 3, zones: 4, complexity: 0.65, timeLimit: 80, title: 'The Valley', desc: 'Manage farms, town, and wildlife' },
    { level: 4, zones: 5, complexity: 0.8, timeLimit: 75, title: 'Drought Season', desc: 'Survive with limited water' },
    { level: 5, zones: 6, complexity: 1.0, timeLimit: 90, title: 'Dam Nation', desc: 'Build and sustain the nation!' },
  ],
};

DAM.STAR_THRESHOLDS = { ONE: 0.4, TWO: 0.65, THREE: 0.9 };
