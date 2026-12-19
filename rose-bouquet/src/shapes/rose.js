import { TIMELINE as T } from '../timeline.js'
import { add, basis, jitter, mix, mul, sub } from './math.js'
import { BLUSH, CRIMSON, DEEP, GOLD, STEM } from './palette.js'

const GOLDEN_ANGLE = 2.39996

// One rose made of fine dots. Petals are cupped, inner ones curl in, outer ones flare.
// Colour runs from deep crimson inside to blush at the petal tips, with gold glints on the edges.
// Each dot has 3 places: tip of the stem (start) -> closed bud -> open flower.
// Petals open one by one, outer petals first.
export function addRose(buf, rng, rose, count) {
  const { pos: P, normal: n, scale: s } = rose
  count = count ?? Math.round(13000 * (s / 0.6) ** 2)
  const { u, v } = basis(n)
  const layers = 7
  const tip = sub(P, mul(n, s * 0.3))
  const budAt = rose.launch + rose.grow

  const toWorld = (r, ang, z) =>
    add(P, mul(add(add(mul(u, r * Math.cos(ang)), mul(v, r * Math.sin(ang))), mul(n, z)), s))

  for (let i = 0; i < count; i++) {
    const k = Math.min(layers - 1, Math.floor(Math.sqrt(rng()) * layers))
    const lk = (k + 0.5) / layers
    const petals = k === 0 ? 2 : k < 3 ? 3 : 5
    const j = Math.floor(rng() * petals)
    const a = rng() * 2 - 1                    // across the petal: -1 side, 0 middle, 1 side
    const top = 1 - 0.22 * a * a               // rounded petal tip
    const part = rng()
    const isEdge = part < 0.2                  // bright petal outline
    const isSide = !isEdge && part < 0.26      // dark line between petals
    const b = isEdge ? top * (0.97 + rng() * 0.03) : top * Math.pow(rng(), 0.7)

    const A = isSide ? Math.sign(a) || 1 : a
    const R = 0.15 + 0.85 * lk
    const ang = k * GOLDEN_ANGLE + (j * Math.PI * 2) / petals + A * (Math.PI / petals) * 1.15 + b * 0.25
    const b3 = b * b * b
    let r = R * (0.1 + 0.9 * b)
    r -= 0.18 * R * b3 * (1 - lk)              // inner petals curl in
    r += 0.24 * lk * lk * b3                   // outer petals flare out
    let z = (0.8 - 0.38 * lk) * b - 0.3 * lk * lk * b3 - 0.25
    if (isEdge) r += 0.014 * Math.sin(a * 8 + j * 2)

    const pos = add(toWorld(r, ang, z), jitter(rng, 0.002))
    const bud = add(
      toWorld(0.22 * Math.sin(Math.PI * (0.25 + 0.75 * b)) * (0.5 + 0.5 * lk), ang, 0.52 * b - 0.22),
      jitter(rng, 0.015 * s)
    )

    let color
    if (isEdge) {
      color = rng() < 0.1 ? GOLD : mix(CRIMSON, BLUSH, 0.25 + 0.35 * lk)
    } else if (isSide) {
      color = mul(DEEP, 0.8 + rng() * 0.4)
    } else {
      const body = mix(DEEP, CRIMSON, 0.45 + 0.55 * b)
      const blush = Math.pow(b, 5) * (0.2 + 0.35 * lk)
      color = mul(mix(body, BLUSH, blush), (1 - 0.4 * Math.abs(a) ** 3) * (1.08 - 0.25 * lk) * (0.94 + rng() * 0.1))
    }

    buf.push({
      pos,
      bud,
      origin: tip,
      color,
      appear: budAt + rng() * 0.15,
      dur: T.budSwell,
      open: rose.open + (1 - lk) * 1.2 + j * 0.1 + rng() * 0.08,
      seed: rng(),
      size: 0.0085 + rng() * 0.0035,
    })
    // remember some dots: the kiss is made from them
    if (!isSide && rng() < 0.35) buf.donors.push(pos, color)
  }

  // Slim green sepals under the flower.
  for (let k = 0; k < 5; k++) {
    const ang = (k / 5) * Math.PI * 2 + rng()
    for (let i = 0; i < 70; i++) {
      const t = rng()
      const w = (rng() - 0.5) * 0.22 * (1 - t)
      buf.push({
        pos: toWorld(0.36 * t, ang + w, -0.28 - 0.12 * t),
        bud: toWorld(0.12 + 0.1 * t, ang + w, -0.25 + 0.3 * t),
        origin: tip,
        color: mul(STEM, 0.9 + rng() * 0.5),
        appear: budAt,
        dur: T.budSwell,
        open: rose.open,
        seed: rng(),
        size: 0.008,
      })
    }
  }
}
