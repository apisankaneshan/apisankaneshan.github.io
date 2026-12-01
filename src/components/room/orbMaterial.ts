import * as THREE from "three";

const ORB_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;

  void main() {
    vPos = position;
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

const ORB_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uDim;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vView);
    float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.2);
    vec3 p = vPos * 1.6;
    float a = sin(p.x * 3.0 + uTime * 0.7 + sin(p.y * 3.0 - uTime * 0.5) * 1.6);
    float b = sin(p.y * 3.5 - uTime * 0.6 + sin(p.z * 3.0 + uTime * 0.8) * 1.4);
    float c = sin(p.z * 3.0 + uTime * 0.4 + sin(p.x * 2.5 - uTime * 0.7) * 1.5);
    float n = clamp(0.5 + 0.75 * (a + b + c) / 3.0, 0.0, 1.0);
    vec3 deep = uColor * 0.55;
    vec3 glow = mix(uColor, vec3(1.0), 0.45);
    vec3 col = mix(deep, glow, n * 0.8);
    col += glow * fres * 0.9;
    vec3 L = normalize(vec3(-0.5, 0.8, 0.7));
    float spec = pow(max(dot(reflect(-L, N), V), 0.0), 48.0);
    col += vec3(1.0) * spec * 0.9;
    float alpha = clamp(0.58 + 0.2 * n + fres * 0.3 + spec, 0.0, 0.92);
    gl_FragColor = vec4(col, alpha * uDim);
    #include <colorspace_fragment>
  }
`;

export function makeOrbMaterial(hex: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(hex) },
      uTime: { value: 0 },
      uDim: { value: 1 },
    },
    vertexShader: ORB_VERTEX,
    fragmentShader: ORB_FRAGMENT,
    transparent: true,
    depthWrite: false,
  });
}