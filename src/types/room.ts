import * as THREE from "three";

export type WallSide = "front" | "back" | "left" | "right";

export interface GiftRig {
  group: THREE.Group;
  walls: Record<WallSide, THREE.Group>;
  lid: THREE.Group;
  lidY: number;
  hit: THREE.Mesh;
}

export interface ConfettiSystem {
  mesh: THREE.InstancedMesh;
  spawn: () => void;
  update: (age: number, dt: number) => void;
}

export interface OrbConfig {
  color: number;
  label: string;
  dot: string;
}

export interface OrbSplashState {
  index: number;
  x: number;
  y: number;
}