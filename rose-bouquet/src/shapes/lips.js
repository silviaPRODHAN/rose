import { LAYOUT, TIMELINE as T } from '../timeline.js'
import { BLUSH, CRIMSON, GOLD } from './palette.js'
import { mix, mul } from './math.js'

const GLOSS = [1.0, 0.78, 0.82]
const LINE = [0.22, 0.0, 0.03]

// Mouth shape, x from -1 (left corner) to 1 (right corner).
const mouth = (x) => 0.025 * (1 - x * x)
const upperEdge = (x) =>
  mouth(x) +
  0.36 * Math.pow(1 - x * x, 0.75) *
    (1 - 0.32 * Math.exp(-((x / 0.13) ** 2))) *                 // dip in the middle (Cupid's bow)
    (1 + 0.15 * Math.exp(-(((Math.abs(x) - 0.28) / 0.15) ** 2))) // two peaks
const lowerEdge = (x) => mouth(x) - 0.43 * Math.pow(1 - x * x, 0.6) * (1 + 0.1 * (1 - x * x))

// Lips made of dots. Each dot starts at a dot of a rose (`donors`) and flies into place.
export function buildLips(rng, donors, count = 28000) {
  const W = LAYOUT.lipsHalfWidth
  const C = LAYOUT.lips
  const start = []
  const end = []
  const color0 = []
  const color = []
  const info = []
  const size = []
  const donorCount = donors.length / 2

  for (let i = 0; i < count; i++) {
    const upper = rng() < 0.45
    // pick x where the lip is thicker more often
    let x
    do x = rng() * 2 - 1
    while (rng() > Math.pow(1 - x * x, 0.6))
    const edge = upper ? upperEdge(x) : lowerEdge(x)
    const m = mouth(x)
    const part = rng()
    const isOutline = part < 0.16
    const isLine = !isOutline && part < 0.21
    const t = isOutline ? 1 : isLine ? 0 : Math.pow(rng(), 0.9)
    const y = m + (edge - m) * t
    const fullness = upper ? 0.2 : 0.27
    const z = fullness * Math.sqrt(Math.max(0, 1 - x * x)) * Math.sin(Math.PI * Math.pow(t, 0.8))

    end.push(C[0] + x * W, C[1] + y, C[2] + z)

    // shading: lit in the middle of each lip, glossy highlight on the lower lip
    let c
    if (isLine) c = LINE
    else if (isOutline) c = rng() < 0.08 ? GOLD : mix(CRIMSON, BLUSH, 0.35)
    else {
      const light = 0.6 + 0.5 * Math.sin(Math.PI * t) * (1 - 0.5 * x * x)
      c = mul(CRIMSON, light * (upper ? 0.85 : 1))
      const gloss = upper
        ? 0.5 * Math.exp(-(((t - 0.55) / 0.1) ** 2)) * Math.exp(-(((Math.abs(x) - 0.3) / 0.12) ** 2))
        : 0.85 * Math.exp(-(((t - 0.45) / 0.09) ** 2)) * Math.exp(-((x / 0.3) ** 2))
      c = mix(c, GLOSS, gloss)
    }
    color.push(...c)

    // start at a random rose dot
    const d = Math.floor(rng() * donorCount) * 2
    start.push(...donors[d])
    color0.push(...donors[d + 1])

    // dots near the middle of the mouth arrive first
    const delay = T.kissStart + (Math.abs(x) * 0.5 + rng() * 0.5) * T.kissSpread
    info.push(delay, rng())
    size.push(0.014 + rng() * 0.004)
  }

  return {
    position: new Float32Array(end),
    start: new Float32Array(start),
    color0: new Float32Array(color0),
    color: new Float32Array(color),
    info: new Float32Array(info),
    size: new Float32Array(size),
  }
}

// Little hearts and a burst of sparkles that float out of the kiss.
export function buildHearts(rng) {
  const local = []
  const center = []
  const vel = []
  const info = []
  const color = []
  const heart = (th) => [
    (16 * Math.sin(th) ** 3) / 17,
    (13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th)) / 17,
  ]
  const C = LAYOUT.lips

  for (let h = 0; h < 9; h++) {
    const start = T.hearts + h * 0.18 + rng() * 0.1
    const v = [(rng() - 0.5) * 1.6, 0.45 + rng() * 0.6, 0.5 + rng() * 0.9]
    const scale = 0.1 + rng() * 0.1
    const tint = mix(BLUSH, CRIMSON, rng() * 0.6)
    const c0 = [C[0] + (rng() - 0.5) * 0.3, C[1] + 0.05, C[2] + 0.2]
    for (let i = 0; i < 650; i++) {
      const [hx, hy] = heart(rng() * Math.PI * 2)
      const k = rng() < 0.7 ? 1 : Math.sqrt(rng()) * 0.9
      local.push(hx * k * scale, hy * k * scale, 0)
      center.push(...c0)
      vel.push(...v)
      info.push(start, 3.4, rng(), 1)
      color.push(...(rng() < 0.1 ? GOLD : tint))
    }
  }
  // sparkle burst
  for (let i = 0; i < 900; i++) {
    const a = rng() * Math.PI * 2
    const e = (rng() - 0.3) * 1.2
    const sp = 0.6 + rng() * 1.6
    local.push(0, 0, 0)
    center.push(C[0], C[1], C[2] + 0.15)
    vel.push(Math.cos(a) * sp, Math.sin(a) * sp * 0.8 + 0.2, e)
    info.push(T.pucker + 0.25 + rng() * 0.3, 1.2 + rng() * 1.0, rng(), 0)
    color.push(...(rng() < 0.6 ? GOLD : BLUSH))
  }
  return {
    position: new Float32Array(local),
    center: new Float32Array(center),
    vel: new Float32Array(vel),
    info: new Float32Array(info),
    color: new Float32Array(color),
  }
}
