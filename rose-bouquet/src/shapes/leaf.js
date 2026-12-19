import { add, mul, norm, cross } from './math.js'
import { LEAF, LEAF_VEIN } from './palette.js'

// Slender pointed leaf: dark green body with a lighter outline and veins.
// It unfurls from its base.
export function addLeaf(buf, rng, base, dir, length, appear, count = 700) {
  dir = norm(dir)
  const side = norm(cross(dir, [0, 0, 1]))
  const face = cross(side, dir)
  const width = length * 0.24

  const dot = (v, w, vein) => {
    const half = width * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.7)), 0.9)
    const pos = add(
      add(base, mul(dir, length * v)),
      add(mul(side, half * w), mul(face, 0.03 * w * w - 0.06 * v * v))
    )
    buf.push({
      pos,
      origin: base,
      color: mul(vein ? LEAF_VEIN : LEAF, 0.8 + rng() * 0.35),
      appear,
      dur: 1.4,
      seed: rng(),
      size: vein ? 0.008 : 0.013,
    })
  }

  for (let i = 0; i < count; i++) {
    const r = rng()
    if (r < 0.18) dot(rng(), rng() < 0.5 ? -1 : 1, true)        // outline
    else if (r < 0.28) dot(rng(), 0, true)                       // middle vein
    else if (r < 0.38) {                                         // side veins
      const t = rng()
      dot((Math.floor(rng() * 6) + 1) / 7.5 + t * 0.1, (rng() < 0.5 ? -1 : 1) * t, true)
    } else dot(rng(), rng() * 2 - 1, false)                      // body
  }
}
