import * as THREE from "three";
import {
  mapPlayer3dScreenPosition,
  player3dFacingYaw,
  type Player3dCameraState,
  type Player3dVisualState,
} from "./player-3d-visual";

type Player3dLayerOptions = {
  parent: HTMLElement;
  width: number;
  height: number;
};

type Player3dParts = {
  root: THREE.Group;
  torso: THREE.Mesh;
  hood: THREE.Mesh;
  head: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  blade: THREE.Mesh;
  backGlyph: THREE.Mesh;
};

export class Player3dLayer {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.OrthographicCamera;
  private readonly parts: Player3dParts;
  private width: number;
  private height: number;
  private timeMs = 0;

  constructor({ parent, width, height }: Player3dLayerOptions) {
    this.width = width;
    this.height = height;
    this.camera = new THREE.OrthographicCamera(0, width, 0, height, -500, 500);
    this.camera.position.set(0, 0, 120);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.domElement.className = "player-3d-layer";
    this.renderer.domElement.setAttribute("aria-hidden", "true");
    parent.appendChild(this.renderer.domElement);

    this.scene.add(new THREE.AmbientLight(0x7bd8d4, 1.15));

    const key = new THREE.DirectionalLight(0xe8fff7, 2.2);
    key.position.set(-90, -140, 180);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0xff4fa4, 1.35);
    rim.position.set(120, -60, 120);
    this.scene.add(rim);

    this.parts = createPrototypePlayerModel();
    this.scene.add(this.parts.root);
  }

  get ready(): boolean {
    return true;
  }

  update({
    visualState,
    cameraState,
    width,
    height,
    deltaMs,
    visible,
  }: {
    visualState: Player3dVisualState;
    cameraState: Player3dCameraState;
    width: number;
    height: number;
    deltaMs: number;
    visible: boolean;
  }): void {
    this.timeMs += deltaMs;
    this.resize(width, height);
    this.parts.root.visible = visible;

    if (!visible) {
      this.renderer.render(this.scene, this.camera);
      return;
    }

    const screen = mapPlayer3dScreenPosition({
      position: visualState.position,
      camera: cameraState,
    });
    const scale = cameraState.zoom;
    const bob = visualState.action === "run" ? Math.sin(this.timeMs * 0.026) * 3 : 0;
    this.parts.root.position.set(screen.x, screen.y + 24 + bob * scale, 0);
    this.parts.root.scale.setScalar(scale);
    this.parts.root.rotation.set(0, player3dFacingYaw(visualState.facing), 0);

    applyPrototypePose(this.parts, visualState, this.timeMs);
    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.parts.root.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) {
        return;
      }

      object.geometry.dispose();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => material.dispose());
    });
    this.renderer.domElement.remove();
    this.renderer.dispose();
  }

  private resize(width: number, height: number): void {
    if (width === this.width && height === this.height) {
      return;
    }

    this.width = width;
    this.height = height;
    this.camera.left = 0;
    this.camera.right = width;
    this.camera.top = 0;
    this.camera.bottom = height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }
}

function createPrototypePlayerModel(): Player3dParts {
  const root = new THREE.Group();
  root.rotation.order = "YXZ";

  const armor = material(0x0b111a);
  const armorMid = material(0x172432);
  const black = material(0x05080d);
  const plate = material(0xa92746);
  const teal = material(0x60ffd3, 0x60ffd3, 0.55);
  const pink = material(0xff4fa4, 0xff4fa4, 0.45);
  const gold = material(0xffcf66, 0xffcf66, 0.35);
  const visor = material(0xeaffff, 0x60ffd3, 0.7);

  const leftLeg = box(12, 32, 12, black);
  leftLeg.position.set(-10, -18, 0);
  root.add(leftLeg);

  const rightLeg = box(12, 32, 12, armorMid);
  rightLeg.position.set(10, -18, 0);
  root.add(rightLeg);

  const torso = box(42, 52, 22, armor);
  torso.position.set(0, -52, 0);
  torso.rotation.z = -0.08;
  root.add(torso);

  const chest = box(26, 36, 24, armorMid);
  chest.position.set(0, -55, 1);
  root.add(chest);

  const sash = box(7, 44, 26, teal);
  sash.position.set(10, -56, 3);
  sash.rotation.z = -0.08;
  root.add(sash);

  const plateLeft = box(11, 28, 10, plate);
  plateLeft.position.set(-25, -58, 0);
  root.add(plateLeft);

  const leftArm = box(10, 36, 10, black);
  leftArm.position.set(-31, -52, 0);
  leftArm.rotation.z = 0.28;
  root.add(leftArm);

  const rightArm = box(10, 38, 10, black);
  rightArm.position.set(31, -52, 0);
  rightArm.rotation.z = -0.4;
  root.add(rightArm);

  const blade = box(4, 48, 4, teal);
  blade.position.set(44, -66, 0);
  blade.rotation.z = -0.72;
  root.add(blade);

  const hood = new THREE.Mesh(new THREE.ConeGeometry(24, 30, 4), black);
  hood.position.set(0, -92, 0);
  hood.rotation.y = Math.PI / 4;
  root.add(hood);

  const head = box(24, 18, 18, armorMid);
  head.position.set(0, -88, 1);
  root.add(head);

  const visorMesh = box(21, 5, 4, visor);
  visorMesh.position.set(0, -90, 11);
  root.add(visorMesh);

  const backGlyph = box(5, 58, 5, pink);
  backGlyph.position.set(-13, -58, -14);
  root.add(backGlyph);

  const ankleLeft = box(12, 4, 14, gold);
  ankleLeft.position.set(-10, -3, 2);
  root.add(ankleLeft);

  const ankleRight = box(12, 4, 14, gold);
  ankleRight.position.set(10, -3, 2);
  root.add(ankleRight);

  root.position.set(0, 0, 0);
  return {
    root,
    torso,
    hood,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    blade,
    backGlyph,
  };
}

function applyPrototypePose(
  parts: Player3dParts,
  visualState: Player3dVisualState,
  timeMs: number,
): void {
  const cycle = Math.sin(timeMs * 0.026);
  const idle = Math.sin(timeMs * 0.004);

  parts.root.rotation.z = 0;
  parts.torso.position.y = -52 + idle * 1.2;
  parts.head.position.y = -88 + idle * 1.2;
  parts.hood.position.y = -92 + idle * 1.2;
  parts.backGlyph.scale.y = 1;
  parts.blade.visible = true;

  if (visualState.action === "run") {
    parts.leftLeg.rotation.x = cycle * 0.45;
    parts.rightLeg.rotation.x = -cycle * 0.45;
    parts.leftArm.rotation.z = 0.25 - cycle * 0.16;
    parts.rightArm.rotation.z = -0.4 + cycle * 0.2;
    return;
  }

  if (visualState.action === "attack") {
    parts.leftLeg.rotation.x = -0.12;
    parts.rightLeg.rotation.x = 0.16;
    parts.leftArm.rotation.z = 0.4;
    parts.rightArm.rotation.z = -1.25;
    parts.blade.rotation.z = -1.2;
    parts.blade.scale.y = 1.18;
    return;
  }

  if (visualState.action === "dash") {
    parts.root.rotation.z = -0.18;
    parts.leftLeg.rotation.x = -0.55;
    parts.rightLeg.rotation.x = -0.22;
    parts.leftArm.rotation.z = 0.62;
    parts.rightArm.rotation.z = -0.85;
    parts.backGlyph.scale.y = 1.35;
    return;
  }

  parts.leftLeg.rotation.x = 0;
  parts.rightLeg.rotation.x = 0;
  parts.leftArm.rotation.z = 0.28 + idle * 0.04;
  parts.rightArm.rotation.z = -0.4 - idle * 0.05;
  parts.blade.rotation.z = -0.72;
  parts.blade.scale.y = 1;
}

function box(
  width: number,
  height: number,
  depth: number,
  meshMaterial: THREE.Material,
): THREE.Mesh {
  return new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), meshMaterial);
}

function material(color: number, emissive = 0x000000, emissiveIntensity = 0): THREE.MeshLambertMaterial {
  return new THREE.MeshLambertMaterial({
    color,
    emissive,
    emissiveIntensity,
    flatShading: true,
  });
}
