import * as THREE from "three";

export function buildRoom(scene: THREE.Scene): void {
  const W = 30;
  const D = 16;
  const H = 3.6;
  const backZ = -3;
  const centerZ = backZ + D / 2;

  const white = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), white);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, centerZ);
  scene.add(floor);

  const shadowCatcher = new THREE.Mesh(
    new THREE.PlaneGeometry(W, D),
    new THREE.ShadowMaterial({ opacity: 0.16 })
  );
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.set(0, 0.002, centerZ);
  shadowCatcher.receiveShadow = true;
  scene.add(shadowCatcher);

  const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H * 2), white);
  back.position.set(0, H, backZ);
  scene.add(back);
}