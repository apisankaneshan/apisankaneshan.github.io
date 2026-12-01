import * as THREE from "three";
import { GiftRig, WallSide } from "@/types/room";
import {
  BOX_HEIGHT,
  BOX_SIZE,
  LID_HEIGHT,
  STAGE_Z,
  WALL_THICKNESS,
} from "./constants";

export function buildGift(scene: THREE.Scene): GiftRig {
  const boxMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45 });
  const lidMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.4 });

  const S = BOX_SIZE;
  const H = BOX_HEIGHT;
  const T = WALL_THICKNESS;

  const group = new THREE.Group();
  group.name = "gift";
  group.position.set(0, 0, STAGE_Z);

  const bottom = new THREE.Mesh(new THREE.BoxGeometry(S, 0.02, S), boxMat);
  bottom.position.y = 0.01;
  bottom.castShadow = true;
  bottom.receiveShadow = true;
  group.add(bottom);

  const makeWall = (side: WallSide): THREE.Group => {
    const alongZ = side === "front" || side === "back";
    const sign = side === "front" || side === "right" ? 1 : -1;
    const g = new THREE.Group();

    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(alongZ ? S : T, H, alongZ ? T : S - T),
      boxMat
    );
    wall.position.y = H / 2;
    wall.castShadow = true;
    g.add(wall);

    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(alongZ ? 0.12 : 0.01, H, alongZ ? 0.01 : 0.12),
      ribbonMat
    );
    strip.position.y = H / 2;
    if (alongZ) strip.position.z = sign * (T / 2 + 0.005);
    else strip.position.x = sign * (T / 2 + 0.005);
    g.add(strip);

    if (alongZ) g.position.z = (sign * S) / 2;
    else g.position.x = (sign * S) / 2;
    group.add(g);
    return g;
  };

  const walls: Record<WallSide, THREE.Group> = {
    front: makeWall("front"),
    back: makeWall("back"),
    left: makeWall("left"),
    right: makeWall("right"),
  };

  const lid = new THREE.Group();
  const lidY = H + LID_HEIGHT / 2 + 0.002;
  lid.position.y = lidY;

  const lidMesh = new THREE.Mesh(
    new THREE.BoxGeometry(S + 0.08, LID_HEIGHT, S + 0.08),
    lidMat
  );
  lidMesh.castShadow = true;
  lid.add(lidMesh);

  const ribbonA = new THREE.Mesh(
    new THREE.BoxGeometry(S + 0.09, LID_HEIGHT + 0.004, 0.12),
    ribbonMat
  );
  const ribbonB = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, LID_HEIGHT + 0.004, S + 0.09),
    ribbonMat
  );
  lid.add(ribbonA, ribbonB);

  const loopGeometry = new THREE.TorusGeometry(0.085, 0.028, 12, 28);
  const loopL = new THREE.Mesh(loopGeometry, ribbonMat);
  loopL.position.set(-0.1, LID_HEIGHT / 2 + 0.09, 0);
  loopL.rotation.z = -0.35;
  loopL.scale.set(1, 1.2, 0.9);
  loopL.castShadow = true;

  const loopR = new THREE.Mesh(loopGeometry, ribbonMat);
  loopR.position.set(0.1, LID_HEIGHT / 2 + 0.09, 0);
  loopR.rotation.z = 0.35;
  loopR.scale.set(1, 1.2, 0.9);
  loopR.castShadow = true;

  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), ribbonMat);
  knot.position.y = LID_HEIGHT / 2 + 0.05;
  lid.add(loopL, loopR, knot);
  group.add(lid);

  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(S * 1.3, 1.2, S * 1.3),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.y = 0.55;
  group.add(hit);

  scene.add(group);
  return { group, walls, lid, lidY, hit };
}