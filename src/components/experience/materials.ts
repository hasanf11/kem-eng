import * as THREE from 'three'

/** Shared uniforms updated once per frame by the scene. */
export function createSharedUniforms() {
  return {
    uNight: { value: 0 },
    uTime: { value: 0 },
    uFogColor: { value: new THREE.Color('#1a1626') },
    uFogDensity: { value: 0.0032 },
    /** Dims the surrounding city while the camera focuses on the tower. */
    uFocus: { value: 0 },
  }
}
export type SharedUniforms = ReturnType<typeof createSharedUniforms>

const fogChunk = /* glsl */ `
  float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vViewDepth * vViewDepth);
  col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));
`

const hash = /* glsl */ `
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
`

export function skyMaterial(u: SharedUniforms) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { uNight: u.uNight, uTime: u.uTime },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uNight;
      uniform float uTime;
      varying vec3 vDir;
      ${hash}
      void main() {
        float h = clamp(vDir.y, -0.1, 1.0);
        vec3 duskHorizon = vec3(0.95, 0.36, 0.12);
        vec3 duskMid = vec3(0.2, 0.08, 0.2);
        vec3 duskTop = vec3(0.01, 0.015, 0.05);
        vec3 nightHorizon = vec3(0.003, 0.014, 0.022);
        vec3 nightTop = vec3(0.0006, 0.001, 0.003);
        vec3 dusk = mix(duskHorizon, duskMid, smoothstep(0.0, 0.18, h));
        dusk = mix(dusk, duskTop, smoothstep(0.15, 0.6, h));
        vec3 night = mix(nightHorizon, nightTop, smoothstep(0.0, 0.45, h));
        vec3 col = mix(dusk, night, uNight);
        // low sun glow in the west at dusk
        vec3 sunDir = normalize(vec3(-1.0, 0.04, -0.35));
        float sun = pow(max(dot(vDir, sunDir), 0.0), 24.0);
        col += vec3(1.0, 0.55, 0.25) * sun * (1.0 - uNight) * 1.4;
        // stars
        vec2 cell = floor(vec2(atan(vDir.z, vDir.x) * 160.0, vDir.y * 220.0));
        float s = hash(cell);
        float twinkle = 0.6 + 0.4 * sin(uTime * 2.0 + s * 40.0);
        col += vec3(0.85, 0.9, 1.0) * step(0.9965, s) * smoothstep(0.08, 0.4, h) * uNight * twinkle;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
}

/** City blocks with procedural windows that switch on as night falls. */
export function buildingMaterial(u: SharedUniforms) {
  return new THREE.ShaderMaterial({
    uniforms: { ...u },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      varying vec3 vNormal;
      varying float vViewDepth;
      varying float vSeed;
      varying vec2 vCenter;
      void main() {
        vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vCenter = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xz;
        vWorld = world.xyz;
        vNormal = normalize(mat3(modelMatrix * instanceMatrix) * normal);
        vSeed = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
        vec4 mv = viewMatrix * world;
        vViewDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uNight;
      uniform float uTime;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform float uFocus;
      varying vec3 vWorld;
      varying vec3 vNormal;
      varying float vViewDepth;
      varying float vSeed;
      varying vec2 vCenter;
      ${hash}
      void main() {
        vec3 n = normalize(vNormal);
        vec3 sunDir = normalize(vec3(-1.0, 0.35, -0.35));
        float diff = max(dot(n, sunDir), 0.0);
        vec3 base = mix(vec3(0.03, 0.034, 0.045), vec3(0.012, 0.015, 0.022), vSeed);
        vec3 sunCol = mix(vec3(1.0, 0.45, 0.2), vec3(0.03, 0.05, 0.1), uNight);
        vec3 col = base * (0.35 + diff * 1.4 * sunCol);
        col += base * vec3(0.3, 0.32, 0.5) * (0.4 + 0.6 * n.y) * (1.0 - 0.7 * uNight);

        if (abs(n.y) < 0.5) {
          float u = abs(n.x) > 0.5 ? vWorld.z : vWorld.x;
          vec2 g = vec2(u / 2.4, vWorld.y / 3.2);
          vec2 cell = floor(g);
          vec2 f = fract(g);
          float win = step(0.18, f.x) * step(f.x, 0.82) * step(0.28, f.y) * step(f.y, 0.78);
          float r = hash(cell + vSeed * 91.0);
          float lit = step(r, mix(0.06, 0.42, uNight));
          vec3 warm = mix(vec3(1.0, 0.62, 0.3), vec3(0.55, 0.75, 1.0), step(0.75, hash(cell * 1.7 + 3.0)));
          col = mix(col, vec3(0.008, 0.01, 0.016) + sunCol * 0.03, win * 0.7);
          col += win * lit * warm * (0.18 + 0.9 * uNight) * (0.35 + 0.65 * fract(r * 13.7));
          // ground floor shop glow
          col += vec3(1.0, 0.6, 0.3) * smoothstep(4.0, 0.0, vWorld.y) * 0.12 * uNight;
        } else {
          // roofs
          col *= 0.6;
          float beacon = step(0.93, vSeed) * step(0.5, sin(uTime * 3.0 + vSeed * 20.0)) * smoothstep(0.9, 0.3, length(vWorld.xz - vCenter));
          col += vec3(3.0, 0.1, 0.05) * beacon * uNight * step(0.5, n.y);
        }
        col *= 1.0 - 0.7 * uFocus;
        ${fogChunk}
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
}

/** Glass curtain wall with mullions, reflections and interior lighting. */
export function glassMaterial(u: SharedUniforms, extra: { uLit: { value: number }; uXray: { value: number } }) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { ...u, ...extra },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      varying vec3 vNormal;
      varying float vViewDepth;
      void main() {
        vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vWorld = world.xyz;
        vNormal = normalize(mat3(modelMatrix * instanceMatrix) * normal);
        vec4 mv = viewMatrix * world;
        vViewDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uNight;
      uniform float uLit;
      uniform float uXray;
      uniform float uTime;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      varying vec3 vWorld;
      varying vec3 vNormal;
      varying float vViewDepth;
      ${hash}
      void main() {
        vec3 n = normalize(vNormal);
        vec3 viewDir = normalize(cameraPosition - vWorld);
        float fres = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);
        vec3 r = reflect(-viewDir, n);
        vec3 skyDusk = mix(vec3(0.8, 0.3, 0.1), vec3(0.06, 0.04, 0.1), smoothstep(-0.1, 0.5, r.y));
        vec3 skyNight = mix(vec3(0.01, 0.04, 0.06), vec3(0.001, 0.003, 0.008), smoothstep(-0.1, 0.5, r.y));
        vec3 refl = mix(skyDusk, skyNight, uNight);
        vec3 col = vec3(0.004, 0.025, 0.035) + refl * (0.3 + 0.7 * fres);

        float u = abs(n.x) > 0.5 ? vWorld.z : vWorld.x;
        vec2 g = vec2(u / 2.0, vWorld.y / 3.4);
        vec2 f = fract(g);
        float mull = 1.0 - step(0.04, f.x) * step(f.x, 0.96) * step(0.05, f.y) * step(f.y, 0.95);
        float rr = hash(floor(g));
        float lit = step(rr, 0.35 + 0.55 * uLit) * uNight;
        col += vec3(0.9, 0.75, 0.5) * lit * (0.08 + 0.9 * uLit) * (0.6 + 0.4 * fract(rr * 7.3)) * (1.0 - mull);
        col = mix(col, vec3(0.05, 0.08, 0.1), mull * 0.9);
        col += vec3(0.05, 0.6, 0.75) * mull * uLit * uNight * 1.6;

        ${fogChunk}
        float alpha = mix(0.92, 0.14, uXray);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  })
}
