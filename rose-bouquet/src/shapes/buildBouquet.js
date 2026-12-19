import { LAYOUT, TIMELINE as T } from '../timeline.js'
import { ParticleBuffer } from './buffer.js'
import { add, bezier, mulberry32, norm, sub } from './math.js'
import { addBranch, addColumn, branchPath, fromCentre } from './stem.js'
import { addLeaf } from './leaf.js'
import { addRose } from './rose.js'

// Spread roses evenly over the front of a ball, like a round bouquet.
function layoutRoses(rng) {
  const roses = []
  const total = 50
  for (let i = 0; i < total; i++) {
    const y = 1 - (2 * (i + 0.5)) / total
    const r = Math.sqrt(1 - y * y)
    const t = i * 2.39996
    const d = [Math.cos(t) * r, y, Math.sin(t) * r]
    if (d[2] < -0.3) continue // hidden behind
    const depth = 0.9 + rng() * 0.12
    const R = LAYOUT.radii
    roses.push({
      pos: add(LAYOUT.center, [d[0] * R[0] * depth, d[1] * R[1] * depth, d[2] * R[2] * depth]),
      normal: norm(add(d, [0, 0.1, 0.45])),
      scale: 0.37 + rng() * 0.07,
      // inner/lower buds launch first, outer ones later
      launch: T.budLaunch + Math.pow(rng(), 0.8) * T.budSpread,
      open: T.openStart + rng() * T.openSpread,
    })
  }
  return roses
}

export function buildBouquet({ seed = 7, solo = false } = {}) {
  const rng = mulberry32(seed)
  const buf = new ParticleBuffer()

  if (solo) {
    // Debug: one big rose facing the camera, to tune its shape.
    addRose(buf, rng, { pos: [0, 0, 0], normal: norm([0, 0.6, 1]), scale: 1.3, launch: 0, open: 0 }, 55000)
    return { arrays: buf.toArrays(), count: buf.count }
  }

  addColumn(buf, rng)

  // Big leaves where the stem meets the bouquet.
  for (let i = 0; i < 4; i++) {
    const dir = [(i % 2 ? 1 : -1) * (0.6 + rng() * 0.5), 0.5 + rng() * 0.5, 0.3]
    addLeaf(buf, rng, add(LAYOUT.columnTop, [0, 0.05 * i, 0.15]), dir, 0.36 + rng() * 0.08,
      { appear: 0.8 + i * 0.4, dur: 2.0 }, (p) => fromCentre(p, 0.2))
  }

  for (const rose of layoutRoses(rng)) {
    const path = branchPath(rng, rose)
    addBranch(buf, rng, path, rose)
    const leaves = rng() < 0.55 ? 1 : 0
    for (let l = 0; l < leaves; l++) {
      const s = 0.72 + rng() * 0.22
      const base = bezier(path, s)
      const out = sub(base, LAYOUT.columnTop)
      const dir = add(norm([out[0], out[1], 0]), [(rng() - 0.5) * 1.2, (rng() - 0.3) * 0.8, 0.2])
      addLeaf(buf, rng, base, dir, 0.24 + rng() * 0.07, { appear: rose.launch, dur: T.budTravel }, fromCentre)
    }
    // a leaf tucked behind the rose, peeking out between the flowers
    if (rng() < 0.7) {
      const side = norm([rose.normal[1] * (rng() - 0.5), -rose.normal[0] * (rng() - 0.5), 0])
      const tangent = norm(add(side, [rng() - 0.5, rng() - 0.5, 0]))
      const base = sub(rose.pos, add(rose.normal.map((c) => c * rose.scale * 0.45), tangent.map((c) => -c * 0.05)))
      addLeaf(buf, rng, base, tangent, 0.3 + rng() * 0.06, { appear: rose.launch, dur: T.budTravel }, fromCentre)
    }
    addRose(buf, rng, rose)
  }

  // Faint floating dust.
  for (let i = 0; i < 350; i++) {
    const p = [(rng() * 2 - 1) * 2.0, (rng() * 2 - 1) * 3.3, (rng() * 2 - 1) * 1.5 - 0.5]
    buf.push({
      pos: p,
      origin: add(p, [0, -0.3, 0]),
      color: rng() < 0.7 ? [0.22, 0.03, 0.03] : [0.05, 0.16, 0.07],
      appear: 2 + rng() * 10,
      dur: 2,
      seed: rng(),
      size: 0.012,
    })
  }

  return { arrays: buf.toArrays(), count: buf.count }
}
