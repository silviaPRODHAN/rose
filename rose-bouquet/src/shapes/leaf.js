import { add, mul, norm, cross } from './math.js'

const LEAF_FILL = [0.03, 0.24, 0.13]
const LEAF_VEIN = [0.16, 0.5, 0.3]

// Pointed oval leaf: solid dark green body with lighter outline and vein net.
// `dir` = which way the leaf points. `start(pos)` gives each dot's starting place.
export function addLeaf(buf, rng, base, dir, length, timing, start, count = 460) {
  dir = norm(dir)
  const side = norm(cross(dir, [0, 0, 1]))
  const face = cross(side, dir)
  const width = length * 0.36

  const dot = (v, w, vein) => {
    const half = width * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.75)), 0.85)
    const pos = add(
      add(base, mul(dir, length * v)),
      add(mul(side, half * w), mul(face, 0.03 * w * w - 0.05 * v * v))
    )
    buf.push({
      pos,
      origin: start(pos),
      color: mul(vein ? LEAF_VEIN : LEAF_FILL, 0.75 + rng() * 0.4),
      appear: timing.appear,
      dur: timing.dur,
      seed: rng(),
      size: vein ? 0.012 : 0.026,
    })
  }

  for (let i = 0; i < count; i++) {
    const r = rng()
    if (r < 0.2) dot(rng(), rng() < 0.5 ? -1 : 1, true)        // outline
    else if (r < 0.3) dot(rng(), 0, true)                        // middle vein
    else if (r < 0.42) {                                         // side veins
      const t = rng()
      dot((Math.floor(rng() * 5) + 1) / 6.5 + t * 0.12, (rng() < 0.5 ? -1 : 1) * t, true)
    } else dot(rng(), rng() * 2 - 1, false)                      // body
  }
}
