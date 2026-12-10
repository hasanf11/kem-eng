import * as THREE from 'three'

/** Shared uniforms updated once per frame by the scene. */
export function createSharedUniforms() {
  return {
    uNight: { value: 0 },
    /** 1 in the light theme (a daytime city), 0 in the dark theme. */
    uDay: { value: 0 },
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
    uniforms: { uNight: u.uNight, uDay: u.uDay, uTime: u.uTime },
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
      uniform float uDay;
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
        // daytime: clear blue sky, pale haze at the horizon and a high sun
        vec3 dayHorizon = vec3(0.6, 0.74, 0.88);
        vec3 dayTop = vec3(0.1, 0.3, 0.7);
        vec3 day = mix(dayHorizon, dayTop, smoothstep(0.0, 0.45, h));
        vec3 noonDir = normalize(vec3(-0.6, 0.8, -0.5));
        float noon = max(dot(vDir, noonDir), 0.0);
        day += vec3(1.0, 0.97, 0.88) * (pow(noon, 400.0) * 2.0 + pow(noon, 12.0) * 0.25);
        col = mix(col, day, uDay);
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
      flat varying float vSeed;
      varying vec2 vCenter;
      varying vec3 vLocal;
      varying vec3 vSize;
      void main() {
        vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vCenter = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xz;
        vSize = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        // metres from the building's lower corner, so windows line up with its edges
        vLocal = (position + 0.5) * vSize;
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
      uniform float uDay;
      uniform float uTime;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform float uFocus;
      varying vec3 vWorld;
      varying vec3 vNormal;
      varying float vViewDepth;
      flat varying float vSeed;
      varying vec2 vCenter;
      varying vec3 vLocal;
      varying vec3 vSize;
      ${hash}
      void main() {
        vec3 n = normalize(vNormal);
        vec3 sunDir = normalize(vec3(-1.0, 0.35, -0.35));
        float diff = max(dot(n, sunDir), 0.0);
        vec3 base = mix(vec3(0.03, 0.034, 0.045), vec3(0.012, 0.015, 0.022), vSeed);
        vec3 sunCol = mix(vec3(1.0, 0.45, 0.2), vec3(0.03, 0.05, 0.1), uNight);
        vec3 col = base * (0.35 + diff * 1.4 * sunCol);
        col += base * vec3(0.3, 0.32, 0.5) * (0.4 + 0.6 * n.y) * (1.0 - 0.7 * uNight);
        // daytime: light concrete and stone facades lit by a high white sun and a blue sky
        vec3 dayBase = mix(mix(vec3(0.5, 0.45, 0.38), vec3(0.42, 0.4, 0.37), step(0.5, vSeed)), vec3(0.3, 0.33, 0.37), step(0.78, vSeed));
        vec3 daySunDir = normalize(vec3(0.75, 1.1, 0.55));
        float dayDiff = max(dot(n, daySunDir), 0.0);
        vec3 dayCol = dayBase * (vec3(0.2, 0.24, 0.32) + vec3(0.22, 0.25, 0.3) * max(n.y, 0.0) + dayDiff * vec3(1.05, 0.98, 0.86));
        col = mix(col, dayCol, uDay);

        if (abs(n.y) < 0.5) {
          bool xFace = abs(n.x) > 0.5;
          float along = xFace ? vLocal.z : vLocal.x;
          float faceW = xFace ? vSize.z : vSize.x;
          float cols = max(1.0, floor(faceW / 2.6));
          float floors = max(1.0, floor(vSize.y / 3.2));
          vec2 g = vec2(along / faceW * cols, vLocal.y / 3.2);
          vec2 cell = floor(g);
          vec2 f = fract(g);
          // Anti-aliased window: edges are softened by the size of one pixel.
          vec2 aa = max(fwidth(g), vec2(0.0001));
          vec2 lo = vec2(0.2, 0.3);
          vec2 hi = vec2(0.8, 0.8);
          vec2 inside = smoothstep(lo - aa, lo + aa, f) - smoothstep(hi - aa, hi + aa, f);
          float win = clamp(inside.x * inside.y, 0.0, 1.0);
          // No windows on the shop floor or the roof parapet.
          float band = step(1.0, cell.y) * step(cell.y, floors - 1.0);
          // Far away, a window is smaller than a pixel: show its average glow instead of noise.
          float detail = 1.0 - smoothstep(0.2, 0.5, max(aa.x, aa.y));
          float cover = (hi.x - lo.x) * (hi.y - lo.y);
          float face = xFace ? sign(n.x) * 3.0 : sign(n.z) * 7.0;
          float r = hash(cell + vec2(vSeed * 91.0 + face, face));
          float share = mix(0.06, 0.42, uNight);
          // Each window fades in as night falls, instead of switching abruptly.
          float litNear = smoothstep(r - 0.025, r + 0.025, share);
          vec3 warm = vec3(1.0, 0.62, 0.3);
          vec3 cool = vec3(0.55, 0.75, 1.0);
          vec3 tint = mix(warm, cool, step(0.78, hash(cell * 1.7 + vec2(3.0 + face, vSeed * 13.0))));
          float level = 0.35 + 0.65 * fract(r * 13.7);
          vec3 glowNear = win * litNear * tint * level;
          vec3 glowFar = cover * share * mix(warm, cool, 0.22) * 0.675;
          vec3 glow = mix(glowFar, glowNear, detail) * band;
          float pane = mix(cover, win, detail) * band;
          vec3 nightPane = vec3(0.008, 0.01, 0.016) + sunCol * 0.03;
          // by day the windows are blue-grey glass reflecting the sky, brighter higher up
          vec3 dayPane = mix(vec3(0.03, 0.06, 0.1), vec3(0.1, 0.18, 0.3), smoothstep(0.0, 60.0, vWorld.y)) * (0.7 + 0.3 * fract(r * 5.1));
          col = mix(col, mix(nightPane, dayPane, uDay), pane * mix(0.7, 0.85, uDay));
          col += glow * (0.18 + 0.9 * uNight) * (1.0 - uDay);
          // ground floor shop glow
          col += vec3(1.0, 0.6, 0.3) * smoothstep(4.0, 0.0, vWorld.y) * 0.12 * uNight;
        } else {
          // roofs, with a softly pulsing aircraft warning light on the tallest
          col *= mix(0.6, 0.92, uDay);
          float pulse = pow(0.5 + 0.5 * sin(uTime * 1.6 + vSeed * 20.0), 3.0);
          float beacon = step(0.93, vSeed) * pulse * smoothstep(0.9, 0.3, length(vWorld.xz - vCenter));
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
      uniform float uDay;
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
        vec3 skyDay = mix(vec3(0.5, 0.62, 0.74), vec3(0.08, 0.24, 0.55), smoothstep(-0.1, 0.5, r.y));
        vec3 refl = mix(mix(skyDusk, skyNight, uNight), skyDay, uDay);
        vec3 col = mix(vec3(0.004, 0.025, 0.035), vec3(0.02, 0.07, 0.09), uDay) + refl * (0.3 + 0.7 * fres);

        float u = abs(n.x) > 0.5 ? vWorld.z : vWorld.x;
        vec2 g = vec2(u / 2.0, vWorld.y / 3.4);
        vec2 f = fract(g);
        vec2 aa = max(fwidth(g), vec2(0.0001));
        vec2 lo = vec2(0.04, 0.05);
        vec2 hi = vec2(0.96, 0.95);
        vec2 inside = smoothstep(lo - aa, lo + aa, f) - smoothstep(hi - aa, hi + aa, f);
        float mull = 1.0 - clamp(inside.x * inside.y, 0.0, 1.0);
        float rr = hash(floor(g));
        float lit = smoothstep(rr - 0.03, rr + 0.03, 0.35 + 0.55 * uLit) * uNight;
        col += vec3(0.9, 0.75, 0.5) * lit * (0.08 + 0.9 * uLit) * (0.6 + 0.4 * fract(rr * 7.3)) * (1.0 - mull);
        col = mix(col, mix(vec3(0.05, 0.08, 0.1), vec3(0.3, 0.33, 0.36), uDay), mull * 0.9);
        col += vec3(0.05, 0.6, 0.75) * mull * uLit * uNight * 1.6;

        ${fogChunk}
        float alpha = mix(0.92, 0.14, uXray);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  })
}
