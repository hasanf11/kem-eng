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
        vec3 nightHorizon = vec3(0.008, 0.024, 0.036);
        vec3 nightTop = vec3(0.0012, 0.002, 0.005);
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

/**
 * City buildings modelled in Blender. The first UV set carries the façade layout:
 * u counts window bays across a face, v holds the façade zone (stored as 1 - zone).
 * Zones: 0 wall, 1 office glazing, 2 flats, 3 shopfront, 5 balcony doors, 6 light line, 7 metal,
 * 8 rooftop and wall equipment, 9 solar panels.
 */
export function cityMaterial(u: SharedUniforms) {
  return new THREE.ShaderMaterial({
    uniforms: { ...u },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      varying vec3 vNormal;
      varying float vViewDepth;
      varying vec2 vFacade;
      flat varying float vSeed;
      flat varying float vZone;
      void main() {
        vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vWorld = world.xyz;
        vNormal = normalize(mat3(modelMatrix * instanceMatrix) * normal);
        vFacade = vec2(uv.x, position.y);
        vZone = floor(1.0 - uv.y + 0.5);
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
      varying vec2 vFacade;
      flat varying float vSeed;
      flat varying float vZone;
      ${hash}
      ${envChunk}

      vec3 palette(float s) {
        if (s < 0.2) return vec3(0.5, 0.44, 0.35);   // limestone
        if (s < 0.4) return vec3(0.58, 0.57, 0.54);  // white render
        if (s < 0.58) return vec3(0.33, 0.33, 0.34); // concrete
        if (s < 0.72) return vec3(0.44, 0.29, 0.2);  // ochre render
        if (s < 0.86) return vec3(0.13, 0.14, 0.155); // dark cladding
        return vec3(0.48, 0.41, 0.31);               // sandstone
      }

      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }

      // Anti-aliased box: 1 inside lo..hi, softened by one pixel.
      float boxMask(vec2 f, vec2 lo, vec2 hi, vec2 aa) {
        vec2 inside = smoothstep(lo - aa, lo + aa, f) - smoothstep(hi - aa, hi + aa, f);
        return clamp(inside.x * inside.y, 0.0, 1.0);
      }

      void main() {
        vec3 n = normalize(vNormal);
        vec3 V = normalize(cameraPosition - vWorld);
        int zone = int(vZone + 0.5);
        bool wall = abs(n.y) < 0.5;

        vec3 albedo = palette(vSeed);
        // weathering: soft patches of dirt across the façade
        float grime = vnoise(vec2(dot(vWorld.xz, vec2(0.7, 0.7)) * 0.35, vWorld.y * 0.18) + vSeed * 17.0);
        albedo *= 0.86 + 0.24 * grime;
        if (!wall) albedo = vec3(0.15, 0.145, 0.14) * (0.8 + 0.4 * vnoise(vWorld.xz * 1.7));
        if (zone == 7) albedo = vec3(0.09, 0.095, 0.1);
        if (zone == 8) albedo = vec3(0.62, 0.63, 0.62);

        // dusk sun, sky light, moonlight and the warm glow of the street lamps from below
        vec3 sunDir = normalize(vec3(-1.0, 0.35, -0.35));
        vec3 moonDir = normalize(vec3(-0.55, 0.42, -0.72));
        vec3 sunCol = vec3(1.0, 0.55, 0.3) * 1.6 * (1.0 - uNight);
        vec3 amb = mix(vec3(0.3, 0.27, 0.34), vec3(0.075, 0.09, 0.13), uNight) * (0.7 + 0.3 * n.y);
        vec3 light = sunCol * max(dot(n, sunDir), 0.0) + amb + vec3(0.09, 0.11, 0.16) * max(dot(n, moonDir), 0.0) * uNight;
        light += vec3(1.0, 0.62, 0.32) * exp(-max(vWorld.y, 0.0) / 6.0) * 0.5 * uNight * (wall ? 1.0 : 0.2);
        vec3 col = albedo * light;
        // contact shadow at the foot of each building
        col *= 0.55 + 0.45 * smoothstep(0.0, 2.5, vWorld.y);

        vec3 r0 = reflect(-V, n);
        if (zone == 7 || zone == 8) {
          // metal and equipment pick up the sky
          col += envSample(r0) * (zone == 7 ? 0.08 : 0.04) * uNight + vec3(0.12, 0.07, 0.04) * (1.0 - uNight) * 0.1;
        }
        if (zone == 9) {
          // solar panels: dark blue glass with a fine cell grid and the sky in them
          vec2 cg = fract(vWorld.xz * 2.4);
          float grid = step(0.92, max(cg.x, cg.y));
          float fres = 0.08 + 0.92 * pow(1.0 - max(dot(n, V), 0.0), 4.0);
          col = vec3(0.01, 0.02, 0.05) + mix(vec3(0.6, 0.3, 0.15), envSample(r0) * 1.2, uNight) * fres + grid * 0.04;
        }

        float u = vFacade.x;
        float y = vFacade.y;
        if (wall && (zone == 1 || zone == 2 || zone == 3 || zone == 5)) {
          float fh = zone == 1 ? 3.6 : 3.2;
          vec2 g = zone == 3 ? vec2(u, y / 4.5) : vec2(u, (y - 4.5) / fh);
          vec2 lo = vec2(0.28, 0.27);
          vec2 hi = vec2(0.72, 0.8);
          if (zone == 1) { lo = vec2(0.035, 0.3); hi = vec2(0.965, 0.97); }
          if (zone == 5) { lo = vec2(0.14, 0.02); hi = vec2(0.86, 0.8); }
          if (zone == 3) { lo = vec2(0.05, 0.08); hi = vec2(0.95, 0.8); }
          vec2 cell = floor(g);
          vec2 f = fract(g);
          vec2 aa = max(fwidth(g), vec2(0.0001));
          float win = boxMask(f, lo, hi, aa);
          float cover = (hi.x - lo.x) * (hi.y - lo.y);
          // Far away, a window is smaller than a pixel: use its average instead of noise.
          float detail = 1.0 - smoothstep(0.25, 0.6, max(aa.x, aa.y));
          float pane = mix(cover, win, detail);
          if (zone != 3 && g.y < 0.0) pane = 0.0;

          // the wall between the windows: a slab band at every floor and a stone sill under each window
          if (zone != 3 && g.y >= 0.0) {
            float band = 1.0 - smoothstep(0.06, 0.06 + aa.y, f.y);
            col *= mix(1.0, 1.12, band * detail);
            if (zone == 2) {
              float sill = boxMask(f, vec2(lo.x - 0.04, lo.y - 0.05), vec2(hi.x + 0.04, lo.y), aa);
              col *= 1.0 + 0.3 * sill * detail;
              // rain streaks under the sill
              float streak = boxMask(f, vec2(lo.x, 0.08), vec2(hi.x, lo.y - 0.05), aa) * (1.0 - f.y / lo.y);
              col *= 1.0 - 0.18 * streak * detail * vnoise(vec2(f.x * 30.0 + cell.x * 7.0, cell.y));
            }
          }

          // glass: dark tint with the sky reflected, stronger at grazing angles
          float ndv = max(dot(n, V), 0.0);
          float fres = 0.06 + 0.94 * pow(1.0 - ndv, 4.0);
          vec3 skyDusk = mix(vec3(0.7, 0.32, 0.14), vec3(0.06, 0.05, 0.1), smoothstep(-0.1, 0.5, r0.y));
          vec3 refl = mix(skyDusk, envSample(r0) * 1.1, uNight);
          vec3 glass = vec3(0.008, 0.012, 0.018) + refl * fres;

          // Lights behind the glass. The face key is rounded so every pixel of a window
          // agrees on it (an unrounded normal made the windows sparkle).
          vec3 nq = floor(n * 2.0 + 0.5);
          float face = nq.x * 3.0 + nq.z * 7.0;
          float rr = hash(cell * 0.731 + vec2(floor(vSeed * 97.0) + face, face * 1.3 + 0.5));
          float share = zone == 3 ? mix(0.2, 0.9, uNight) : mix(0.08, zone == 1 ? 0.52 : 0.46, uNight);
          float on = step(rr, share);
          vec3 warm = vec3(1.0, 0.66, 0.36);
          vec3 cool = vec3(0.72, 0.86, 1.0);
          vec3 tone = zone == 1 ? mix(cool, warm, step(0.75, fract(rr * 9.1))) : mix(warm, cool, step(0.82, fract(rr * 9.1)));
          float level = 0.45 + 0.55 * fract(rr * 13.7);
          if (zone == 3) level = 1.1;
          float lx = (f.x - lo.x) / (hi.x - lo.x);
          float ly = (f.y - lo.y) / (hi.y - lo.y);
          // a room behind each window: brighter toward the ceiling, a shadow under the lintel,
          // furniture against the back wall, and a light line in offices
          float room = 0.4 + 0.6 * smoothstep(0.0, 1.0, ly);
          room *= 1.0 - 0.55 * smoothstep(0.88, 1.0, ly);
          float furn = step(ly, 0.32 + 0.2 * fract(rr * 4.3)) * step(abs(lx - fract(rr * 2.9)), 0.22);
          room *= 1.0 - 0.6 * furn * step(0.4, fract(rr * 6.1));
          if (zone == 1) room += 1.4 * smoothstep(0.86, 0.9, f.y) * (1.0 - smoothstep(0.92, 0.95, f.y));
          vec3 glowNear = tone * on * level * room;
          // curtains half drawn in some flats (lit fabric), blinds in some offices
          if (zone == 2 || zone == 5) {
            float curtain = step(fract(rr * 3.7), 0.45);
            float side = smoothstep(0.24, 0.3, abs(lx - 0.5));
            glowNear = mix(glowNear, tone * on * level * 0.55 * vec3(1.0, 0.92, 0.82), curtain * side);
          }
          if (zone == 1) {
            float blinds = step(fract(rr * 5.3), 0.3);
            glowNear *= mix(1.0, 0.65 + 0.35 * step(0.5, fract(ly * 12.0)), blinds * detail);
          }
          vec3 glowFar = mix(warm, cool, zone == 1 ? 0.5 : 0.2) * share * 0.7;
          vec3 glow = mix(glowFar, glowNear, detail) * (0.25 + 1.0 * uNight);

          // window frames: a centre mullion in flats and doors, a transom in offices, and a slim surround
          float mid = (lo.x + hi.x) * 0.5;
          float frameLine = 0.0;
          if (zone == 2 || zone == 5) frameLine = 1.0 - smoothstep(0.012, 0.012 + aa.x, abs(f.x - mid));
          if (zone == 1) frameLine = 1.0 - smoothstep(0.01, 0.01 + aa.y, abs(f.y - 0.62));
          float surround = win - boxMask(f, lo + 0.02, hi - 0.02, aa);
          frameLine = max(frameLine, surround);
          pane *= 1.0 - frameLine * detail * 0.85;

          col = mix(col, glass, pane * 0.92) + glow * pane;
        }

        if (zone == 6) {
          vec3 accent = vSeed < 0.33 ? vec3(0.35, 0.8, 1.0) : vSeed < 0.66 ? vec3(1.0, 0.78, 0.5) : vec3(0.9, 0.95, 1.0);
          col = accent * (0.12 + 1.15 * uNight);
        }

        // aircraft warning light on the tallest masts
        if (zone == 7 && y > 95.0) {
          float pulse = pow(0.5 + 0.5 * sin(uTime * 1.6 + vSeed * 20.0), 3.0);
          col += vec3(3.0, 0.1, 0.05) * pulse * uNight;
        }

        col *= 1.0 - 0.85 * uFocus;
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
        float alpha = mix(mix(0.9, 0.97, fres), 0.03, uXray);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  })
}

/**
 * Leaf cards (scripts/blender/foliage.py): the leaf atlas cut out by its alpha, the
 * crown-shaped normals kept on both sides, a light breeze, and the warm light of the
 * street lamps on the lower leaves at night. dim follows the city when the tower is in focus.
 */
export function foliageMaterial(u: SharedUniforms, map: THREE.Texture, dim = false) {
  const m = new THREE.MeshStandardMaterial({
    map,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
    vertexColors: true,
    roughness: 0.8,
    envMapIntensity: 0.7,
  })
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = u.uNight
    shader.uniforms.uTime = u.uTime
    shader.uniforms.uFocus = u.uFocus
    shader.vertexShader =
      'uniform float uTime;\nvarying float vWorldY;\n' +
      shader.vertexShader
        .replace(
          '#include <begin_vertex>',
          /* glsl */ `#include <begin_vertex>
          float phase = 0.0;
          #ifdef USE_INSTANCING
            phase = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.17;
          #endif
          transformed.x += sin(uTime * 1.1 + phase + position.y * 0.6) * 0.035;
          transformed.z += cos(uTime * 0.9 + phase + position.x * 0.5) * 0.03;`,
        )
        .replace(
          '#include <project_vertex>',
          /* glsl */ `#include <project_vertex>
          vec4 leafWorld = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            leafWorld = instanceMatrix * leafWorld;
          #endif
          vWorldY = (modelMatrix * leafWorld).y;`,
        )
    shader.fragmentShader =
      'uniform float uNight;\nuniform float uFocus;\nvarying float vWorldY;\n' +
      shader.fragmentShader
        .replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''))
        .replace(
          '#include <emissivemap_fragment>',
          /* glsl */ `#include <emissivemap_fragment>
          // light passing through the leaves, and the street lamps below them at night
          totalEmissiveRadiance += diffuseColor.rgb * (vec3(0.16, 0.2, 0.12) + vec3(1.0, 0.66, 0.36) * exp(-max(vWorldY, 0.0) / 6.0) * 1.6 * uNight);`,
        )
        .replace(
          '#include <dithering_fragment>',
          dim ? '#include <dithering_fragment>\ngl_FragColor.rgb *= 1.0 - 0.85 * uFocus;' : '#include <dithering_fragment>',
        )
  }
  return m
}
