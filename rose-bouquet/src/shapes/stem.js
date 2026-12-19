import { LAYOUT, TIMELINE as T } from '../timeline.js'
import { add, bezier, jitter, mix, mul, sub } from './math.js'
import { GOLD, RIBBON, STEM } from './palette.js'

// One stem: a thin line from the bottom, up to the ribbon tie, then curving to its flower.
// u = 0 at the bottom, 1 at the flower.
export function stemPath(rng, rose) {
  const jx = (rng() - 0.5) * 0.14
  const jz = (rng() - 0.5) * 0.1
  const tie = add(LAYOUT.tie, [jx * 0.3, 0, jz * 0.3])
  const foot = [jx * 2.2, LAYOUT.bottom, jz]
  const top = sub(rose.pos, mul(rose.normal, rose.scale * 0.3))
  const curve = [
    tie,
    add(tie, [rose.pos[0] * 0.12, 0.8, 0]),
    sub(top, add(mul(rose.normal, 0.35), [0, 0.35, 0])),
    top,
  ]
  const SPLIT = 0.38
  return (u) =>
    u < SPLIT ? mix(foot, tie, u / SPLIT) : bezier(curve, (u - SPLIT) / (1 - SPLIT))
}

// Thin line of green dots that grows upwards.
export function addStem(buf, rng, path, rose, count = 700) {
  for (let i = 0; i < count; i++) {
    const u = rng()
    buf.push({
      pos: add(path(u), jitter(rng, 0.006)),
      origin: path(Math.max(0, u - 0.03)),
      color: mul(STEM, 0.7 + rng() * 0.5),
      appear: rose.launch + u * rose.grow,
      dur: 0.5,
      seed: rng(),
      size: 0.011 + rng() * 0.003,
    })
  }
}

// Satin ribbon bow where the stems are tied.
export function addRibbon(buf, rng, count = 3200) {
  const c = add(LAYOUT.tie, [0, 0.02, 0.2])
  for (let i = 0; i < count; i++) {
    const r = rng()
    let p
    let shine
    if (r < 0.6) {
      // two loops (a figure-eight)
      const th = rng() * Math.PI * 2
      const s = 1 + Math.sin(th) ** 2
      const w = (rng() - 0.5) * 0.07
      p = [0.36 * Math.cos(th) / s, (0.26 * Math.sin(th) * Math.cos(th)) / s + w, 0.04 * Math.sin(th * 2)]
      shine = 0.5 + 0.5 * Math.cos(th * 2)
    } else if (r < 0.7) {
      // knot
      p = jitter(rng, 0.05)
      shine = 0.6
    } else {
      // two wavy tails
      const side = rng() < 0.5 ? -1 : 1
      const t = rng()
      p = [side * (0.05 + 0.2 * t) + 0.03 * Math.sin(t * 9), -0.5 * t, 0.03 * Math.sin(t * 6) + (rng() - 0.5) * 0.06 * (1 - t * 0.5)]
      shine = 0.4 + 0.4 * Math.sin(t * 7)
    }
    const color = rng() < 0.06 ? GOLD : mul(RIBBON, 0.65 + 0.4 * shine)
    buf.push({
      pos: add(c, p),
      origin: c,
      color,
      appear: T.ribbon + rng() * 0.2,
      dur: 1.6,
      seed: rng(),
      size: 0.012 + rng() * 0.004,
    })
  }
}
