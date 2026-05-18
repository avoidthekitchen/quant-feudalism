# Three.js Character Visual Layer

Quant Feudalism will test better-looking low-poly player characters by adding a Three.js-backed **3D Character Visual Layer** on top of the existing Phaser arena, while keeping Phaser authoritative for input, Arcade Physics, combat resolution, camera authority, HUD, and Collapse state. We chose this hybrid path over pre-rendered sprites because it lets us evaluate live low-poly model presentation and eventual GLB character assets, and over Babylon.js or a full 3D rewrite because the current game systems already fit Phaser and do not need 3D gameplay.

## Considered Options

- Improve or replace the current procedural 2D sprite sheets inside Phaser only.
- Author low-poly 3D models and pre-render them into Phaser sprite sheets.
- Add a Three.js **3D Character Visual Layer** while keeping Phaser authoritative.
- Rebuild the arena as a full 3D game using Three.js or Babylon.js.

## Consequences

The first slice uses a separate transparent Three.js rendering surface, which makes the prototype reversible and limits coupling to Phaser internals. The tradeoff is that Three-rendered characters will not naturally interleave with Phaser display-list depth, so terrain occlusion is explicitly outside the first slice.
