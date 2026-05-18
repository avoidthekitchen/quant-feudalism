export type Player3dOptions = {
  enabled: boolean;
  debugAlignment: boolean;
};

export type Player3dAction = "idle" | "run" | "attack" | "dash";

export type Player3dFacing = "s" | "se" | "e" | "ne" | "n" | "nw" | "w" | "sw";

export type Player3dPoint = {
  x: number;
  y: number;
};

export type Player3dAuthoritativeState = {
  position: Player3dPoint;
  velocity: Player3dPoint;
  facing: Player3dFacing;
  angle: number;
  dashTimer: number;
  playerAttackTimer: number;
};

export type Player3dVisualState = {
  position: Player3dPoint;
  velocity: Player3dPoint;
  facing: Player3dFacing;
  angle: number;
  action: Player3dAction;
};

export type Player3dPresentationRequest = {
  options: Player3dOptions;
  layerReady: boolean;
};

export type Player3dPresentation = {
  show3dPlayer: boolean;
  showPhaserProxy: boolean;
};

export type Player3dCameraState = {
  scrollX: number;
  scrollY: number;
  zoom: number;
};

export function resolvePlayer3dOptions(search: string): Player3dOptions {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const debugAlignment = params.get("player3dDebug") === "1";

  return {
    enabled: debugAlignment || params.get("player3d") === "1",
    debugAlignment,
  };
}

export function mapPlayer3dScreenPosition({
  position,
  camera,
}: {
  position: Player3dPoint;
  camera: Player3dCameraState;
}): Player3dPoint {
  return {
    x: (position.x - camera.scrollX) * camera.zoom,
    y: (position.y - camera.scrollY) * camera.zoom,
  };
}

export function player3dFacingYaw(facing: Player3dFacing): number {
  const yawByFacing: Record<Player3dFacing, number> = {
    s: 0,
    se: Math.PI / 4,
    e: Math.PI / 2,
    ne: Math.PI * 0.75,
    n: Math.PI,
    nw: -Math.PI * 0.75,
    w: -Math.PI / 2,
    sw: -Math.PI / 4,
  };

  return yawByFacing[facing];
}

export function resolvePlayer3dPresentation({
  options,
  layerReady,
}: Player3dPresentationRequest): Player3dPresentation {
  const show3dPlayer = options.enabled && layerReady;

  return {
    show3dPlayer,
    showPhaserProxy: !show3dPlayer || options.debugAlignment,
  };
}

export function resolvePlayer3dVisualState(
  state: Player3dAuthoritativeState,
): Player3dVisualState {
  const speed = Math.hypot(state.velocity.x, state.velocity.y);
  const action: Player3dAction =
    state.dashTimer > 0
      ? "dash"
      : state.playerAttackTimer > 0
        ? "attack"
        : speed > 16
          ? "run"
          : "idle";

  return {
    position: state.position,
    velocity: state.velocity,
    facing: state.facing,
    angle: state.angle,
    action,
  };
}
