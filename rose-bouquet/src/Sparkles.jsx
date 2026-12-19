import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { mulberry32 } from './shapes/math.js'
import { BLUSH, GOLD } from './shapes/palette.js'
import { glowDotFragment, sparkleVertex } from './shaders/particles.js'
import { fadeAt } from './timeline.js'
import { makeGeometry, makeMaterial, pxScale } from './pointsMaterial.js'

// Soft golden and blush specks drifting slowly upwards.
export default function Sparkles({ timeRef, count = 220 }) {
  const { geometry, material } = useMemo(() => {
    const rng = mulberry32(21)
    const pos = []
    const info = []
    const color = []
    for (let i = 0; i < count; i++) {
      pos.push((rng() * 2 - 1) * 2.6, (rng() * 2 - 1) * 3.8, -3 + rng() * 5)
      const big = rng() < 0.15
      info.push(rng(), big ? 0.08 + rng() * 0.08 : 0.015 + rng() * 0.03, 0.04 + rng() * 0.08, 0)
      color.push(...(rng() < 0.55 ? GOLD : BLUSH))
    }
    const geometry = makeGeometry({
      position: [new Float32Array(pos), 3],
      aInfo: [new Float32Array(info), 4],
      color: [new Float32Array(color), 3],
    })
    const material = makeMaterial(sparkleVertex, glowDotFragment, { uTime: 0, uPx: 1000, uFade: 1 }, true)
    return { geometry, material }
  }, [count])

  useEffect(() => () => { geometry.dispose(); material.dispose() }, [geometry, material])

  useFrame((state) => {
    const t = timeRef.current
    material.uniforms.uTime.value = t
    material.uniforms.uPx.value = pxScale(state)
    material.uniforms.uFade.value = fadeAt(t)
  })

  return <points geometry={geometry} material={material} frustumCulled={false} />
}
