// Shared bits
const toLinear = /* glsl */ `vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }`
const offscreen = 'vec4(2.0, 2.0, 2.0, 1.0)'

// ---------- Bouquet: each dot moves origin -> bud -> open flower ----------
export const particleVertex = /* glsl */ `
  attribute vec3 aBud;
  attribute vec3 aOrigin;
  attribute vec3 color;
  attribute vec4 aInfo;   // appear time, open time, seed, unused
  attribute float aSize;
  attribute float aDur;

  uniform float uTime;
  uniform float uPx;
  uniform float uFade;
  uniform float uDim;
  uniform float uOpenDur;

  varying vec3 vColor;
  ${toLinear}

  void main() {
    float appear = clamp((uTime - aInfo.x) / aDur, 0.0, 1.0);
    float open = smoothstep(aInfo.y, aInfo.y + uOpenDur, uTime);
    float grow = 1.0 - pow(1.0 - appear, 3.0);

    vec3 p = mix(aOrigin, mix(aBud, position, open), grow);
    float seed = aInfo.z;
    p += 0.004 * vec3(
      sin(uTime * 1.7 + seed * 40.0),
      cos(uTime * 1.3 + seed * 53.0),
      sin(uTime * 1.1 + seed * 29.0)
    );

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPx / -mv.z * (0.55 + 0.45 * grow);
    // not born yet: move it off-screen (size 0 still draws 1px on some GPUs)
    if (uTime < aInfo.x) gl_Position = ${offscreen};

    float twinkle = 0.9 + 0.1 * sin(uTime * 3.0 + seed * 100.0);
    vec3 budColor = vec3(0.85, 0.05, 0.1) * (0.8 + 0.3 * fract(seed * 13.0));
    vec3 c = color.r > color.g ? mix(budColor, color, open) : color;
    vColor = toLinear(c * twinkle) * uFade * uDim;
  }
`

export const particleFragment = /* glsl */ `
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor * (1.0 - d * 0.4), 1.0);
  }
`

// ---------- Kiss: dots fly from the roses, swirling, into the lips ----------
export const lipsVertex = /* glsl */ `
  attribute vec3 aStart;
  attribute vec3 aColor0;
  attribute vec3 color;
  attribute vec2 aInfo;   // start time, seed
  attribute float aSize;

  uniform float uTime;
  uniform float uPx;
  uniform float uFade;
  uniform float uFlight;
  uniform float uPucker;
  uniform vec3 uCenter;

  varying vec3 vColor;
  ${toLinear}

  void main() {
    float e = clamp((uTime - aInfo.x) / uFlight, 0.0, 1.0);
    float ee = e < 0.5 ? 4.0 * e * e * e : 1.0 - pow(-2.0 * e + 2.0, 3.0) / 2.0;
    float seed = aInfo.y;

    // pucker: lips narrow and push forward a little
    vec3 end = position - uCenter;
    end.x *= 1.0 - 0.2 * uPucker;
    end.y *= 1.0 + 0.08 * uPucker;
    end.z += 0.22 * uPucker * (1.0 - min(1.0, abs(end.x) / 0.8));
    end += uCenter;

    float arc = sin(e * 3.14159);
    vec3 swirl = vec3(
      sin(seed * 6.283 + e * 5.0),
      0.6 * cos(seed * 4.0 + e * 4.0),
      cos(seed * 6.283 + e * 5.0)
    ) * arc * 0.9;
    vec3 p = mix(aStart, end, ee) + swirl;
    p += 0.003 * vec3(sin(uTime * 2.0 + seed * 50.0), cos(uTime * 1.7 + seed * 31.0), 0.0);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPx / -mv.z;
    if (uTime < aInfo.x) gl_Position = ${offscreen};

    // glows brighter while flying
    vec3 c = mix(aColor0, color, smoothstep(0.35, 1.0, e)) + vec3(0.45, 0.12, 0.15) * arc;
    vColor = toLinear(c) * uFade;
  }
`

// ---------- Hearts and sparkle burst (soft glowing dots) ----------
export const heartsVertex = /* glsl */ `
  attribute vec3 aCenter;
  attribute vec3 aVel;
  attribute vec4 aInfo;   // start, life, seed, is-heart
  attribute vec3 color;

  uniform float uTime;
  uniform float uPx;
  uniform float uFade;

  varying vec3 vColor;
  ${toLinear}

  void main() {
    float age = uTime - aInfo.x;
    float life = aInfo.y;
    float seed = aInfo.z;
    float grow = smoothstep(0.0, 0.4, age);
    vec3 c = aCenter + aVel * age * (aInfo.w > 0.5 ? 1.0 : 1.0 - 0.3 * age)
           + vec3(sin(age * 2.2 + aVel.x * 20.0) * 0.12 * aInfo.w, 0.0, 0.0); // whole heart sways together
    float tilt = sin(age * 1.5 + aVel.z * 9.0) * 0.3;
    vec3 l = vec3(position.x * cos(tilt) - position.y * sin(tilt), position.x * sin(tilt) + position.y * cos(tilt), 0.0);
    vec3 p = c + l * grow;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = aInfo.w > 0.5 ? 0.014 : 0.022 * (0.5 + fract(seed * 7.0));
    gl_PointSize = size * uPx / -mv.z;
    if (age < 0.0 || age > life) gl_Position = ${offscreen};

    float fade = (1.0 - smoothstep(life * 0.55, life, age)) * grow;
    float twinkle = aInfo.w > 0.5 ? 1.0 : 0.6 + 0.4 * sin(age * 25.0 + seed * 60.0);
    vColor = toLinear(color) * fade * twinkle * uFade * 1.4;
  }
`

export const glowDotFragment = /* glsl */ `
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = exp(-d * d * 18.0);
    gl_FragColor = vec4(vColor * a, 1.0);
  }
`

// ---------- Floating sparkles in the air (soft bokeh) ----------
export const sparkleVertex = /* glsl */ `
  attribute vec4 aInfo;  // seed, size, speed, unused
  attribute vec3 color;
  uniform float uTime;
  uniform float uPx;
  uniform float uFade;
  varying vec3 vColor;
  ${toLinear}

  void main() {
    vec3 p = position;
    p.y = mod(p.y + 3.8 + uTime * aInfo.z, 7.6) - 3.8;
    p.x += sin(uTime * 0.3 + aInfo.x * 20.0) * 0.15;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aInfo.y * uPx / -mv.z;
    float twinkle = 0.5 + 0.5 * sin(uTime * (0.8 + aInfo.x) + aInfo.x * 40.0);
    float intro = smoothstep(0.5, 3.0, uTime);
    vColor = toLinear(color) * twinkle * intro * uFade * 0.8;
  }
`

// ---------- Background: near-black with a soft crimson glow ----------
export const glowVertex = /* glsl */ `
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const glowFragment = /* glsl */ `
  uniform float uFade;
  varying vec2 vPos;
  ${toLinear}
  void main() {
    vec2 q = (vPos - vec2(0.0, 0.8)) / vec2(2.6, 4.6);
    float d = length(q);
    vec3 c = vec3(0.3, 0.02, 0.07) * pow(clamp(1.0 - d, 0.0, 1.0), 1.6);
    gl_FragColor = vec4(toLinear(c) * (0.4 + 0.6 * uFade), 1.0);
  }
`
