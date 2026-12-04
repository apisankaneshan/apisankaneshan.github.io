"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import "@/styles/room.css";
import { buildCharacter } from "@/types/character";
import { AtgBubble } from "./room/AtgBubble";
import { buildConfetti } from "./room/buildConfetti";
import { buildGift } from "./room/buildGift";
import { buildRoom } from "./room/buildRoom";
import * as C from "./room/constants";
import { clamp01, easeOutBack, smooth } from "./room/math";
import { makeOrbMaterial } from "./room/orbMaterial";
import { OrbOverlays } from "./room/OrbOverlays";
import { RoomHeader } from "./room/RoomHeader";
import { OrbSplash } from "./room/OrbSplash";
import { OrbSplashState } from "@/types/room";
import { RoomControls } from "./room/RoomControls";
import { RoomIntro } from "./room/RoomIntro";

export default function RoomScene() {
  const hostRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<(() => void) | null>(null);
  const [opened, setOpened] = useState(false);
  const [shown, setShown] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [splash, setSplash] = useState<OrbSplashState | null>(null);
  const zoomRef = useRef(false);
  const pinRef = useRef(-1);

  const bubbleRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const orbItemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const back = () => {
    pinRef.current = -1;
    zoomRef.current = false;
    setZoomed(false);
  };

  const zoomIn = (index: number) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    pinRef.current = index;
    zoomRef.current = true;
    setZoomed(true);
  };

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

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);
    scene.fog = new THREE.Fog(0xffffff, 14, 28);

    const camera = new THREE.PerspectiveCamera(C.CAMERA_FOV, 1, 0.1, 50);
    const lookTarget = new THREE.Vector3(0, 0.01, C.STAGE_Z);
    const base = new THREE.Vector3(0, 1.6, 6.4);

    buildRoom(scene);
    const gift = buildGift(scene);
    const confetti = buildConfetti(scene);

    const orbGroup = new THREE.Group();
    orbGroup.visible = false;
    const orbGeometry = new THREE.SphereGeometry(1, 32, 24);
    const orbMeshes = C.ORBS.map((o) => {
      const mesh = new THREE.Mesh(orbGeometry, makeOrbMaterial(o.color));
      mesh.scale.setScalar(0.0001);
      orbGroup.add(mesh);
      return mesh;
    });
    scene.add(orbGroup);

    let orbsAt: number | null = null;
    let orbCenterY = 3.2;
    let orbSpan = 1.5;
    let orbUnit = 4;
    let orbR = 0.3;
    let zoomDist = 5;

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
    let pinSeen = -1;
    let pinLockUntil = -10;
    const pinPtr = { x: 0, y: 0 };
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
      let hitIdx = -1;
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
          hitIdx = idx;
          if (wasHovering && idx !== hoverIdx && t < focusLockUntil) {
            hoverAt = t;
          } else {
            if (!wasHovering || idx !== hoverIdx) {
              hoverStart.x = ptr.x;
              hoverStart.y = ptr.y;
              focusLockUntil = t + C.FOCUS_LOCK;
            }
            hoverIdx = idx;
            hoverAt = t;
          }
        } else if (wasHovering) {
          stickA.copy(orbMeshes[hoverIdx].position).project(camera);
          stickB
            .copy(orbMeshes[hoverIdx].position)
            .addScaledVector(
              stickRight.setFromMatrixColumn(camera.matrixWorld, 0),
              orbMeshes[hoverIdx].scale.x
            )
            .project(camera);
          const sr = Math.abs((stickB.x - stickA.x) * 0.5 * rect.width);
          if (Math.hypot(ptr.x - hoverStart.x, ptr.y - hoverStart.y) < sr * 1.5) {
            hoverAt = t;
          }
        }
      }
      const pin = zoomRef.current ? pinRef.current : -1;
      if (pin >= 0) {
        if (pin !== pinSeen) {
          pinSeen = pin;
          pinLockUntil = t + C.FOCUS_LOCK + 0.5;
          pinPtr.x = ptr.x;
          pinPtr.y = ptr.y;
        } else if (
          hitIdx >= 0 &&
          hitIdx !== pin &&
          t >= pinLockUntil &&
          Math.hypot(ptr.x - pinPtr.x, ptr.y - pinPtr.y) > 8
        ) {
          pinRef.current = -1;
          focusLockUntil = t;
        }
      } else {
        pinSeen = -1;
      }
      if (pinRef.current >= 0 && zoomRef.current) {
        hoverIdx = pinRef.current;
        hoverAt = t;
      }
      const hovering = (zoomedIn || pin >= 0) && t - hoverAt < 0.2;
      orbSpeedK += ((hovering ? 0 : 1) - orbSpeedK) * (1 - Math.exp(-dtO * 6));
      if (!reduceMotion) orbAngle += C.ORB_SPEED * orbSpeedK * dtO;
      for (let j = 0; j < orbFocus.length; j++) {
        const want = hovering && j === hoverIdx ? 1 : 0;
        orbFocus[j] += (want - orbFocus[j]) * (1 - Math.exp(-dtO * 7));
      }
      const anyFocus = Math.max(...orbFocus);
      if (hovering && hoverIdx >= 0 && !reduceMotion) {
        const target = Math.PI / 2 - (hoverIdx / C.ORBS.length) * Math.PI * 2;
        const TWO_PI = Math.PI * 2;
        const diff = ((((target - orbAngle) % TWO_PI) + TWO_PI + Math.PI) % TWO_PI) - Math.PI;
        orbAngle += diff * (1 - Math.exp(-dtO * 5));
      }
      C.ORBS.forEach((_, i) => {
        const fly = reduceMotion ? 1 : clamp01((age - i * 0.12) / C.ORB_FLY_SECONDS);
        const k = 1 - (1 - fly) ** 3;
        const a = (i / C.ORBS.length) * Math.PI * 2 + orbAngle;
        const r = orbSpan;
        orbDim[i] = 1 - 0.55 * anyFocus * (1 - orbFocus[i]);
        (orbMeshes[i].material as THREE.ShaderMaterial).uniforms.uDim.value = orbDim[i];
        (orbMeshes[i].material as THREE.ShaderMaterial).uniforms.uTime.value =
          (reduceMotion ? 0 : age) + i * 2.3;
        const tx = Math.cos(a) * r;
        const tz = C.STAGE_Z + Math.sin(a) * r;
        orbMeshes[i].position.set(
          tx + C.ORB_FROM[i][0] * orbVisW * (1 - k),
          orbCenterY + C.ORB_FROM[i][1] * orbUnit * (1 - k),
          tz
        );
        orbMeshes[i].scale.setScalar(
          orbR * (0.6 + 0.4 * k) * (1 + 0.18 * orbFocus[i])
        );
      });
    };

    const person = buildCharacter();
    person.root.position.set(0, 0, C.STAGE_Z);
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
    let popAt: number | null = null;
    let confettiSpawned = false;
    let lastT = 0;

    const lidRest = C.LID_HEIGHT / 2;
    const lidTLand =
      (C.LID_VY + Math.sqrt(C.LID_VY ** 2 + 2 * C.GRAVITY * (gift.lidY - lidRest))) /
      C.GRAVITY;

    const updateBox = (t: number) => {
      const g = gift.group;
      if (popAt === null) {
        const burst = (t - C.WIGGLE_FIRST + C.WIGGLE_PERIOD) % C.WIGGLE_PERIOD;
        const burstAmp = burst < C.WIGGLE_LENGTH ? 1 - burst / C.WIGGLE_LENGTH : 0;
        const amp = reduceMotion ? 0 : Math.max(burstAmp, hovering ? 0.55 : 0);
        g.rotation.z = Math.sin(t * 34) * 0.14 * amp;
        g.rotation.y = Math.sin(t * 27) * 0.06 * amp;
        g.position.y = Math.abs(Math.sin(t * 17)) * 0.025 * amp;
        return;
      }

      const tp = t - popAt;
      g.rotation.set(0, 0, 0);
      g.position.y = 0;

      const sq =
        tp < C.T_RELEASE ? smooth(0, C.T_RELEASE, tp) : 1 - smooth(C.T_RELEASE, 0.4, tp);
      const vanish = smooth(C.T_RELEASE, C.T_APPEAR + 0.12, tp);
      const k = 1 - vanish;
      g.scale.set((1 + 0.07 * sq) * k, (1 - 0.14 * sq) * k, (1 + 0.07 * sq) * k);
      g.visible = vanish < 1;

      const openAmt = C.WALL_OPEN * easeOutBack(clamp01((tp - C.T_RELEASE) / 0.45));
      gift.walls.front.rotation.x = openAmt;
      gift.walls.back.rotation.x = -openAmt;
      gift.walls.right.rotation.z = -openAmt;
      gift.walls.left.rotation.z = openAmt;

      const lt = Math.min(Math.max(tp - C.T_RELEASE, 0), lidTLand);
      gift.lid.position.set(
        C.LID_VX * lt,
        Math.max(gift.lidY + C.LID_VY * lt - 0.5 * C.GRAVITY * lt * lt, lidRest),
        C.LID_VZ * lt
      );
      gift.lid.rotation.z = -(lt / lidTLand) * Math.PI * 2;
    };

    const updateConfetti = (t: number) => {
      if (popAt === null) return;
      const tp = t - popAt;
      if (tp < C.T_RELEASE) return;
      const age = tp - C.T_RELEASE;
      if (!confettiSpawned) {
        confetti.spawn();
        confettiSpawned = true;
      }
      confetti.mesh.visible = age < C.CONFETTI_LIFE;
      if (confetti.mesh.visible) {
        confetti.update(age, Math.min(Math.max(t - lastT, 0), 0.05));
      }
    };

    const updatePerson = (t: number) => {
      if (popAt === null) return;
      const tp = t - popAt;
      const a = clamp01((tp - C.T_APPEAR) / C.APPEAR_SECONDS);
      person.root.visible = tp >= C.T_APPEAR;
      person.root.scale.setScalar(Math.max(easeOutBack(a), 0.0001) * C.CHARACTER_SCALE);
      person.root.position.y = 0.3 * Math.sin(Math.PI * a);

      const raise =
        smooth(C.T_RAISE_START, C.T_RAISE_END, tp) *
        (1 - smooth(C.T_WAVE_END, C.T_LOWER_END, tp));
      const wob = Math.sin((tp - C.T_RAISE_END) * Math.PI * 2 * C.WAVE_HZ);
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

      if (narrow) anchor.set(0, 1.8 * C.CHARACTER_SCALE, C.STAGE_Z);
      else anchor.set(-0.3 * C.CHARACTER_SCALE, 1.7 * C.CHARACTER_SCALE, C.STAGE_Z);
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
      el.style.transform = `translate(${left}px, ${top}px)`;

      const label = labelRef.current;
      if (label) {
        foot.set(0, 0, C.STAGE_Z).project(camera);
        const fx = (foot.x * 0.5 + 0.5) * w;
        const fy = (-foot.y * 0.5 + 0.5) * h;
        const ly = Math.min(fy + 8, h - label.offsetHeight - 4);
        label.style.transform = `translate(${fx}px, ${ly}px) translateX(-50%)`;
      }
    };

    let zoom = 0;
    let lastZoomT = 0;
    const areaA = new THREE.Vector3();
    const areaB = new THREE.Vector3();

    const inOrbArea = (clientX: number, clientY: number): boolean => {
      if (reduceMotion || zoomRef.current || orbsAt === null) return false;
      if (lastZoomT - orbsAt < C.ORB_FLY_SECONDS + 0.4) return false;
      const rect = host.getBoundingClientRect();
      if (rect.width === 0) return false;
      areaA.set(0, orbCenterY, C.STAGE_Z).project(camera);
      areaB.set(orbSpan + orbR, orbCenterY, C.STAGE_Z).project(camera);
      const cx = (areaA.x * 0.5 + 0.5) * rect.width;
      const cy = (-areaA.y * 0.5 + 0.5) * rect.height;
      const rx = Math.abs((areaB.x - areaA.x) * 0.5 * rect.width) * C.ZOOM_AREA;
      const ry = Math.max(rx * 0.45, 60);
      const dx = (clientX - rect.left - cx) / rx;
      const dy = (clientY - rect.top - cy) / ry;
      return dx * dx + dy * dy <= 1;
    };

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
      zoom += (target - zoom) * (1 - Math.exp(-dt * C.ZOOM_RATE));
      if (Math.abs(target - zoom) < 0.0005) zoom = target;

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
      const full = orbR;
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
        const depth =
          (THREE.MathUtils.clamp((mesh.position.z - C.STAGE_Z) / orbSpan, -1, 1) + 1) / 2;
        el.style.transform = `translate(${cx}px, ${cy}px)`;
        el.style.setProperty("--r", `${r}px`);
        el.style.fontSize = `${Math.max(11, Math.min(18, r * 0.3))}px`;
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
        const frac = THREE.MathUtils.lerp(C.FLOOR_FROM_BOTTOM, 0.5, ze);
        camera.setViewOffset(w, h, 0, -h * (0.5 - frac), w, h);
      }
      const dist = THREE.MathUtils.lerp(base.z - C.STAGE_Z, zoomDist, ze);
      lookTarget.y = THREE.MathUtils.lerp(0.01, orbCenterY, ze);
      camera.position.set(
        base.x + current.x * 0.6,
        lookTarget.y + dist * Math.tan(C.CAMERA_ELEVATION) + current.y * 0.05,
        C.STAGE_Z + dist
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
      if (popAt !== null && !bubbleShown && t - popAt >= C.T_RELEASE + C.CONFETTI_LIFE) {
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

    const orbClickP = new THREE.Vector3();
    const orbAt = (e: PointerEvent): number => {
      if (!zoomRef.current || zoom < 0.85) return -1;
      raycaster.setFromCamera(toNdc(e), camera);
      const hit = raycaster.intersectObjects(orbMeshes, false)[0];
      return hit ? orbMeshes.indexOf(hit.object as (typeof orbMeshes)[number]) : -1;
    };

    const pop = () => {
      if (popAt !== null) return;
      hovering = false;
      renderer.domElement.style.cursor = "";
      const now = (performance.now() - startTime) / 1000;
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
        renderer.domElement.style.cursor =
          inOrbArea(e.clientX, e.clientY) || orbAt(e) >= 0 ? "pointer" : "";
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
      } else if (popAt !== null) {
        const oi = orbAt(e);
        if (oi >= 0) {
          const w = host.clientWidth;
          const h = host.clientHeight;
          orbClickP.copy(orbMeshes[oi].position).project(camera);
          const x = (orbClickP.x * 0.5 + 0.5) * w;
          const y = (-orbClickP.y * 0.5 + 0.5) * h;
          setSplash((prev) => prev ?? { index: oi, x, y });
          renderer.domElement.style.cursor = "";
        } else if (inOrbArea(e.clientX, e.clientY)) {
          zoomRef.current = true;
          setZoomed(true);
          renderer.domElement.style.cursor = "";
        }
      }
    };

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (width === 0 || height === 0) return;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.setViewOffset(width, height, 0, -height * (0.5 - C.FLOOR_FROM_BOTTOM), width, height);
      base.z = camera.aspect < 1 ? 6.4 + (1 - camera.aspect) * 6 : 6.4;
      camera.updateProjectionMatrix();

      const dist = base.z - C.STAGE_Z;
      const visH = 2 * Math.tan(THREE.MathUtils.degToRad(C.CAMERA_FOV / 2)) * dist;
      const visW = visH * camera.aspect;
      orbUnit = visH;
      orbVisW = visW;
      orbCenterY = visH * (1 - C.FLOOR_FROM_BOTTOM) - visH * C.ORB_DROP;
      const narrow = clamp01((1 - camera.aspect) / 0.5);
      orbSpan = Math.min(visW * (0.2 + 0.14 * narrow), 1.2);
      orbR = Math.min(C.ORB_SIZE * orbUnit, orbSpan * 0.3);
      orbCenterY += visH * 0.05 * narrow;
      const halfNeed = (orbSpan + orbR) * C.ZOOM_FILL;
      zoomDist = THREE.MathUtils.clamp(
        halfNeed / (Math.tan(THREE.MathUtils.degToRad(C.CAMERA_FOV / 2)) * camera.aspect) +
          orbSpan * 0.5,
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
    <div className="room-stage">
      <div ref={hostRef} aria-hidden="true" className="room-canvas" />
      <div className="room-top-shadow" />
      <RoomIntro opened={opened} />
      <AtgBubble ref={bubbleRef} shown={shown} zoomed={zoomed} onSelect={zoomIn} />
      <OrbOverlays itemRefs={orbItemRefs} />
      <div ref={labelRef} className={`atg-label${shown ? " on" : ""}`} aria-hidden="true">
        ATG
      </div>
      <RoomControls opened={opened} zoomed={zoomed} onBack={back} onOpen={open} />
      <RoomHeader />
      {splash && <OrbSplash splash={splash} onClosed={() => setSplash(null)} />}
    </div>
  );
}