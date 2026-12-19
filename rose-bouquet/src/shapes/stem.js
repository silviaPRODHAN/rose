import { LAYOUT, TIMELINE as T } from '../timeline.js'
import { add, bezier, jitter, mix, mul, sub } from './math.js'

const STEM_GREEN = [0.1, 0.34, 0.14]
const STEM_RED = [0.5, 0.12, 0.06]

// Where a dot of a growing branch/bud starts: pulled in towards the column top,
// so the whole bouquet looks like it expands outwards.
export const fromCentre = (p, k = 0.12) => mix(LAYOUT.columnTop, p, k)

// The main stem: one fuzzy column of dots that grows from the top downwards.
export function addColumn(buf, rng, count = 9000) {
  const top = LAYOUT.columnTop[1] + 0.25
  const bottom = LAYOUT.columnBottom
  for (let i = 0; i < count; i++) {
    const f = rng()
    const y = top + (bottom - top) * f
    const hair = rng() < 0.1
    const r = hair ? 0.07 + rng() * 0.06 : Math.abs(gauss(rng)) * 0.04
    const a = rng() * Math.PI * 2
    const pos = [Math.cos(a) * r * (1 + f * 0.3), y, Math.sin(a) * r * 0.8]
    const red = rng() < 0.22
    buf.push({
      pos,
      origin: add(pos, [0, 0.2, 0]),
      color: mul(red ? STEM_RED : STEM_GREEN, 0.6 + rng() * 0.6),
      appear: Math.max(0, f - 0.05) ** 2 * T.stemGrow,
      dur: 0.6,
      seed: rng(),
      size: hair ? 0.011 : 0.016 + rng() * 0.008,
    })
  }
}

// Curved branch from the column top out to one rose.
export function branchPath(rng, rose) {
  const c = LAYOUT.columnTop
  const p = sub(rose.pos, mul(rose.normal, rose.scale * 0.28))
  return [
    c,
    add(c, [(rng() - 0.5) * 0.2, 0.6, 0]),
    add(mix(c, p, 0.55), [0, 0.15, 0]),
    p,
  ]
}

// Thin dotted branch line.
export function addBranch(buf, rng, path, rose, count = 170) {
  for (let i = 0; i < count; i++) {
    const s = rng()
    const pos = add(bezier(path, s), jitter(rng, 0.01))
    buf.push({
      pos,
      origin: fromCentre(pos),
      color: mul(rng() < 0.2 ? STEM_RED : STEM_GREEN, 0.6 + rng() * 0.5),
      appear: rose.launch,
      dur: T.budTravel,
      seed: rng(),
      size: 0.012 + rng() * 0.006,
    })
  }
}

function gauss(rng) {
  return Math.sqrt(-2 * Math.log(rng() + 1e-9)) * Math.cos(2 * Math.PI * rng())
}
