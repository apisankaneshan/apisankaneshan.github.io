"use client";

import { useEffect, useRef, useState } from "react";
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
const STAGE_Z = -0.5;
const CAMERA_FOV = 35;
const CAMERA_ELEVATION_DEG = 5;
const CAMERA_ELEVATION = (CAMERA_ELEVATION_DEG * Math.PI) / 180;
// Where the floor line sits, as a fraction of screen height up from the bottom.
const FLOOR_FROM_BOTTOM = 0.12;
// Size of the character relative to the 1.7-unit model.
const CHARACTER_SCALE = 0.85;

// Gift box.
const BOX_SIZE = 0.9;
const BOX_HEIGHT = 0.62;
const LID_HEIGHT = 0.14;
const WALL_THICKNESS = 0.025;
const WALL_OPEN = 1.4; // radians; just under flat

// Wiggle: a burst every WIGGLE_PERIOD seconds, first one at WIGGLE_FIRST.
const WIGGLE_PERIOD = 2.6;
const WIGGLE_FIRST = 0.6;
const WIGGLE_LENGTH = 0.75;

// Pop timeline, in seconds after the click.
const T_RELEASE = 0.18; // squash ends, lid launches, confetti bursts
const T_APPEAR = 0.3;
const APPEAR_SECONDS = 0.8;
const T_RAISE_START = 1.3;
const RAISE_SECONDS = 0.5;
const WAVE_HZ = 1.6;
const WAVE_CYCLES = 6;
const LOWER_SECONDS = 0.7;
const T_RAISE_END = T_RAISE_START + RAISE_SECONDS;
const T_WAVE_END = T_RAISE_END + WAVE_CYCLES / WAVE_HZ;
const T_LOWER_END = T_WAVE_END + LOWER_SECONDS;

const LID_VX = 1.8;
const LID_VY = 4.2;
const LID_VZ = 0.9;
const GRAVITY = 9.8;

const CONFETTI_COUNT = 80;
const CONFETTI_LIFE = 1;
const CONFETTI_COLORS = [0x2563eb, 0x22d3ee, 0xf59e0b, 0xf472b6, 0x34d399, 0xa78bfa];

const BUBBLE_CSS = [
  ".atg-bubble{position:absolute;left:0;top:0;width:max-content;max-width:min(16rem,calc(100% - 1.5rem));pointer-events:none;will-change:transform}",
  ".atg-bubble[data-mode='below']{max-width:min(15rem,calc(100% - 1.5rem))}",
  ".atg-card{position:relative;padding:0.9rem 1.1rem;border-radius:0.6rem;background:#fff;color:#0f172a;text-wrap:pretty;font:500 0.95rem/1.45 var(--font-inter),-apple-system,sans-serif;box-shadow:0 10px 30px rgba(15,23,42,0.14),0 0 0 1px rgba(15,23,42,0.08);opacity:0;transform:scale(0.92);transition:opacity 0.35s ease,transform 0.45s cubic-bezier(0.2,0.9,0.3,1.3)}",
  ".atg-bubble[data-mode='side'] .atg-card{transform-origin:100% 50%}",
  ".atg-bubble[data-mode='below'] .atg-card{transform-origin:50% 0%;text-align:center}",
  ".atg-card.on{opacity:1;transform:none}",
  ".atg-card strong{font-weight:700}",
  ".atg-label{position:absolute;left:0;top:0;pointer-events:none;will-change:transform;font:500 0.8rem/1 var(--font-inter),-apple-system,sans-serif;letter-spacing:0.16em;color:#94a3b8;opacity:0;transition:opacity 0.5s ease}",
  ".atg-label.on{opacity:1}",
  ".orb-item{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;opacity:0;will-change:transform}",
  ".orb-icon{position:absolute;left:0;top:0;width:calc(var(--r,0px)*1.05);height:calc(var(--r,0px)*1.05);transform:translate(-50%,-50%);color:#fff;filter:drop-shadow(0 1px 2px rgba(15,23,42,0.45))}",
  ".orb-label{position:absolute;left:0;top:calc(var(--r,0px) + 8px);transform:translateX(-50%);white-space:nowrap;font:600 1em var(--font-inter),-apple-system,sans-serif;letter-spacing:0.02em;color:#334155}",
  ".atg-options{display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;margin-top:0.55rem}",
  ".atg-opt{display:flex;align-items:center;gap:0.5rem;padding:0.6rem 0.85rem;border:0;border-radius:999px;background:#fff;color:#0f172a;font:500 0.85rem/1 var(--font-inter),-apple-system,sans-serif;white-space:nowrap;cursor:pointer;pointer-events:none;box-shadow:0 6px 18px rgba(15,23,42,0.12),0 0 0 1px rgba(15,23,42,0.07);opacity:0;transform:translateY(6px);transition:opacity 0.4s ease var(--d,0s),transform 0.5s cubic-bezier(0.2,0.9,0.3,1.2) var(--d,0s),box-shadow 0.2s ease}",
  ".atg-options.on .atg-opt{opacity:1;transform:none;pointer-events:auto}",
  ".atg-options.on .atg-opt:hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(15,23,42,0.18),0 0 0 1px rgba(15,23,42,0.1);transition-delay:0s}",
  ".atg-opt:focus-visible{outline:2px solid #3b82f6;outline-offset:2px}",
  ".atg-dot{width:0.55rem;height:0.55rem;border-radius:50%;flex:none;background:var(--c)}",
  "@media (prefers-reduced-motion:reduce){.atg-card,.atg-label,.atg-opt{transition:none}}",
].join(" ");

// Four spheres share one ring, evenly spaced, rotating together in the x/z plane.
// ORB_DROP is how far below the top edge the ring sits, as a fraction of screen height.
const ORB_DROP = 0.34;
const ORB_SPEED = 0.7; // radians per second
const ORB_SIZE = 0.07; // fraction of the visible height
// Where each ball enters from, relative to its slot on the ring: left, top, right, bottom.
const ORB_FROM: [number, number][] = [
  [-0.9, 0],
  [0, 0.7],
  [0.9, 0],
  [0, -0.8],
];
const ORB_FLY_SECONDS = 1.1;
// Click zoom: ZOOM_RATE is how fast the glide is (higher is quicker), ZOOM_FILL is how much
// room the ring gets (lower is closer), ZOOM_AREA pads the clickable area around the ring.
const ZOOM_RATE = 4.5;
const ZOOM_FILL = 1.3;
const ZOOM_AREA = 1.3;
// Seconds a focused sphere stays centered before hovering another one can switch focus.
const FOCUS_LOCK = 1;
const ORBS = [
  { color: 0xef4444 }, // red
  { color: 0xfacc15 }, // yellow
  { color: 0x3b82f6 }, // blue
  { color: 0x22c55e }, // green
];

const ORB_VERTEX = [
  "varying vec3 vNormal;",
  "varying vec3 vView;",
  "varying vec3 vPos;",
  "void main(){",
  "vPos=position;",
  "vNormal=normalize(normalMatrix*normal);",
  "vec4 mv=modelViewMatrix*vec4(position,1.0);",
  "vView=-mv.xyz;",
  "gl_Position=projectionMatrix*mv;",
  "}",
].join("\n");

const ORB_FRAGMENT = [
  "uniform vec3 uColor;",
  "uniform float uTime;",
  "uniform float uDim;",
  "varying vec3 vNormal;",
  "varying vec3 vView;",
  "varying vec3 vPos;",
  "void main(){",
  "vec3 N=normalize(vNormal);",
  "vec3 V=normalize(vView);",
  "float fres=pow(1.0-clamp(dot(N,V),0.0,1.0),2.2);",
  "vec3 p=vPos*1.6;",
  "float a=sin(p.x*3.0+uTime*0.7+sin(p.y*3.0-uTime*0.5)*1.6);",
  "float b=sin(p.y*3.5-uTime*0.6+sin(p.z*3.0+uTime*0.8)*1.4);",
  "float c=sin(p.z*3.0+uTime*0.4+sin(p.x*2.5-uTime*0.7)*1.5);",
  "float n=clamp(0.5+0.75*(a+b+c)/3.0,0.0,1.0);",
  "vec3 deep=uColor*0.55;",
  "vec3 glow=mix(uColor,vec3(1.0),0.45);",
  "vec3 col=mix(deep,glow,n*0.8);",
  "col+=glow*fres*0.9;",
  "vec3 L=normalize(vec3(-0.5,0.8,0.7));",
  "float spec=pow(max(dot(reflect(-L,N),V),0.0),48.0);",
  "col+=vec3(1.0)*spec*0.9;",
  "float alpha=clamp(0.58+0.2*n+fres*0.3+spec,0.0,0.92);",
  "gl_FragColor=vec4(col,alpha*uDim);",
  "#include <colorspace_fragment>",
  "}",
].join("\n");

function makeOrbMaterial(hex: number) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(hex) }, uTime: { value: 0 }, uDim: { value: 1 } },
    vertexShader: ORB_VERTEX,
    fragmentShader: ORB_FRAGMENT,
    transparent: true,
    depthWrite: false,
  });
}

const ORB_LABELS = ["Experience", "Profile", "Contact", "Apps"];
const ORB_DOTS = ["#ef4444", "#facc15", "#3b82f6", "#22c55e"];
const ORB_ICONS: React.ReactNode[] = [
  <>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5" />
    <path d="M9 13h6" />
    <path d="M9 17h6" />
  </>,
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </>,
  <>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    <path d="M8 9h8" />
    <path d="M8 13h5" />
  </>,
  <>
    <path d="M4 17l6-6-6-6" />
    <path d="M12 19h8" />
  </>,
];

const clamp01 = (x: number) => THREE.MathUtils.clamp(x, 0, 1);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeOutBack = (x: number) => {
  const c1 = 1.2;
  const c3 = c1 + 1;
  return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2;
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

type WallSide = "front" | "back" | "left" | "right";

function buildGift(scene: THREE.Scene) {
  const boxMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45 });
  const lidMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.4 });

  const S = BOX_SIZE;
  const H = BOX_HEIGHT;
  const T = WALL_THICKNESS;

  // Origin is the center of the base, on the floor.
  const group = new THREE.Group();
  group.name = "gift";
  group.position.set(0, 0, STAGE_Z);

  const bottom = new THREE.Mesh(new THREE.BoxGeometry(S, 0.02, S), boxMat);
  bottom.position.y = 0.01;
  bottom.castShadow = true;
  bottom.receiveShadow = true;
  group.add(bottom);

  // Each wall hinges at its bottom edge, so rotating the group folds it outward.
  const makeWall = (side: WallSide) => {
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

    if (alongZ) g.position.z = sign * S / 2;
    else g.position.x = sign * S / 2;
    group.add(g);
    return g;
  };

  const walls = {
    front: makeWall("front"),
    back: makeWall("back"),
    left: makeWall("left"),
    right: makeWall("right"),
  };

  // Lid with ribbon cross and a bow. Origin is the lid's center.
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

  // Invisible, slightly oversized click target.
  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(S * 1.3, 1.2, S * 1.3),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.y = 0.55;
  group.add(hit);

  scene.add(group);
  return { group, walls, lid, lidY, hit };
}

function buildConfetti(scene: THREE.Scene) {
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

export default function RoomScene() {
  const hostRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<(() => void) | null>(null);
  const [opened, setOpened] = useState(false);
  const [shown, setShown] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const zoomRef = useRef(false);
  const back = () => {
    zoomRef.current = false;
    setZoomed(false);
  };
  const zoomIn = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    zoomRef.current = true;
    setZoomed(true);
  };
  const bubbleRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const orbItemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const open = () => {
    popRef.current?.();
    setOpened(true);
  };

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
    const lookTarget = new THREE.Vector3(0, 0.01, STAGE_Z);
    const base = new THREE.Vector3(0, 1.6, 6.4);

    buildRoom(scene);
    const gift = buildGift(scene);
    const confetti = buildConfetti(scene);

    const orbGroup = new THREE.Group();
    orbGroup.visible = false;
    const orbGeometry = new THREE.SphereGeometry(1, 32, 24);
    const orbMeshes = ORBS.map((o) => {
      const mesh = new THREE.Mesh(
        orbGeometry,
        makeOrbMaterial(o.color)
      );
      mesh.scale.setScalar(0.0001);
      orbGroup.add(mesh);
      return mesh;
    });
    scene.add(orbGroup);

    let orbsAt: number | null = null;
    let orbCenterY = 3.2;
    let orbSpan = 1.5;
    let orbUnit = 4;
    let zoomDist = 5;
    // Orb hover focus: the ring stops and the hovered sphere is highlighted.
    const ptr = { x: 0, y: 0, on: false };
    const onLeave = () => {
      ptr.on = false;
    };
    const hoverNdc = new THREE.Vector2();
    const orbFocus = [0, 0, 0, 0];
    const orbDim = [1, 1, 1, 1];
    let orbAngle = 0;
    let orbSpeedK = 1;
    let lastOrbT = 0;
    let hoverIdx = -1;
    let hoverAt = -10;
    let focusLockUntil = -10;
    const hoverStart = { x: 0, y: 0 };
    const stickA = new THREE.Vector3();
    const stickB = new THREE.Vector3();
    const stickRight = new THREE.Vector3();
    let orbVisW = 6;

    const updateOrbs = (t: number) => {
      if (orbsAt === null) return;
      const age = t - orbsAt;
      orbGroup.visible = true;

      const dtO = Math.min(Math.max(t - lastOrbT, 0), 0.05);
      lastOrbT = t;
      const zoomedIn = zoomRef.current && zoom > 0.85;
      if (zoomedIn && ptr.on) {
        const rect = host.getBoundingClientRect();
        hoverNdc.set(
          ((ptr.x - rect.left) / rect.width) * 2 - 1,
          -((ptr.y - rect.top) / rect.height) * 2 + 1
        );
        raycaster.setFromCamera(hoverNdc, camera);
        const hit = raycaster.intersectObjects(orbMeshes, false)[0];
        const wasHovering = hoverIdx >= 0 && t - hoverAt < 0.2;
        if (hit) {
          const idx = orbMeshes.indexOf(hit.object as (typeof orbMeshes)[number]);
          if (wasHovering && idx !== hoverIdx && t < focusLockUntil) {
            // Locked: stay on the current sphere.
            hoverAt = t;
          } else {
            if (!wasHovering || idx !== hoverIdx) {
              hoverStart.x = ptr.x;
              hoverStart.y = ptr.y;
              focusLockUntil = t + FOCUS_LOCK;
            }
            hoverIdx = idx;
            hoverAt = t;
          }
        } else if (wasHovering) {
          // Hold focus while the mouse stays near where hovering began.
          stickA.copy(orbMeshes[hoverIdx].position).project(camera);
          stickB
            .copy(orbMeshes[hoverIdx].position)
            .addScaledVector(stickRight.setFromMatrixColumn(camera.matrixWorld, 0), orbMeshes[hoverIdx].scale.x)
            .project(camera);
          const sr = Math.abs((stickB.x - stickA.x) * 0.5 * rect.width);
          if (Math.hypot(ptr.x - hoverStart.x, ptr.y - hoverStart.y) < sr * 1.5) hoverAt = t;
        }
      }
      const hovering = zoomedIn && t - hoverAt < 0.2;
      orbSpeedK += ((hovering ? 0 : 1) - orbSpeedK) * (1 - Math.exp(-dtO * 6));
      if (!reduceMotion) orbAngle += ORB_SPEED * orbSpeedK * dtO;
      for (let j = 0; j < orbFocus.length; j++) {
        const want = hovering && j === hoverIdx ? 1 : 0;
        orbFocus[j] += (want - orbFocus[j]) * (1 - Math.exp(-dtO * 7));
      }
      const anyFocus = Math.max(...orbFocus);
      if (hovering && hoverIdx >= 0 && !reduceMotion) {
        // A sphere at angle PI/2 sits nearest the camera, at screen center.
        const target = Math.PI / 2 - (hoverIdx / ORBS.length) * Math.PI * 2;
        const TWO_PI = Math.PI * 2;
        const diff = ((((target - orbAngle) % TWO_PI) + TWO_PI + Math.PI) % TWO_PI) - Math.PI;
        orbAngle += diff * (1 - Math.exp(-dtO * 5));
      }
      ORBS.forEach((o, i) => {
        const fly = reduceMotion ? 1 : clamp01((age - i * 0.12) / ORB_FLY_SECONDS);
        const k = 1 - (1 - fly) ** 3;
        const a = (i / ORBS.length) * Math.PI * 2 + orbAngle;
        const r = orbSpan;
        orbDim[i] = 1 - 0.55 * anyFocus * (1 - orbFocus[i]);
        (orbMeshes[i].material as THREE.ShaderMaterial).uniforms.uDim.value = orbDim[i];
        (orbMeshes[i].material as THREE.ShaderMaterial).uniforms.uTime.value =
          (reduceMotion ? 0 : age) + i * 2.3;
        const tx = Math.cos(a) * r;
        const tz = STAGE_Z + Math.sin(a) * r;
        orbMeshes[i].position.set(
          tx + ORB_FROM[i][0] * orbVisW * (1 - k),
          orbCenterY + ORB_FROM[i][1] * orbUnit * (1 - k),
          tz
        );
        orbMeshes[i].scale.setScalar(ORB_SIZE * orbUnit * (0.6 + 0.4 * k) * (1 + 0.18 * orbFocus[i]));
      });
    };

    const person = buildCharacter();
    person.root.position.set(0, 0, STAGE_Z);
    person.root.visible = false;
    scene.add(person.root);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xdcdcd8, 1.0));

    const sun = new THREE.DirectionalLight(0xffffff, 1.5);
    sun.position.set(3.5, 6, 4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -4;
    sun.shadow.camera.right = 4;
    sun.shadow.camera.top = 4;
    sun.shadow.camera.bottom = -4;
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 20;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);

    const pointer = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    const raycaster = new THREE.Raycaster();
    let frameId = 0;
    let hovering = false;
    let popAt: number | null = null; // seconds since load
    let confettiSpawned = false;
    let lastT = 0;

    // Where the lid lands: solve for the time its center reaches the floor.
    const lidRest = LID_HEIGHT / 2;
    const lidTLand =
      (LID_VY + Math.sqrt(LID_VY ** 2 + 2 * GRAVITY * (gift.lidY - lidRest)))
      / GRAVITY;

    const updateBox = (t: number) => {
      const g = gift.group;
      if (popAt === null) {
        const burst = (t - WIGGLE_FIRST + WIGGLE_PERIOD) % WIGGLE_PERIOD;
        const burstAmp = burst < WIGGLE_LENGTH ? 1 - burst / WIGGLE_LENGTH : 0;
        const amp = reduceMotion ? 0 : Math.max(burstAmp, hovering ? 0.55 : 0);
        g.rotation.z = Math.sin(t * 34) * 0.14 * amp;
        g.rotation.y = Math.sin(t * 27) * 0.06 * amp;
        g.position.y = Math.abs(Math.sin(t * 17)) * 0.025 * amp;
        return;
      }

      const tp = t - popAt;
      g.rotation.set(0, 0, 0);
      g.position.y = 0;

      // Squash before the release, then recover.
      const sq = tp < T_RELEASE ? smooth(0, T_RELEASE, tp) : 1 - smooth(T_RELEASE, 0.4, tp);
      const vanish = smooth(T_RELEASE, T_APPEAR + 0.12, tp);
      const k = 1 - vanish;
      g.scale.set((1 + 0.07 * sq) * k, (1 - 0.14 * sq) * k, (1 + 0.07 * sq) * k);
      g.visible = vanish < 1;

      // Sides fall open.
      const open = WALL_OPEN * easeOutBack(clamp01((tp - T_RELEASE) / 0.45));
      gift.walls.front.rotation.x = open;
      gift.walls.back.rotation.x = -open;
      gift.walls.right.rotation.z = -open;
      gift.walls.left.rotation.z = open;

      // Lid launches, tumbles, and lands flat on the floor to the right.
      const lt = Math.min(Math.max(tp - T_RELEASE, 0), lidTLand);
      gift.lid.position.set(
        LID_VX * lt,
        Math.max(gift.lidY + LID_VY * lt - 0.5 * GRAVITY * lt * lt, lidRest),
        LID_VZ * lt
      );
      gift.lid.rotation.z = -(lt / lidTLand) * Math.PI * 2;
    };

    const updateConfetti = (t: number) => {
      if (popAt === null) return;
      const tp = t - popAt;
      if (tp < T_RELEASE) return;
      const age = tp - T_RELEASE;
      if (!confettiSpawned) {
        confetti.spawn();
        confettiSpawned = true;
      }
      confetti.mesh.visible = age < CONFETTI_LIFE;
      if (confetti.mesh.visible) {
        confetti.update(age, Math.min(Math.max(t - lastT, 0), 0.05));
      }
    };

    const updatePerson = (t: number) => {
      if (popAt === null) return;
      const tp = t - popAt;
      const a = clamp01((tp - T_APPEAR) / APPEAR_SECONDS);
      person.root.visible = tp >= T_APPEAR;
      person.root.scale.setScalar(Math.max(easeOutBack(a), 0.0001) * CHARACTER_SCALE);
      person.root.position.y = 0.3 * Math.sin(Math.PI * a);

      const raise = smooth(T_RAISE_START, T_RAISE_END, tp) * (1 - smooth(T_WAVE_END, T_LOWER_END, tp));
      const wob = Math.sin((tp - T_RAISE_END) * Math.PI * 2 * WAVE_HZ);
      person.shoulderR.rotation.z = THREE.MathUtils.lerp(0.1, 2.25, raise);
      person.elbowR.rotation.x = -0.25 * (1 - raise);
      person.elbowR.rotation.z = raise * (0.7 + 0.4 * wob);

      const follow = smooth(1, 1.6, tp);
      person.neck.rotation.y = current.x * 0.4 * follow;
      person.neck.rotation.x = -current.y * 0.2 * follow;
    };

    let bubbleShown = false;
    const anchor = new THREE.Vector3();
    const foot = new THREE.Vector3();
    const placeBubble = () => {
      const el = bubbleRef.current;
      if (!el) return;
      const w = host.clientWidth;
      const h = host.clientHeight;
      const narrow = w < 640;
      const margin = 12;
      // Wide: beside the head. Narrow: just above the head.
      if (narrow) anchor.set(0, 1.8 * CHARACTER_SCALE, STAGE_Z);
      else anchor.set(-0.3 * CHARACTER_SCALE, 1.7 * CHARACTER_SCALE, STAGE_Z);
      anchor.project(camera);
      const x = (anchor.x * 0.5 + 0.5) * w;
      const y = (-anchor.y * 0.5 + 0.5) * h;
      el.dataset.mode = narrow ? "below" : "side";
      const bw = el.offsetWidth;
      const bh = el.offsetHeight;
      let left: number;
      let top: number;
      if (narrow) {
        left = THREE.MathUtils.clamp(x - bw / 2, margin, w - bw - margin);
        top = Math.max(y - bh - 8, margin);
      } else {
        left = THREE.MathUtils.clamp(x - 16 - bw, margin, w - bw - margin);
        top = THREE.MathUtils.clamp(y, margin, h - bh - margin);
      }
      el.style.transform = "translate(" + left + "px, " + top + "px)";

      const label = labelRef.current;
      if (label) {
        foot.set(0, 0, STAGE_Z).project(camera);
        const fx = (foot.x * 0.5 + 0.5) * w;
        const fy = (-foot.y * 0.5 + 0.5) * h;
        const ly = Math.min(fy + 8, h - label.offsetHeight - 4);
        label.style.transform = "translate(" + fx + "px, " + ly + "px) translateX(-50%)";
      }
    };

    let zoom = 0;
    let lastZoomT = 0;
    const areaA = new THREE.Vector3();
    const areaB = new THREE.Vector3();

    // True when a screen point is over the general area of the ring.
    const inOrbArea = (clientX: number, clientY: number): boolean => {
      if (reduceMotion || zoomRef.current || orbsAt === null) return false;
      if (lastZoomT - orbsAt < ORB_FLY_SECONDS + 0.4) return false;
      const rect = host.getBoundingClientRect();
      if (rect.width === 0) return false;
      areaA.set(0, orbCenterY, STAGE_Z).project(camera);
      areaB.set(orbSpan + ORB_SIZE * orbUnit, orbCenterY, STAGE_Z).project(camera);
      const cx = (areaA.x * 0.5 + 0.5) * rect.width;
      const cy = (-areaA.y * 0.5 + 0.5) * rect.height;
      const rx = Math.abs((areaB.x - areaA.x) * 0.5 * rect.width) * ZOOM_AREA;
      const ry = Math.max(rx * 0.45, 60);
      const dx = (clientX - rect.left - cx) / rx;
      const dy = (clientY - rect.top - cy) / ry;
      return dx * dx + dy * dy <= 1;
    };

    // The character fades out on zoom, so its materials need transparency.
    const personMats = new Set<THREE.Material>();
    person.root.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        ms.forEach((m) => personMats.add(m));
      }
    });
    personMats.forEach((m) => {
      m.transparent = true;
    });

    const updateZoom = (t: number) => {
      const dt = Math.min(Math.max(t - lastZoomT, 0), 0.05);
      lastZoomT = t;

      const target = zoomRef.current ? 1 : 0;
      zoom += (target - zoom) * (1 - Math.exp(-dt * ZOOM_RATE));
      if (Math.abs(target - zoom) < 0.0005) zoom = target;

      // Everything except the spheres fades out over the first half of the zoom.
      const fade = 1 - smooth(0, 0.55, zoom);
      personMats.forEach((m) => {
        m.opacity = fade;
      });
      const css = fade < 1 ? String(fade) : "";
      if (bubbleRef.current) bubbleRef.current.style.opacity = css;
      if (labelRef.current) labelRef.current.style.opacity = css;
    };

    const orbRight = new THREE.Vector3();
    const orbP = new THREE.Vector3();
    const orbEdge = new THREE.Vector3();
    const placeOrbIcons = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      const full = ORB_SIZE * orbUnit;
      orbRight.setFromMatrixColumn(camera.matrixWorld, 0);
      orbMeshes.forEach((mesh, i) => {
        const el = orbItemRefs.current[i];
        if (!el) return;
        if (orbsAt === null || w === 0 || h === 0) {
          el.style.opacity = "0";
          return;
        }
        const radius = mesh.scale.x;
        orbP.copy(mesh.position).project(camera);
        orbEdge.copy(mesh.position).addScaledVector(orbRight, radius).project(camera);
        const cx = (orbP.x * 0.5 + 0.5) * w;
        const cy = (-orbP.y * 0.5 + 0.5) * h;
        const r = Math.abs((orbEdge.x - orbP.x) * 0.5 * w);
        const k = clamp01((radius / full - 0.6) / 0.4);
        const depth = (THREE.MathUtils.clamp((mesh.position.z - STAGE_Z) / orbSpan, -1, 1) + 1) / 2;
        el.style.transform = "translate(" + cx + "px, " + cy + "px)";
        el.style.setProperty("--r", r + "px");
        el.style.fontSize = Math.max(11, Math.min(18, r * 0.3)) + "px";
        el.style.zIndex = String(Math.round(depth * 10));
        el.style.opacity = String(k * k * (0.65 + 0.35 * depth) * orbDim[i]);
      });
    };

    const startTime = performance.now();

    const render = () => {
      const ze = zoom * zoom * (3 - 2 * zoom);
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (w > 0 && h > 0) {
        // Floor line eases to screen center while zoomed.
        const frac = THREE.MathUtils.lerp(FLOOR_FROM_BOTTOM, 0.5, ze);
        camera.setViewOffset(w, h, 0, -h * (0.5 - frac), w, h);
      }
      const dist = THREE.MathUtils.lerp(base.z - STAGE_Z, zoomDist, ze);
      lookTarget.y = THREE.MathUtils.lerp(0.01, orbCenterY, ze);
      camera.position.set(
        base.x + current.x * 0.6,
        lookTarget.y + dist * Math.tan(CAMERA_ELEVATION) + current.y * 0.05,
        STAGE_Z + dist
      );
      camera.lookAt(lookTarget);
      renderer.render(scene, camera);
    };

    const draw = () => {
      const t = (performance.now() - startTime) / 1000;
      updateBox(t);
      updateConfetti(t);
      updatePerson(t);
      updateZoom(t);
      lastT = t;
      render();
      if (popAt !== null && !bubbleShown && t - popAt >= T_RELEASE + CONFETTI_LIFE) {
        bubbleShown = true;
        setShown(true);
        orbsAt = t;
      }
      updateOrbs(t);
      placeOrbIcons();
      placeBubble();
    };

    const loop = () => {
      current.x += (pointer.x - current.x) * 0.05;
      current.y += (pointer.y - current.y) * 0.05;
      draw();
      frameId = requestAnimationFrame(loop);
    };

    const toNdc = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      return new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
    };
    const hitsBox = (e: PointerEvent) => {
      raycaster.setFromCamera(toNdc(e), camera);
      return raycaster.intersectObject(gift.hit, false).length > 0;
    };

    const pop = () => {
      if (popAt !== null) return;
      hovering = false;
      renderer.domElement.style.cursor = "";
      const now = (performance.now() - startTime) / 1000;
      // Reduced motion: jump straight to the finished state.
      popAt = reduceMotion ? now - 1e4 : now;
      if (reduceMotion) draw();
    };
    popRef.current = pop;

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.on = true;
      if (popAt !== null) {
        renderer.domElement.style.cursor = inOrbArea(e.clientX, e.clientY) ? "pointer" : "";
      }
      if (popAt === null) {
        hovering = hitsBox(e);
        renderer.domElement.style.cursor = hovering ? "pointer" : "";
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (popAt === null && hitsBox(e)) {
        pop();
        setOpened(true);
      } else if (popAt !== null && inOrbArea(e.clientX, e.clientY)) {
        zoomRef.current = true;
        setZoomed(true);
        renderer.domElement.style.cursor = "";
      }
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

      const dist = base.z - STAGE_Z;
      const visH = 2 * Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2)) * dist;
      const visW = visH * camera.aspect;
      orbUnit = visH;
      orbVisW = visW;
      orbCenterY = visH * (1 - FLOOR_FROM_BOTTOM) - visH * ORB_DROP;
      orbSpan = Math.min(visW * 0.2, 1.2);
      const halfNeed = (orbSpan + ORB_SIZE * orbUnit) * ZOOM_FILL;
      zoomDist = THREE.MathUtils.clamp(
        halfNeed / (Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2)) * camera.aspect) + orbSpan * 0.5,
        2.2,
        dist
      );

      if (reduceMotion) draw();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    if (reduceMotion) {
      draw();
    } else {
      window.addEventListener("pointermove", onPointerMove);
      document.documentElement.addEventListener("mouseleave", onLeave);
      loop();
    }

    return () => {
      popRef.current = null;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
          materials.forEach((m) => m.dispose());
        }
        if (obj instanceof THREE.InstancedMesh) obj.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100svh",
        background: "#fff",
        overflow: "hidden",
      }}
    >
      <div ref={hostRef} aria-hidden="true" style={{ position: "absolute", inset: 0 }} />
      <div style={{ ...TOP_SHADOW, pointerEvents: "none" }} />
      <div
        style={{
          position: "absolute",
          top: "46%",
          left: 0,
          right: 0,
          transform: "translateY(-100%)",
          padding: "0 1.25rem",
          textAlign: "center",
          pointerEvents: "none",
          opacity: opened ? 0 : 1,
          transition: "opacity 0.35s ease",
          color: "#0f172a",
          fontFamily: "var(--font-inter), -apple-system, sans-serif",
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: "clamp(1.5rem, 4.2vw, 2.75rem)",
            fontWeight: 700,
            letterSpacing: "-0.03em",
            lineHeight: 1.1,
          }}
        >
          Welcome to Apisan’s website.
        </h1>
        <p
          style={{
            margin: "0.6rem 0 0",
            fontSize: "clamp(1rem, 2vw, 1.35rem)",
            color: "#475569",
          }}
        >
          He left you a gift. Check it out.
        </p>
      </div>
      <style>{BUBBLE_CSS}</style>
      <div ref={bubbleRef} className="atg-bubble" aria-hidden={!shown}>
        <div className={"atg-card" + (shown ? " on" : "")}>
          Hello! I’m <strong>ATG</strong>. Which part of Apisan’s portfolio would you like to see today?
        </div>
        <div className={"atg-options" + (shown && !zoomed ? " on" : "")}>
          {ORB_LABELS.map((label, i) => (
            <button
              key={label}
              type="button"
              className="atg-opt"
              onClick={zoomIn}
              disabled={!shown || zoomed}
              tabIndex={shown && !zoomed ? 0 : -1}
              style={{ "--d": 0.12 * i + "s", "--c": ORB_DOTS[i] } as React.CSSProperties}
            >
              <span className="atg-dot" />
              {label}
            </button>
          ))}
        </div>
      </div>
      <div aria-hidden="true">
        {ORB_LABELS.map((label, i) => (
          <div
            key={label}
            ref={(el) => {
              orbItemRefs.current[i] = el;
            }}
            className="orb-item"
          >
            <svg
              className="orb-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {ORB_ICONS[i]}
            </svg>
            <span className="orb-label">{label}</span>
          </div>
        ))}
      </div>
      <div ref={labelRef} className={"atg-label" + (shown ? " on" : "")} aria-hidden="true">
        ATG
      </div>
      <button
        type="button"
        onClick={back}
        disabled={!zoomed}
        style={{
          position: "absolute",
          left: "50%",
          bottom: "1.5rem",
          transform: "translateX(-50%)",
          display: "inline-flex",
          alignItems: "center",
          gap: "0.5rem",
          padding: "0.5rem 0.9rem",
          background: "none",
          border: 0,
          color: "#94a3b8",
          font: "500 0.95rem var(--font-inter), -apple-system, sans-serif",
          cursor: zoomed ? "pointer" : "default",
          opacity: zoomed ? 1 : 0,
          pointerEvents: zoomed ? "auto" : "none",
          transition: zoomed ? "opacity 0.4s ease 0.35s" : "opacity 0.2s ease",
        }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3 6l5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back
      </button>
      {!opened && (
        <button
          type="button"
          className="visually-hidden-focusable"
          onClick={open}
          style={{
            position: "absolute",
            left: "50%",
            bottom: "3%",
            transform: "translateX(-50%)",
            padding: "0.6rem 1.3rem",
            borderRadius: 999,
            border: "1px solid rgba(15, 23, 42, 0.2)",
            background: "#fff",
            color: "#334155",
            fontSize: "0.9rem",
            fontWeight: 500,
          }}
        >
          Open the gift
        </button>
      )}
    </div>
  );
}
