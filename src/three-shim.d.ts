declare module "three" {
  export * from "three/src/Three.js";
}

declare module "three/src/Three.js" {
  export class Scene {
    add(...object: Object3D[]): void;
    traverse(callback: (object: Object3D) => void): void;
    readonly children: Object3D[];
  }

  export abstract class Object3D {
    position: Vector3;
    rotation: Euler;
    scale: Vector3;
    visible: boolean;
    parent: Object3D | null;
    readonly children: Object3D[];
    add(...object: Object3D[]): void;
    remove(...object: Object3D[]): void;
  }

  export class Group extends Object3D {
    traverse(callback: (object: Object3D) => void): void;
  }

  export abstract class Mesh extends Object3D {
    geometry: BufferGeometry;
    material: Material | Material[];
  }

  export class BufferGeometry {
    dispose(): void;
  }

  export interface Material {
    dispose(): void;
  }

  export class Vector2 {
    x: number;
    y: number;
    constructor(x?: number, y?: number);
    set(x: number, y: number): this;
  }

  export class Vector3 {
    x: number;
    y: number;
    z: number;
    constructor(x?: number, y?: number, z?: number);
    set(x: number, y: number, z: number): this;
    setScalar(scalar: number): this;
    copy(v: Vector3): this;
    clone(): Vector3;
  }

  export class Euler {
    x: number;
    y: number;
    z: number;
    order: string;
  }

  export class Box3 {
    min: Vector3;
    max: Vector3;
    constructor();
    setFromObject(object: Object3D): this;
    getCenter(target: Vector3): Vector3;
    getSize(target: Vector3): Vector3;
  }

  export abstract class Camera extends Object3D {
    updateProjectionMatrix(): void;
    lookAt(x: number | Vector3, y?: number, z?: number): void;
  }

  export class OrthographicCamera extends Camera {
    left: number;
    right: number;
    top: number;
    bottom: number;
    near: number;
    far: number;
    constructor(left?: number, right?: number, top?: number, bottom?: number, near?: number, far?: number);
  }

  export class WebGLRenderer {
    domElement: HTMLCanvasElement;
    constructor(parameters?: {
      alpha?: boolean;
      antialias?: boolean;
    });
    setClearColor(color: number, alpha: number): void;
    setPixelRatio(value: number): void;
    setSize(width: number, height: number, updateStyle?: boolean): void;
    render(scene: Scene, camera: Camera): void;
    dispose(): void;
  }

  export class AmbientLight extends Object3D {
    constructor(color?: number, intensity?: number);
  }

  export class DirectionalLight extends Object3D {
    position: Vector3;
    castShadow: boolean;
    constructor(color?: number, intensity?: number);
  }

  export class AnimationMixer {
    constructor(root: Object3D);
    clipAction(clip: AnimationClip): AnimationAction;
    update(deltaTimeInSeconds: number): void;
    stopAllAction(): void;
  }

  export class AnimationClip {
    name: string;
    duration: number;
    tracks: unknown[];
  }

  export class AnimationAction {
    play(): this;
    reset(): this;
    fadeIn(duration: number): this;
    fadeOut(duration: number): this;
    setLoop(loop: number, repetitions: number): this;
    clampWhenFinished: boolean;
  }

  export const LoopRepeat: number;
  export const LoopOnce: number;
}

declare module "three/examples/jsm/loaders/GLTFLoader.js" {
  import { Group, AnimationClip } from "three/src/Three.js";

  export class GLTFLoader {
    loadAsync(url: string): Promise<{
      scene: Group;
      animations: AnimationClip[];
    }>;
  }
}
