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
    /** Night environment rendered in Blender (equirectangular HDR). */
    uEnv: { value: null as THREE.Texture | null },
  }
}
export type SharedUniforms = ReturnType<typeof createSharedUniforms>

const fogChunk = /* glsl */ `
  float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vViewDepth * vViewDepth);
  col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));
`

const envChunk = /* glsl */ `
  uniform sampler2D uEnv;
  vec3 envSample(vec3 d) {
    vec2 uv = vec2(atan(d.z, d.x) * 0.1591549 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.3183099 + 0.5);
    return texture2D(uEnv, uv).rgb;
  }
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
        // city glow on the horizon and a soft blue band above it
        float haze = exp(-max(h, 0.0) * 28.0);
        col += (vec3(0.045, 0.03, 0.026) * haze + vec3(0.006, 0.026, 0.04) * exp(-max(h, 0.0) * 7.0)) * uNight;
        // moon with a wide halo
        vec3 moonDir = normalize(vec3(-0.55, 0.42, -0.72));
        float md = max(dot(vDir, moonDir), 0.0);
        col += vec3(0.75, 0.85, 1.0) * (smoothstep(0.99955, 0.9997, md) * 2.4 + pow(md, 60.0) * 0.07 + pow(md, 8.0) * 0.015) * uNight;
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
          col = mix(col, nightPane, pane * 0.7);
          col += glow * (0.18 + 0.9 * uNight);
          // ground floor shop glow
          col += vec3(1.0, 0.6, 0.3) * smoothstep(4.0, 0.0, vWorld.y) * 0.12 * uNight;
        } else {
          // roofs, with a softly pulsing aircraft warning light on the tallest
          col *= 0.6;
          float pulse = pow(0.5 + 0.5 * sin(uTime * 1.6 + vSeed * 20.0), 3.0);
          float beacon = step(0.93, vSeed) * pulse * smoothstep(0.9, 0.3, length(vWorld.xz - vCenter));
          col += vec3(3.0, 0.1, 0.05) * beacon * uNight * step(0.5, n.y);
        }
        // cool moonlight on the faces turned toward the moon, darker toward the street
        vec3 moonDir = normalize(vec3(-0.55, 0.42, -0.72));
        col += vec3(0.02, 0.03, 0.05) * max(dot(n, moonDir), 0.0) * uNight;
        col *= 0.45 + 0.55 * smoothstep(0.0, 18.0, vWorld.y);
        // a thin light line around the top of the tallest towers
        float crownLine = step(36.0, vSize.y) * step(abs(n.y), 0.5) * smoothstep(0.7, 0.2, abs(vLocal.y - vSize.y + 0.9));
        col += mix(vec3(0.4, 0.75, 1.0), vec3(1.0, 0.75, 0.45), step(0.5, fract(vSeed * 7.0))) * crownLine * uNight * 1.6;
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
      ${envChunk}
      void main() {
        vec3 n = normalize(vNormal);
        vec3 V = normalize(cameraPosition - vWorld);
        float ndv = max(dot(n, V), 0.0);
        float fres = 0.05 + 0.95 * pow(1.0 - ndv, 4.0);
        vec3 r = reflect(-V, n);
        vec3 skyDusk = mix(vec3(0.8, 0.3, 0.1), vec3(0.06, 0.04, 0.1), smoothstep(-0.1, 0.5, r.y));
        vec3 refl = mix(skyDusk, envSample(r) * 1.4, uNight);

        // one pane per 2 m between the fins, one row per floor
        vec3 t = normalize(cross(vec3(0.0, 1.0, 0.0), n));
        vec2 g = vec2(dot(vWorld, t) / 2.0, (vWorld.y - 0.2) / 3.4);
        vec2 cell = floor(g);
        float rr = hash(cell);
        float lit = smoothstep(rr - 0.03, rr + 0.03, 0.35 + 0.55 * uLit) * uNight;

        // rooms behind the glass: a back wall 3.5 m inside gives the ceiling lights depth
        vec3 back = vWorld - V * (3.5 / max(ndv, 0.3));
        float fy = fract((back.y - 0.2) / 3.4);
        float ceiling = smoothstep(0.78, 0.82, fy) * (1.0 - smoothstep(0.85, 0.88, fy));
        float room = 0.25 + 0.75 * smoothstep(0.05, 0.8, fy);
        vec3 tone = mix(vec3(1.0, 0.74, 0.46), vec3(0.78, 0.9, 1.0), step(0.78, fract(rr * 5.1)));
        vec3 interior = tone * lit * (0.08 + 0.85 * uLit) * (room * 0.55 + ceiling * 2.2) * (0.6 + 0.4 * fract(rr * 7.3));

        vec3 col = vec3(0.004, 0.02, 0.028) * (1.0 - fres) + interior * (1.0 - fres * 0.8) + refl * fres;
        // teal line along each floor edge once the tower is lit
        vec2 aa = max(fwidth(g), vec2(0.0001));
        float edge = 1.0 - smoothstep(0.0, 0.03 + aa.y, fract(g.y));
        col += vec3(0.05, 0.6, 0.75) * edge * uLit * uNight * 2.2;

        ${fogChunk}
        float alpha = mix(mix(0.9, 0.97, fres), 0.12, uXray);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  })
}
