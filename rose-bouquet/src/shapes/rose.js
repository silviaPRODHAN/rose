import { TIMELINE as T } from '../timeline.js'
import { add, basis, jitter, mul, sub } from './math.js'
import { fromCentre } from './stem.js'

const RED = [0.95, 0.05, 0.05]
const DARK_RED = [0.22, 0.0, 0.01]
const SEPAL_GREEN = [0.1, 0.45, 0.2]
const GOLDEN_ANGLE = 2.39996

// One rose: layers of curled petals, tight in the middle and opening at the edge.
// Each dot also has a "bud" place (closed rosebud) and a start place near the centre.
export function addRose(buf, rng, rose, count = 4500) {
  const { pos: P, normal: n, scale: s } = rose
  const { u, v } = basis(n)
  const layers = 6
  const startAt = fromCentre(P) // bud starts small near the centre, then flies out
  const launchPos = (bud) => add(startAt, mul(sub(bud, P), 0.45))

  const toWorld = (r, ang, z) =>
    add(P, mul(add(add(mul(u, r * Math.cos(ang)), mul(v, r * Math.sin(ang))), mul(n, z)), s))

  for (let i = 0; i < count; i++) {
    const k = Math.min(layers - 1, Math.floor(Math.sqrt(rng()) * layers))
    const lk = (k + 0.5) / layers
    const petals = k === 0 ? 2 : k < 3 ? 3 : 5
    const j = Math.floor(rng() * petals)
    const a = rng() * 2 - 1                       // across the petal (-1 side, 0 middle, 1 side)
    const top = 1 - 0.22 * a * a                  // rounded petal tip
    const part = rng()
    // 22% top edge (bright outline), 7% side edge (dark), rest the petal surface
    const b = part < 0.22 ? top * (0.97 + rng() * 0.03) : top * Math.pow(rng(), 0.7)
    const isTopEdge = part < 0.22
    const isSide = !isTopEdge && part < 0.29

    const A = isSide ? Math.sign(a) || 1 : a
    const R = 0.15 + 0.85 * lk
    const ang = k * GOLDEN_ANGLE + (j * Math.PI * 2) / petals + A * (Math.PI / petals) * 1.15 + b * 0.25
    const b3 = b * b * b
    let r = R * (0.1 + 0.9 * b)
    r -= 0.18 * R * b3 * (1 - lk)                // inner petals curl in at the tip
    r += 0.22 * lk * lk * b3                      // outer petals flare out
    let z = (0.78 - 0.38 * lk) * b - 0.28 * lk * lk * b3 - 0.25
    if (isTopEdge) r += 0.015 * Math.sin(a * 8 + j * 2) // ruffled edge

    const pos = add(toWorld(r, ang, z), jitter(rng, 0.003))
    // closed rosebud: a teardrop pointing outwards
    const bud = add(
      toWorld(0.22 * Math.sin(Math.PI * (0.25 + 0.75 * b)) * (0.5 + 0.5 * lk), ang, 0.5 * b - 0.22),
      jitter(rng, 0.02 * s)
    )

    // petal surface gets lighter towards its tip, darker at its sides and deep inside;
    // tips are bright outlines, sides dark lines: this is what makes petals readable
    let color
    if (isTopEdge) color = mul(RED, 1.12 - 0.2 * lk + rng() * 0.08)
    else if (isSide) color = mul(DARK_RED, 0.8 + rng() * 0.4)
    else color = mul(RED, (0.72 + 0.33 * b) * (1 - 0.4 * Math.pow(Math.abs(a), 3)) * (1.05 - 0.3 * lk) * (0.92 + rng() * 0.12))

    // a few dots lag behind while flying out: the red streaks seen in the reel
    const trail = rng() < 0.12
    buf.push({
      pos,
      bud,
      origin: launchPos(bud),
      color: trail ? mul(color, 0.55) : color,
      appear: rose.launch + (trail ? rng() * 0.8 : rng() * 0.1),
      dur: T.budTravel,
      open: rose.open + (1 - lk) * 0.5 + rng() * 0.25,
      seed: rng(),
      size: 0.011 + rng() * 0.005,
    })
  }

  // Green sepals hugging the bud, staying under the flower when it opens.
  for (let k = 0; k < 5; k++) {
    const ang = (k / 5) * Math.PI * 2 + rng()
    for (let i = 0; i < 40; i++) {
      const t = rng()
      const w = (rng() - 0.5) * 0.3 * (1 - t)
      const pos = toWorld(0.34 * t, ang + w, -0.28 - 0.1 * t)
      const bud = toWorld(0.12 + 0.1 * t, ang + w, -0.25 + 0.3 * t)
      buf.push({
        pos,
        bud,
        origin: launchPos(bud),
        color: mul(SEPAL_GREEN, 0.7 + rng() * 0.5),
        appear: rose.launch,
        dur: T.budTravel,
        open: rose.open,
        seed: rng(),
        size: 0.012,
      })
    }
  }
}
