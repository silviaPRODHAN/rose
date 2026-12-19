import { LAYOUT, TIMELINE as T } from '../timeline.js'
import { ParticleBuffer } from './buffer.js'
import { add, mulberry32, norm, sub } from './math.js'
import { addRibbon, addStem, stemPath } from './stem.js'
import { addLeaf } from './leaf.js'
import { addRose } from './rose.js'

const deg = (d) => (d * Math.PI) / 180

// A loose, natural bouquet: one main rose in front, a ring of 6 around it,
// and 7 more behind, fanning out at the top and sides.
function layoutRoses(rng) {
  const C = LAYOUT.center
  const roses = []
  const rose = (pos, normal, scale) =>
    roses.push({
      pos,
      normal: norm(normal),
      scale,
      launch: T.stemLaunch + rng() * T.launchSpread,
      grow: T.stemGrow + rng() * T.growSpread,
      open: T.openStart + rng() * T.openSpread,
    })

  for (let i = 0; i < 7; i++) {
    const a = deg(-15 + (i / 6) * 210)
    rose(add(C, [Math.cos(a) * 1.33, Math.sin(a) * 1.22 + 0.05, -0.35]),
      [Math.cos(a), Math.sin(a) + 0.2, 0.8], 0.43 + rng() * 0.04)
  }
  for (let i = 0; i < 6; i++) {
    const a = deg(90 + i * 60 + (rng() - 0.5) * 12)
    rose(add(C, [Math.cos(a) * 0.95, Math.sin(a) * 0.8, 0.35]),
      [Math.cos(a) * 0.55, Math.sin(a) * 0.55 + 0.15, 1], 0.5 + rng() * 0.04)
  }
  // the main rose opens last
  rose(add(C, [0, -0.05, 0.95]), [0, 0.15, 1], 0.6)
  roses[roses.length - 1].open = T.openStart + T.openSpread
  return roses
}

export function buildBouquet({ seed = 11, solo = false } = {}) {
  const rng = mulberry32(seed)
  const buf = new ParticleBuffer()

  if (solo) {
    // Debug: one big rose facing the camera, to tune its shape.
    addRose(buf, rng, { pos: [0, 0, 0], normal: norm([0, 0.6, 1]), scale: 1.3, launch: -10, grow: 0, open: 0 }, 70000)
    return { arrays: buf.toArrays(), donors: buf.donors, hero: [0, 0, 0] }
  }

  const roses = layoutRoses(rng)
  roses.forEach((rose, i) => {
    const path = stemPath(rng, rose)
    addStem(buf, rng, path, rose)
    // a few slender leaves along the stems, below the flowers
    if (i % 2 === 0) {
      const u = 0.5 + rng() * 0.22
      const base = path(u)
      const ahead = path(u + 0.02)
      const side = base[0] >= 0 ? 1 : -1
      const dir = add(norm(sub(ahead, base)), [side * (0.7 + rng() * 0.5), 0.1, 0.25])
      addLeaf(buf, rng, base, dir, 0.42 + rng() * 0.12, rose.launch + u * rose.grow)
    }
    addRose(buf, rng, rose)
  })
  addRibbon(buf, rng)

  return { arrays: buf.toArrays(), donors: buf.donors, hero: roses[roses.length - 1].pos }
}
