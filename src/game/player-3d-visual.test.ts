import assert from "node:assert/strict";
import test from "node:test";
import {
  mapPlayer3dScreenPosition,
  player3dFacingYaw,
  resolvePlayer3dOptions,
  resolvePlayer3dPresentation,
  resolvePlayer3dVisualState,
} from "./player-3d-visual.ts";

test("3D player feature flags can force disabled, enabled, or debug alignment mode", () => {
  assert.deepEqual(resolvePlayer3dOptions(""), {
    enabled: false,
    debugAlignment: false,
  });

  assert.deepEqual(resolvePlayer3dOptions("?player3d=0"), {
    enabled: false,
    debugAlignment: false,
  });

  assert.deepEqual(resolvePlayer3dOptions("?player3d=1"), {
    enabled: true,
    debugAlignment: false,
  });

  assert.deepEqual(resolvePlayer3dOptions("?player3dDebug=1"), {
    enabled: true,
    debugAlignment: true,
  });
});

test("3D player visual state follows authoritative player action priority", () => {
  assert.equal(
    resolvePlayer3dVisualState({
      position: { x: 20, y: 30 },
      velocity: { x: 0, y: 0 },
      facing: "s",
      angle: 0,
      dashTimer: 0,
      playerAttackTimer: 0,
    }).action,
    "idle",
  );

  assert.equal(
    resolvePlayer3dVisualState({
      position: { x: 20, y: 30 },
      velocity: { x: 17, y: 0 },
      facing: "e",
      angle: 0,
      dashTimer: 0,
      playerAttackTimer: 0,
    }).action,
    "run",
  );

  assert.equal(
    resolvePlayer3dVisualState({
      position: { x: 20, y: 30 },
      velocity: { x: 17, y: 0 },
      facing: "e",
      angle: 0,
      dashTimer: 0,
      playerAttackTimer: 0.1,
    }).action,
    "attack",
  );

  assert.equal(
    resolvePlayer3dVisualState({
      position: { x: 20, y: 30 },
      velocity: { x: 17, y: 0 },
      facing: "e",
      angle: 0,
      dashTimer: 0.1,
      playerAttackTimer: 0.1,
    }).action,
    "dash",
  );
});

test("3D player presentation keeps the Phaser proxy visible for disabled, debug, and fallback states", () => {
  assert.deepEqual(
    resolvePlayer3dPresentation({
      options: { enabled: false, debugAlignment: false },
      layerReady: false,
    }),
    { show3dPlayer: false, showPhaserProxy: true },
  );

  assert.deepEqual(
    resolvePlayer3dPresentation({
      options: { enabled: true, debugAlignment: false },
      layerReady: true,
    }),
    { show3dPlayer: true, showPhaserProxy: false },
  );

  assert.deepEqual(
    resolvePlayer3dPresentation({
      options: { enabled: true, debugAlignment: true },
      layerReady: true,
    }),
    { show3dPlayer: true, showPhaserProxy: true },
  );

  assert.deepEqual(
    resolvePlayer3dPresentation({
      options: { enabled: true, debugAlignment: false },
      layerReady: false,
    }),
    { show3dPlayer: false, showPhaserProxy: true },
  );
});

test("3D player screen position follows Phaser camera scroll and zoom", () => {
  assert.deepEqual(
    mapPlayer3dScreenPosition({
      position: { x: 320, y: 240 },
      camera: { scrollX: 120, scrollY: 40, zoom: 1 },
    }),
    { x: 200, y: 200 },
  );

  assert.deepEqual(
    mapPlayer3dScreenPosition({
      position: { x: 320, y: 240 },
      camera: { scrollX: 120, scrollY: 40, zoom: 2 },
    }),
    { x: 400, y: 400 },
  );
});

test("3D player facing maps eight arena directions to model yaw", () => {
  assert.equal(player3dFacingYaw("s"), 0);
  assert.equal(player3dFacingYaw("e"), Math.PI / 2);
  assert.equal(player3dFacingYaw("n"), Math.PI);
  assert.equal(player3dFacingYaw("w"), -Math.PI / 2);
  assert.equal(player3dFacingYaw("sw"), -Math.PI / 4);
  assert.equal(player3dFacingYaw("ne"), Math.PI * 0.75);
});
