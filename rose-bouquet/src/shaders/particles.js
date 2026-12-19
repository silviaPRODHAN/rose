// Each dot moves: origin -> bud -> open position, driven by time on the GPU.
export const particleVertex = /* glsl */ `
  attribute vec3 aBud;
  attribute vec3 aOrigin;
  attribute vec3 color;
  attribute vec4 aInfo;   // appear time, open time, seed, brightness
  attribute float aSize;
  attribute float aDur;

  uniform float uTime;
  uniform float uPx;
  uniform float uFade;

  uniform float uOpenDur;

  varying vec3 vColor;

  void main() {
    float appear = clamp((uTime - aInfo.x) / aDur, 0.0, 1.0);
    float open = smoothstep(aInfo.y, aInfo.y + uOpenDur, uTime);
    float grow = 1.0 - pow(1.0 - appear, 3.0);

    vec3 p = mix(aOrigin, mix(aBud, position, open), grow);

    float seed = aInfo.z;
    p += 0.006 * vec3(
      sin(uTime * 1.7 + seed * 40.0),
      cos(uTime * 1.3 + seed * 53.0),
      sin(uTime * 1.1 + seed * 29.0)
    );

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPx / -mv.z * (0.55 + 0.45 * grow);
    // not born yet: move it off-screen (size 0 still draws 1px on some GPUs)
    if (uTime < aInfo.x) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);

    float twinkle = 0.88 + 0.12 * sin(uTime * 3.0 + seed * 100.0);
    // colours are written as normal screen colours; convert to linear light
    vec3 budColor = vec3(0.95, 0.1, 0.07) * (0.75 + 0.35 * fract(seed * 13.0));
    vec3 c = color.r > color.g ? mix(budColor, color, open) : color;
    vColor = pow(c * twinkle, vec3(2.2)) * uFade;
  }
`

export const particleFragment = /* glsl */ `
  varying vec3 vColor;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor * (1.0 - d * 0.7), 1.0);
  }
`

// Dark red oval glow behind the bouquet.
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
  void main() {
    vec2 q = (vPos - vec2(0.0, 0.6)) / vec2(2.3, 5.6);
    float d = length(q);
    vec3 c = vec3(0.3, 0.04, 0.075) * pow(clamp(1.0 - d * 0.92, 0.0, 1.0), 0.9);
    gl_FragColor = vec4(pow(c, vec3(2.2)) * (0.35 + 0.65 * uFade), 1.0);
  }
`
