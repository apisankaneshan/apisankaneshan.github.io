import * as THREE from "three";
import { ConfettiSystem } from "@/types/room";
import {
  BOX_HEIGHT,
  CONFETTI_COLORS,
  CONFETTI_COUNT,
  CONFETTI_LIFE,
  STAGE_Z,
} from "./constants";
import { smooth } from "./math";

export function buildConfetti(scene: THREE.Scene): ConfettiSystem {
  const mesh = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.06, 0.03),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
    CONFETTI_COUNT
  );
  const color = new THREE.Color();
  for (let i = 0; i < CONFETTI_COUNT; i++) {
    mesh.setColorAt(i, color.setHex(CONFETTI_COLORS[i % CONFETTI_COLORS.length]));
  }
  mesh.visible = false;
  mesh.frustumCulled = false;
  scene.add(mesh);

  const pos = new Float32Array(CONFETTI_COUNT * 3);
  const vel = new Float32Array(CONFETTI_COUNT * 3);
  const rot = new Float32Array(CONFETTI_COUNT * 3);
  const spin = new Float32Array(CONFETTI_COUNT * 3);
  const landed = new Uint8Array(CONFETTI_COUNT);

  const spawn = () => {
    for (let i = 0; i < CONFETTI_COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const outward = 0.8 + Math.random() * 2.2;
      pos[i * 3] = (Math.random() - 0.5) * 0.3;
      pos[i * 3 + 1] = BOX_HEIGHT + 0.1;
      pos[i * 3 + 2] = STAGE_Z + (Math.random() - 0.5) * 0.3;
      vel[i * 3] = Math.cos(a) * outward;
      vel[i * 3 + 1] = 2.5 + Math.random() * 3.2;
      vel[i * 3 + 2] = Math.sin(a) * outward * 0.55;
      for (let k = 0; k < 3; k++) {
        rot[i * 3 + k] = Math.random() * Math.PI * 2;
        spin[i * 3 + k] = (Math.random() - 0.5) * 14;
      }
      landed[i] = 0;
    }
  };

  const dummy = new THREE.Object3D();
  const update = (age: number, dt: number) => {
    const fade = 1 - smooth(CONFETTI_LIFE - 0.4, CONFETTI_LIFE, age);
    for (let i = 0; i < CONFETTI_COUNT; i++) {
      const o = i * 3;
      if (!landed[i]) {
        vel[o + 1] -= 7 * dt;
        const drag = 1 - 1.2 * dt;
        vel[o] *= drag;
        vel[o + 2] *= drag;
        pos[o] += vel[o] * dt;
        pos[o + 1] += vel[o + 1] * dt;
        pos[o + 2] += vel[o + 2] * dt;
        rot[o] += spin[o] * dt;
        rot[o + 1] += spin[o + 1] * dt;
        rot[o + 2] += spin[o + 2] * dt;
        if (pos[o + 1] < 0.012) {
          pos[o + 1] = 0.012;
          landed[i] = 1;
        }
      }
      dummy.position.set(pos[o], pos[o + 1], pos[o + 2]);
      if (landed[i]) dummy.rotation.set(-Math.PI / 2, 0, rot[o + 2]);
      else dummy.rotation.set(rot[o], rot[o + 1], rot[o + 2]);
      dummy.scale.setScalar(fade);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  return { mesh, spawn, update };
}