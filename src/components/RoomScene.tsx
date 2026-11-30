"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { buildCharacter } from "./character";

// Shadow falling from the top edge of the screen.
// Strength is the opacity at the very top; height is how far it reaches.
// Stops follow strength * (1 - t)^2, a soft ease-out to transparent.
const TOP_SHADOW_STRENGTH = 0.24;
const TOP_SHADOW_HEIGHT = "38%";
const TOP_SHADOW_STOPS = [0, 0.2, 0.4, 0.6, 0.8, 1]
  .map(
    (t) =>
      "rgba(0, 0, 0, " +
      (TOP_SHADOW_STRENGTH * (1 - t) ** 2).toFixed(4) +
      ") " +
      t * 100 +
      "%"
  )
  .join(", ");
const TOP_SHADOW: React.CSSProperties = {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  height: TOP_SHADOW_HEIGHT,
  background: "linear-gradient(to bottom, " + TOP_SHADOW_STOPS + ")",
};

// Phone, modeled at real-world size in meters, then scaled up so it reads on screen.
// The scene's back wall is at z = -3. A person will be about 1.7 units tall.
const PHONE_LENGTH = 0.147;
const PHONE_WIDTH = 0.0715;
const PHONE_THICKNESS = 0.0078;
const PHONE_RADIUS = 0.011;
const PHONE_BEVEL = 0.0007;
const PHONE_SCALE = 2.4;
const PHONE_Z = -0.5;
const PHONE_YAW_DEG = 90;

// How far above level the camera looks down at the phone, in degrees.
const CAMERA_ELEVATION_DEG = 5;
const CAMERA_ELEVATION = (CAMERA_ELEVATION_DEG * Math.PI) / 180;
// Where the phone and floor line sit, as a fraction of screen height up from the bottom.
const FLOOR_FROM_BOTTOM = 0.25;

// Character walk-in: starts off-screen left, stops beside the phone.
const WALK_START_X = -4.6;
const WALK_END_X = -0.55;
const WALK_DELAY = 0.5;
const WALK_SECONDS = 4.5;

function roundedRect(w: number, h: number, r: number) {
  const x = -w / 2;
  const y = -h / 2;
  const s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

function buildRoom(scene: THREE.Scene) {
  const W = 30;
  const D = 16;
  const H = 3.6;
  const backZ = -3;
  const centerZ = backZ + D / 2;

  // Floor and back wall are unlit white: no shading edge between them.
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), white);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, centerZ);
  scene.add(floor);

  // Shadow-only plane: invisible except where objects cast shadows.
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

function buildPhone(scene: THREE.Scene) {
  const group = new THREE.Group();
  group.name = "phone";

  // Body: portrait rounded slab. Top of the phone points to -z (away from camera).
  const bodyGeometry = new THREE.ExtrudeGeometry(
    roundedRect(PHONE_WIDTH, PHONE_LENGTH, PHONE_RADIUS),
    {
      depth: PHONE_THICKNESS - 2 * PHONE_BEVEL,
      bevelEnabled: true,
      bevelThickness: PHONE_BEVEL,
      bevelSize: PHONE_BEVEL,
      bevelSegments: 3,
      curveSegments: 24,
    }
  );
  bodyGeometry.rotateX(-Math.PI / 2);
  bodyGeometry.computeBoundingBox();
  bodyGeometry.translate(0, -(bodyGeometry.boundingBox?.min.y ?? 0), 0);

  const body = new THREE.Mesh(
    bodyGeometry,
    new THREE.MeshStandardMaterial({ color: 0xd7d7dc, roughness: 0.35, metalness: 0.25 })
  );
  body.castShadow = true;
  group.add(body);

  // Screen: separate mesh with 0..1 UVs so a texture can replace the material later.
  const inset = 0.0016;
  const screenW = PHONE_WIDTH - inset * 2;
  const screenH = PHONE_LENGTH - inset * 2;
  const screenGeometry = new THREE.ShapeGeometry(
    roundedRect(screenW, screenH, PHONE_RADIUS - inset),
    24
  );
  const pos = screenGeometry.attributes.position;
  const uv = screenGeometry.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / screenW + 0.5, pos.getY(i) / screenH + 0.5);
  }
  uv.needsUpdate = true;
  screenGeometry.rotateX(-Math.PI / 2);

  const screen = new THREE.Mesh(
    screenGeometry,
    new THREE.MeshStandardMaterial({
      color: 0x07090f,
      roughness: 0.12,
      metalness: 0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -4,
    })
  );
  screen.position.y = PHONE_THICKNESS + 0.0001;
  group.add(screen);

  // Dynamic-island pill at the top of the screen.
  const islandGeometry = new THREE.ShapeGeometry(roundedRect(0.022, 0.0065, 0.00325), 16);
  islandGeometry.rotateX(-Math.PI / 2);
  const island = new THREE.Mesh(
    islandGeometry,
    new THREE.MeshBasicMaterial({
      color: 0x000000,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -8,
    })
  );
  island.position.set(0, PHONE_THICKNESS + 0.0002, -(PHONE_LENGTH / 2 - 0.012));
  group.add(island);

  // Attachment point for the character's hand.
  const grip = new THREE.Object3D();
  grip.name = "grip";
  grip.position.set(0, PHONE_THICKNESS / 2, 0);
  group.add(grip);
  group.userData.screen = screen;

  group.scale.setScalar(PHONE_SCALE);
  group.rotation.y = (PHONE_YAW_DEG * Math.PI) / 180;
  group.position.z = PHONE_Z;
  scene.add(group);
  return group;
}

export default function RoomScene() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      return;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);
    scene.fog = new THREE.Fog(0xffffff, 14, 28);

    const camera = new THREE.PerspectiveCamera(35, 1, 1, 50);
    const lookTarget = new THREE.Vector3(0, 0.01, PHONE_Z);
    const base = new THREE.Vector3(0, 1.6, 6.4);

    buildRoom(scene);
    buildPhone(scene);

    const person = buildCharacter();
    person.root.rotation.y = Math.PI / 2; // face +x, toward the phone
    person.root.position.set(WALK_START_X, 0, PHONE_Z);
    scene.add(person.root);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xdcdcd8, 1.0));

    const sun = new THREE.DirectionalLight(0xffffff, 1.5);
    sun.position.set(3.5, 6, 4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -7;
    sun.shadow.camera.right = 7;
    sun.shadow.camera.top = 4;
    sun.shadow.camera.bottom = -4;
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 20;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);

    const pointer = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let frameId = 0;

    const render = () => {
      camera.position.set(
        base.x + current.x * 0.6,
        lookTarget.y +
          (base.z - lookTarget.z) * Math.tan(CAMERA_ELEVATION) +
          current.y * 0.05,
        base.z
      );
      camera.lookAt(lookTarget);
      renderer.render(scene, camera);
    };

    const walkDist = WALK_END_X - WALK_START_X;
    const walkSteps = Math.max(2, Math.round(walkDist / 0.64));
    const startTime = performance.now();
    const updateWalk = (seconds: number) => {
      const u = THREE.MathUtils.clamp((seconds - WALK_DELAY) / WALK_SECONDS, 0, 1);
      const p = Math.sin((u * Math.PI) / 2); // fast start, soft stop
      const phase = p * walkSteps * Math.PI; // ends on a multiple of PI: legs together
      const s = Math.sin(phase);
      const c = Math.cos(phase);
      const HIP = 0.45;

      person.root.position.x = WALK_START_X + walkDist * p;
      person.root.position.y = -0.8 * (1 - Math.cos(HIP * s));
      person.hipL.rotation.x = -HIP * s;
      person.hipR.rotation.x = HIP * s;
      person.kneeL.rotation.x = 0.6 * Math.max(0, c);
      person.kneeR.rotation.x = 0.6 * Math.max(0, -c);
      person.shoulderL.rotation.x = 0.35 * s;
      person.shoulderR.rotation.x = -0.35 * s;
      person.elbowL.rotation.x = -0.25;
      person.elbowR.rotation.x = -0.25;
    };

    const loop = () => {
      updateWalk((performance.now() - startTime) / 1000);
      current.x += (pointer.x - current.x) * 0.05;
      current.y += (pointer.y - current.y) * 0.05;
      render();
      frameId = requestAnimationFrame(loop);
    };

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (width === 0 || height === 0) return;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.setViewOffset(width, height, 0, -height * (0.5 - FLOOR_FROM_BOTTOM), width, height);
      base.z = camera.aspect < 1 ? 6.4 + (1 - camera.aspect) * 6 : 6.4;
      camera.updateProjectionMatrix();
      if (reduceMotion) render();
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    if (reduceMotion) {
      updateWalk(1e9);
      render();
    } else {
      window.addEventListener("pointermove", onPointerMove);
      loop();
    }

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
          materials.forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "relative",
        width: "100%",
        height: "100svh",
        background: "#fff",
        overflow: "hidden",
      }}
    >
      <div ref={hostRef} style={{ position: "absolute", inset: 0 }} />
      <div style={{ ...TOP_SHADOW, pointerEvents: "none" }} />
    </div>
  );
}
