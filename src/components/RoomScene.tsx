"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { buildCharacter } from "./character";

// Shadow falling from the top edge of the screen.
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

// Camera and framing. The back wall is at z = -3.
const CHAR_Z = -0.5;
const CAMERA_FOV = 35;
const CAMERA_ELEVATION_DEG = 5;
const CAMERA_ELEVATION = (CAMERA_ELEVATION_DEG * Math.PI) / 180;
// Where the floor line sits, as a fraction of screen height up from the bottom.
const FLOOR_FROM_BOTTOM = 0.25;

// Timeline, in seconds.
const WALK_DELAY = 0.5;
const WALK_SECONDS = 4.5;
const STEP_LENGTH = 0.64;
const TURN_SECONDS = 0.7;
const RAISE_SECONDS = 0.5;
const WAVE_HZ = 1.6;
const WAVE_CYCLES = 5;
const LOWER_SECONDS = 0.7;

const T_WALK_END = WALK_DELAY + WALK_SECONDS;
const T_TURN_END = T_WALK_END + TURN_SECONDS;
const T_RAISE_START = T_WALK_END + 0.3;
const T_RAISE_END = T_RAISE_START + RAISE_SECONDS;
const T_WAVE_END = T_RAISE_END + WAVE_CYCLES / WAVE_HZ;
const T_LOWER_END = T_WAVE_END + LOWER_SECONDS;

const smooth = (a: number, b: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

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

    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 50);
    const lookTarget = new THREE.Vector3(0, 0.01, CHAR_Z);
    const base = new THREE.Vector3(0, 1.6, 6.4);

    buildRoom(scene);

    const person = buildCharacter();
    person.root.position.set(0, 0, CHAR_Z);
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
    let walkStartX = -4.6; // recomputed on resize so the start is always off-screen

    const updatePose = (t: number) => {
      const u = THREE.MathUtils.clamp((t - WALK_DELAY) / WALK_SECONDS, 0, 1);
      const p = Math.sin((u * Math.PI) / 2); // fast start, soft stop
      const walkDist = -walkStartX;
      // Gait fades in and out so the character starts and stops standing straight.
      const amp = THREE.MathUtils.clamp(Math.min(u / 0.08, (1 - u) / 0.12), 0, 1);
      const phase = ((walkDist * p) / STEP_LENGTH) * Math.PI;
      const s = Math.sin(phase) * amp;
      const c = Math.cos(phase);
      const HIP = 0.45;

      const turn = smooth(T_WALK_END, T_TURN_END, t);
      const raise =
        smooth(T_RAISE_START, T_RAISE_END, t) *
        (1 - smooth(T_WAVE_END, T_LOWER_END, t));
      const wob = Math.sin((t - T_RAISE_END) * Math.PI * 2 * WAVE_HZ);

      person.root.rotation.y = THREE.MathUtils.lerp(Math.PI / 2, 0, turn);
      person.root.position.x = walkStartX + walkDist * p;
      person.root.position.y = -0.8 * (1 - Math.cos(HIP * s));

      person.hipL.rotation.x = -HIP * s;
      person.hipR.rotation.x = HIP * s;
      person.kneeL.rotation.x = 0.6 * amp * Math.max(0, c);
      person.kneeR.rotation.x = 0.6 * amp * Math.max(0, -c);

      // Left arm swings with the walk. Right arm swings, then lifts into the wave.
      person.shoulderL.rotation.x = 0.35 * s;
      person.elbowL.rotation.x = -0.25;
      person.shoulderR.rotation.x = -0.35 * s * (1 - raise);
      person.shoulderR.rotation.z = THREE.MathUtils.lerp(0.1, 2.25, raise);
      person.elbowR.rotation.x = -0.25 * (1 - raise);
      person.elbowR.rotation.z = raise * (0.7 + 0.4 * wob);

      // After the turn, the head follows the mouse.
      person.neck.rotation.y = current.x * 0.4 * turn;
      person.neck.rotation.x = -current.y * 0.2 * turn;
    };

    const startTime = performance.now();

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

    const loop = () => {
      current.x += (pointer.x - current.x) * 0.05;
      current.y += (pointer.y - current.y) * 0.05;
      updatePose((performance.now() - startTime) / 1000);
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

      // Half the visible width at the character's depth, plus body and parallax margin.
      const dist = base.z - CHAR_Z;
      const halfWidth =
        Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2)) * dist * camera.aspect;
      walkStartX = -(halfWidth + 1.0);

      if (reduceMotion) {
        updatePose(1e9);
        render();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    if (reduceMotion) {
      updatePose(1e9);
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
