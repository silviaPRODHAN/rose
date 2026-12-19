// Small seeded random generator so the bouquet looks the same every time.
export function mulberry32(seed) {
  let a = seed
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s]
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
export const len = (a) => Math.hypot(a[0], a[1], a[2])
export const norm = (a) => mul(a, 1 / (len(a) || 1))
export const mix = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]

// Two directions at right angles to n, to build shapes around it.
export function basis(n) {
  const up = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]
  const u = norm(cross(up, n))
  const v = cross(n, u)
  return { u, v }
}

export function bezier(p, s) {
  const k = 1 - s
  const a = k * k * k
  const b = 3 * k * k * s
  const c = 3 * k * s * s
  const d = s * s * s
  return [
    a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0],
    a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1],
    a * p[0][2] + b * p[1][2] + c * p[2][2] + d * p[3][2],
  ]
}

// Random point offset inside a small sphere (gives the dusty look).
export function jitter(rng, r) {
  const t = rng() * Math.PI * 2
  const z = rng() * 2 - 1
  const q = Math.sqrt(1 - z * z) * r * Math.cbrt(rng())
  return [Math.cos(t) * q, Math.sin(t) * q, z * r * Math.cbrt(rng())]
}
