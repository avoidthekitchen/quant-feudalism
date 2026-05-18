# 3D Character Visual Layer Player Slice

## Goal

Add a first **3D Character Visual Layer** slice that renders the live player character as a low-poly 3D model while preserving the existing Phaser arena simulation. The slice should prove that a Three.js-rendered player can stay aligned, readable, performant, and reversible during normal arena play.

## In Scope

- Add Three.js as the only new runtime rendering dependency.
- Add a transparent Three.js rendering surface layered with the existing arena presentation.
- Render only the live player character in the first slice.
- Keep Phaser authoritative for movement, Arcade Physics, collisions, attack resolution, Dash, Collapse, camera authority, projectiles, enemies, HUD, and arena effects.
- Keep the existing Phaser player sprite as the authoritative physics proxy.
- Hide the Phaser player sprite during normal 3D-player operation.
- Automatically fall back to the Phaser player sprite when the 3D layer is disabled or fails to initialize.
- Provide a developer-facing feature flag or debug toggle for enabling, disabling, and alignment-checking the 3D player.
- Use an orthographic Three camera to preserve arena readability and camera alignment.
- Create a repo-owned procedural low-poly prototype player model that improves on the current character direction.
- Shape the renderer contract so the procedural model can later be replaced by a GLB player model.
- Mirror the existing player action states: idle, run, attack, and dash.
- Verify the result in browser gameplay, not only through build checks.

## Out Of Scope

- Runtime 3D gameplay, 3D collision, or Three-owned simulation.
- Rendering Bugs or Hoppers in Three.js.
- Rendering projectiles, telegraphs, refund aura, arena terrain, pillars, extraction gate, Attack Queues, or HUD in Three.js.
- Natural depth interleaving between the Three-rendered player and Phaser-rendered terrain.
- Replacing Collapse ghost replay with a 3D model.
- Moving damage, death, Refund, or Collapse presentation into Three.js.
- Adding Babylon.js, React Three Fiber, Drei, a Three physics package, or Three post-processing.
- Final production character art.

## Domain Terms

- **3D Character Visual Layer**: cosmetic arena rendering layer for low-poly character models while the arena simulation remains authoritative elsewhere.
- **Dash**: the existing free repositioning move, still owned by Phaser state and controls.
- **Collapse**: the existing arena state restoration system, still owned by authoritative arena snapshots.
- **Bug** and **Hopper**: existing arena enemies that remain Phaser-rendered in this slice.

## Rendering Architecture

The first slice uses a separate transparent Three.js rendering surface layered with the existing Phaser canvas inside `#game-root`.

- Phaser remains the source of truth for player position, velocity, facing, action state, and camera.
- The Three layer mirrors the current Phaser player state every arena frame.
- If mirrored Three state disagrees with Phaser state, Phaser state wins.
- The Three canvas should not capture input.
- DOM HUD elements remain above both rendering surfaces.
- The Phaser player sprite remains present as the Arcade Physics body and fallback visual.
- A debug alignment mode should show both the Phaser sprite and the 3D model at the same time.

## Camera And Coordinate Mapping

The first slice must make camera alignment a hard acceptance criterion.

- Phaser world `x/y` maps to the 3D player's ground position.
- The Three camera follows Phaser camera scroll, zoom, and browser scaling closely enough that the 3D player appears attached to the Phaser physics proxy.
- The Three camera uses an orthographic character view.
- The 3D player should remain aligned during movement, Dash, attack lock, camera follow, and traversal near the extraction area.
- Terrain occlusion and display-list interleaving are known limitations of the first slice.

## Player Model Direction

The first model should be a decent prototype player model rather than a throwaway placeholder.

- Preserve the current cyber-feudal player direction.
- Use a hooded or armored silhouette.
- Use dark corporate armor with teal, pink, and gold accent lights.
- Use exaggerated low-poly shapes that read clearly at normal arena scale.
- Prioritize gameplay readability over close-up fidelity.
- Treat the first model as repo-owned prototype art, not final art.

## Asset Strategy

The first implementation may build the low-poly prototype model procedurally in Three.js for speed. The visual contract should still support later replacement with an authored GLB model.

Future GLB contract:

- One player model file.
- Required clips: `idle`, `run`, `attack`, `dash`.
- Optional clips: `hit`, `death`.
- Feet or ground contact at local origin.
- Documented forward direction.
- Flat or minimally shaded low-poly materials.
- No gameplay metadata embedded in the model.

## Action State Mapping

The 3D player represents only the existing four player action states in the first slice:

| Existing state | 3D presentation |
| --- | --- |
| `idle` | stance, breathing pose, or subtle idle loop |
| `run` | movement loop or procedural stride pose |
| `attack` | short committed attack pose |
| `dash` | forward-leaning dash pose suitable for existing Phaser dash effects |

Facing should follow the existing arena facing calculation. The 3D model does not introduce new player states.

## Feature Flag And Fallback

The first slice is gated by a developer-facing toggle.

Suggested controls:

- `?player3d=1`: force 3D player on.
- `?player3d=0`: force 3D player off.
- `?player3dDebug=1`: show both the 3D player and Phaser sprite for alignment checks.

Fallback rules:

- If Three.js initialization fails, show the Phaser player sprite.
- If the 3D model fails to create or load, show the Phaser player sprite.
- Disabling the feature should require no gameplay changes.
- The arena must remain playable without the 3D layer.

## Performance Target

The first slice should preserve stable 60 FPS desktop arena play.

- Render one Three.js player model only.
- Avoid Three post-processing.
- Use minimal lights and materials.
- Keep geometry and texture footprint conservative.
- Prefer simple flat-shaded materials for the procedural prototype.
- Use browser visual verification and available diagnostics to check frame stability.

## Acceptance Criteria

- The game builds successfully with Three.js installed.
- The arena loads with the 3D player disabled.
- The arena loads with the 3D player enabled.
- The arena remains playable if the 3D layer fails and falls back to the Phaser sprite.
- With 3D enabled, the live player appears as a low-poly 3D character at normal arena scale.
- The 3D player is visually aligned with the Phaser physics proxy during idle, movement, Dash, and attack.
- Camera follow, browser scaling, and arena scroll do not visibly detach the 3D player from authoritative player position.
- Debug alignment mode can show both the Phaser sprite and 3D model.
- Bugs, Hoppers, projectiles, telegraphs, terrain, HUD, and Collapse ghost replay remain Phaser-rendered.
- The first slice preserves stable 60 FPS desktop arena play during normal combat inspection.
- Browser screenshots or manual visual checks confirm the 3D player is visible, scaled correctly, and readable.

## Test Notes

Suggested implementation checks:

- Build check after adding Three.js.
- Manual browser check with `?player3d=0`.
- Manual browser check with `?player3d=1`.
- Manual browser check with `?player3dDebug=1`.
- Arena movement check across normal WASD movement, Dash, Statement attack, Function attack, and extraction traversal.
- Fallback check by forcing the Three layer to disable or fail initialization.
- Screenshot check at the normal desktop viewport to confirm visibility and alignment.
