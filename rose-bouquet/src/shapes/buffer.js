// Collects every particle, then turns them into GPU-ready arrays.
//   position = final (fully open) place
//   bud      = place while the rose is still a closed bud
//   origin   = where the particle starts growing from
//   info     = [appear time, open time, random seed, brightness]
//   dur      = how long the move from origin takes
export class ParticleBuffer {
  constructor() {
    this.position = []
    this.bud = []
    this.origin = []
    this.color = []
    this.info = []
    this.size = []
    this.dur = []
    this.donors = [] // [pos, color, pos, color, ...] of rose dots, used for the kiss
  }

  push({ pos, bud = pos, origin = pos, color, appear, dur = 0.9, open = -100, seed, alpha = 1, size }) {
    this.position.push(pos[0], pos[1], pos[2])
    this.bud.push(bud[0], bud[1], bud[2])
    this.origin.push(origin[0], origin[1], origin[2])
    this.color.push(color[0], color[1], color[2])
    this.info.push(appear, open, seed, alpha)
    this.size.push(size)
    this.dur.push(dur)
  }

  get count() {
    return this.size.length
  }

  toArrays() {
    return {
      position: new Float32Array(this.position),
      bud: new Float32Array(this.bud),
      origin: new Float32Array(this.origin),
      color: new Float32Array(this.color),
      info: new Float32Array(this.info),
      size: new Float32Array(this.size),
      dur: new Float32Array(this.dur),
    }
  }
}
