import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { GAME_HEIGHT, GAME_WIDTH } from "./constants";

export type FrogWizardAction = "idle" | "run" | "attack" | "dash" | "dead" | "hit";

const ANIM_MAP: Record<FrogWizardAction, string> = {
  idle: "Alert",
  run: "Running",
  attack: "Attack",
  dash: "RunFast",
  dead: "Dead",
  hit: "BeHit_FlyUp",
};

const ONE_SHOT_ACTIONS: ReadonlySet<FrogWizardAction> = new Set([
  "attack",
  "dash",
  "dead",
  "hit",
]);

const MODEL_PIXEL_HEIGHT = 110;

export class FrogWizardRenderer {
  private scene: THREE.Scene;
  private camera: THREE.OrthographicCamera;
  private renderer: THREE.WebGLRenderer;
  private mixer: THREE.AnimationMixer | null = null;
  private model: THREE.Group | null = null;
  private pivot: THREE.Group;
  private clips: Map<string, THREE.AnimationClip> = new Map();
  private activeAction: THREE.AnimationAction | null = null;
  private currentAction: FrogWizardAction | null = null;
  private _ready = false;
  private timeMs = 0;

  get ready(): boolean {
    return this._ready;
  }

  constructor() {
    this.scene = new THREE.Scene();

    this.camera = new THREE.OrthographicCamera(
      0,
      GAME_WIDTH,
      GAME_HEIGHT,
      0,
      -500,
      500,
    );
    this.camera.position.set(0, 0, 120);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(GAME_WIDTH, GAME_HEIGHT, false);

    const el = this.renderer.domElement;
    el.className = "player-3d-layer";
    el.setAttribute("aria-hidden", "true");

    this.scene.add(new THREE.AmbientLight(0x7bd8d4, 1.15));
    const key = new THREE.DirectionalLight(0xe8fff7, 2.2);
    key.position.set(-90, -140, 180);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0xff4fa4, 1.35);
    rim.position.set(120, -60, 120);
    this.scene.add(rim);

    this.pivot = new THREE.Group();
    this.pivot.rotation.order = "YXZ";
    this.scene.add(this.pivot);
  }

  mount(container: HTMLElement): void {
    container.appendChild(this.renderer.domElement);
  }

  async load(baseUrl: string): Promise<void> {
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(`${baseUrl}models/frog-wizard.glb`);

    this.model = gltf.scene;

    const box = new THREE.Box3().setFromObject(this.model);
    const size = box.getSize(new THREE.Vector3());
    const scale = MODEL_PIXEL_HEIGHT / size.y;
    this.model.scale.setScalar(scale);

    const scaledBox = new THREE.Box3().setFromObject(this.model);
    const center = scaledBox.getCenter(new THREE.Vector3());
    this.model.position.set(-center.x, -scaledBox.min.y, -center.z);

    this.pivot.add(this.model);

    this.mixer = new THREE.AnimationMixer(this.model);
    for (const clip of gltf.animations) {
      this.clips.set(clip.name, clip);
    }

    this.playAnimation("idle");
    this._ready = true;
  }

  setScreenPosition(
    worldX: number,
    worldY: number,
    scrollX: number,
    scrollY: number,
    zoom: number,
  ): void {
    const screenX = (worldX - scrollX) * zoom;
    const screenY = (worldY - scrollY) * zoom;
    const bob =
      this.currentAction === "run"
        ? Math.sin(this.timeMs * 0.026) * 3
        : 0;
    this.pivot.position.set(screenX, GAME_HEIGHT - screenY - 24 * zoom + bob * zoom, 0);
    this.pivot.scale.setScalar(zoom);
  }

  setDirection(angle: number): void {
    if (!this.model) return;
    this.model.rotation.y = -angle + Math.PI / 2;
  }

  playAnimation(action: FrogWizardAction): void {
    if (!this.mixer || action === this.currentAction) return;

    const clip = this.clips.get(ANIM_MAP[action]);
    if (!clip) return;

    const prev = this.activeAction;
    this.activeAction = this.mixer.clipAction(clip);

    if (prev && prev !== this.activeAction) {
      prev.fadeOut(0.15);
    }

    this.activeAction.reset().fadeIn(0.15).play();

    if (ONE_SHOT_ACTIONS.has(action)) {
      this.activeAction.setLoop(THREE.LoopOnce, 1);
      this.activeAction.clampWhenFinished = true;
    } else {
      this.activeAction.setLoop(THREE.LoopRepeat, Infinity);
    }

    this.currentAction = action;
  }

  update(deltaMs: number): void {
    if (!this._ready || !this.mixer) return;
    this.timeMs += deltaMs;
    this.mixer.update(deltaMs / 1000);
    this.renderer.render(this.scene, this.camera);
  }

  resize(width: number, height: number): void {
    this.camera.left = 0;
    this.camera.right = width;
    this.camera.top = height;
    this.camera.bottom = 0;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  destroy(): void {
    this.mixer?.stopAllAction();
    this.pivot.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material)
          ? obj.material
          : [obj.material];
        mats.forEach((m) => m.dispose());
      }
    });
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
