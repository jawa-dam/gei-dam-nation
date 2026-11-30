# GEI — DAM NATION: THE SIX-DAY CHALLENGE

An educational hydraulic adventure game that teaches Genesis Chapter 1 through the lens of water engineering. Built for mobile and desktop browsers.

**Created by Wilbert Bouie Jr., Founder — Genesis Engineered Interpretations / [YallToo.com](https://yalltoo.com)**

## Play the Game

Open `index.html` in any modern browser, or serve it locally:

```bash
npx serve .
```

No build step required — the game runs as vanilla HTML/JS/CSS.

## Game Overview

Players guide Wilbert the Beaver through 6 worlds, each representing a day of Genesis Chapter 1 reinterpreted through hydraulic engineering concepts. Each world introduces a unique gameplay mechanic:

| World | Theme | Gameplay |
|-------|-------|----------|
| 1 — The Beginning | Water Separation | Drag colored water drops into matching basins |
| 2 — The Great Barrier | Build the Dam | Tetris-style block placement to construct a dam wall |
| 3 — The Reservoir | Reveal Dry Land | Tap water tiles to drain and uncover land on a grid |
| 4 — The Gates | Control the Flow | Open/close gates to fill containers to precise levels |
| 5 — The Waterwheel | Power & Movement | Drag waterwheels into flowing streams to generate power |
| 6 — Dam Nation | The Living System | Manage multiple zones by balancing water distribution |

Each world has 5 levels of increasing difficulty (30 levels total).

## Features

- **6 Distinct Worlds** with unique mechanics per world
- **30 Playable Levels** with 1-3 star ratings
- **XP & Rank Progression** — 10 ranks from Water Drop to Dam Master
- **12 Achievements** with XP rewards
- **Procedural Graphics** — all visuals drawn with Canvas/Phaser Graphics (no image assets)
- **Procedural Audio** — Web Audio API generates all sound effects
- **Save System** — progress persists via localStorage
- **Educational Content** — each world includes KJV scripture, GEI interpretation, engineering facts, research questions, and Hebrew vocabulary
- **Mobile-First Design** — touch controls, responsive layout
- **Wilbert the Beaver** — mascot with dialog, hints, and 4 expressions

## Educational Integrity

The game clearly distinguishes between:

- **Scripture (KJV)** — direct Bible quotations
- **GEI Interpretation** — Genesis Engineered Interpretations' creative reading of Genesis through hydraulic engineering
- **Engineering Facts** — real-world hydraulic engineering concepts
- **Research Questions** — prompts for further study

GEI interpretations are always labeled as interpretive, not established theology or science.

## Tech Stack

- **[Phaser 3.60.0](https://phaser.io)** — game engine
- **Vanilla JavaScript** — no framework, no build tools
- **Web Audio API** — procedural sound generation
- **Canvas rendering** — procedural graphics
- **localStorage** — save system
- **Google Fonts** — Fredoka One (titles), Nunito (body)

## Project Structure

```
gei-dam-nation/
├── index.html          # Entry point
├── css/
│   └── style.css       # Loading screen, layout, responsive styles
├── js/
│   ├── phaser.min.js   # Phaser 3.60.0 (local copy)
│   ├── data.js         # Colors, fonts, world data, achievements, ranks, configs
│   ├── systems.js      # Save, Audio, Progression, Water utilities
│   ├── ui.js           # Buttons, stars, Wilbert mascot, HUD, dialogs
│   ├── scenes.js       # Boot, Title, WorldSelect, LevelComplete scenes
│   ├── world1.js       # Water Separation gameplay
│   ├── world2.js       # Dam Builder gameplay
│   ├── world3.js       # Dry Land Reveal gameplay
│   ├── world4.js       # Gate Control gameplay
│   ├── world5.js       # Waterwheel Power gameplay
│   ├── world6.js       # Living System Management gameplay
│   └── main.js         # Phaser config, scene registration, resize handler
└── package.json        # npm config (phaser dependency)
```

## Development

```bash
# Install dependencies (only needed for local Phaser copy)
npm install

# Serve locally
npx serve .

# Or use Python
python3 -m http.server 8080
```

## Browser Support

- Chrome/Edge 80+
- Firefox 78+
- Safari 14+
- Mobile Safari / Chrome on iOS and Android

## License

Copyright (c) 2024 Wilbert Bouie Jr. / Genesis Engineered Interpretations. All rights reserved.
