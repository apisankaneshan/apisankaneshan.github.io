import * as THREE from "three";

export const clamp01 = (x: number): number => THREE.MathUtils.clamp(x, 0, 1);

export const smooth = (a: number, b: number, x: number): number => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const easeOutBack = (x: number): number => {
  const c1 = 1.2;
  const c3 = c1 + 1;
  return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2;
};
