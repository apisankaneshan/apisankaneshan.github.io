import * as THREE from "three";

// Edit these to match the person. Colors are hex.
export const LOOK = {
  skin: 0xc68a5e,
  hair: 0x16110d,
  hairStyle: "short" as "short" | "none",
  glasses: false,
  shirt: 0x2563eb,
  pants: 0x1e293b,
  shoes: 0xf5f5f7,
};
export type Look = typeof LOOK;

// Cartoon figure built from primitives. Origin is on the floor between the feet,
// 1.7 units tall, facing +z. Every joint is its own group so it can be animated.
export type Character = {
  root: THREE.Group;
  neck: THREE.Group;
  shoulderL: THREE.Group;
  shoulderR: THREE.Group;
  elbowL: THREE.Group;
  elbowR: THREE.Group;
  hipL: THREE.Group;
  hipR: THREE.Group;
  kneeL: THREE.Group;
  kneeR: THREE.Group;
  gripL: THREE.Object3D;
  gripR: THREE.Object3D;
};

function limb(radius: number, length: number, material: THREE.Material) {
  const mesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(radius, Math.max(length - 2 * radius, 0.001), 8, 16),
    material
  );
  mesh.position.y = -length / 2;
  mesh.castShadow = true;
  return mesh;
}

function ball(
  radius: number,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  scale: [number, number, number] = [1, 1, 1]
) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 16), material);
  mesh.position.set(x, y, z);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  return mesh;
}

function buildArm(side: number, shirt: THREE.Material, skin: THREE.Material) {
  const shoulder = new THREE.Group();
  shoulder.position.set(side * 0.25, 1.12, 0);
  shoulder.rotation.z = side * 0.1;
  shoulder.add(limb(0.06, 0.3, shirt));

  const elbow = new THREE.Group();
  elbow.position.y = -0.3;
  elbow.add(limb(0.048, 0.3, skin));
  elbow.add(ball(0.07, skin, 0, -0.33, 0));
  const grip = new THREE.Object3D();
  grip.position.y = -0.36;
  elbow.add(grip);
  shoulder.add(elbow);
  return { shoulder, elbow, grip };
}

function buildLeg(side: number, pants: THREE.Material, shoes: THREE.Material) {
  const hip = new THREE.Group();
  hip.position.set(side * 0.1, 0.8, 0);
  hip.add(limb(0.085, 0.4, pants));

  const knee = new THREE.Group();
  knee.position.y = -0.4;
  knee.add(limb(0.07, 0.34, pants));
  knee.add(ball(0.08, shoes, 0, -0.35, 0.04, [1, 0.62, 1.7]));
  hip.add(knee);
  return { hip, knee };
}

export function buildCharacter(look: Look = LOOK): Character {
  const std = (color: number, roughness = 0.6) =>
    new THREE.MeshStandardMaterial({ color, roughness });
  const skin = std(look.skin, 0.7);
  const shirt = std(look.shirt);
  const pants = std(look.pants);
  const shoes = std(look.shoes, 0.5);
  const dark = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 });

  const root = new THREE.Group();
  root.name = "character";

  // Torso and pelvis.
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.1, 8, 20), shirt);
  torso.position.y = 1.0;
  torso.scale.z = 0.72;
  torso.castShadow = true;
  root.add(torso);
  root.add(ball(0.17, pants, 0, 0.8, 0, [1, 0.6, 0.72]));

  // Head: big for the cartoon look. Top of the head is at y = 1.70.
  const neck = new THREE.Group();
  neck.position.y = 1.22;
  const head = new THREE.Group();
  head.position.y = 0.23;
  head.add(ball(0.25, skin));
  head.add(ball(0.05, skin, -0.25, -0.01, 0, [0.5, 1, 1]));
  head.add(ball(0.05, skin, 0.25, -0.01, 0, [0.5, 1, 1]));
  head.add(ball(0.035, std(new THREE.Color(look.skin).multiplyScalar(0.9).getHex(), 0.7), 0, -0.03, 0.238));

  for (const side of [-1, 1]) {
    head.add(ball(0.034, dark, side * 0.09, 0.02, 0.222));
    head.add(ball(0.01, new THREE.MeshBasicMaterial({ color: 0xffffff }), side * 0.09 + 0.01, 0.032, 0.248));
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.014, 0.014), dark);
    brow.position.set(side * 0.09, 0.07, 0.225);
    brow.rotation.z = side * -0.12;
    head.add(brow);
  }

  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.01, 8, 20, Math.PI), dark);
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.05, 0.228);
  head.add(smile);

  if (look.hairStyle === "short") {
    const hairMat = std(look.hair, 0.8);
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.265, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
      hairMat
    );
    hair.rotation.x = -0.35;
    hair.position.y = 0.005;
    hair.castShadow = true;
    head.add(hair);
  }

  if (look.glasses) {
    for (const side of [-1, 1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 8, 24), dark);
      ring.position.set(side * 0.09, 0.02, 0.236);
      head.add(ring);
    }
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 6), dark);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.03, 0.238);
    head.add(bridge);
  }

  neck.add(head);
  root.add(neck);

  const armL = buildArm(-1, shirt, skin);
  const armR = buildArm(1, shirt, skin);
  const legL = buildLeg(-1, pants, shoes);
  const legR = buildLeg(1, pants, shoes);
  root.add(armL.shoulder, armR.shoulder, legL.hip, legR.hip);

  return {
    root,
    neck,
    shoulderL: armL.shoulder,
    shoulderR: armR.shoulder,
    elbowL: armL.elbow,
    elbowR: armR.elbow,
    hipL: legL.hip,
    hipR: legR.hip,
    kneeL: legL.knee,
    kneeR: legR.knee,
    gripL: armL.grip,
    gripR: armR.grip,
  };
}
