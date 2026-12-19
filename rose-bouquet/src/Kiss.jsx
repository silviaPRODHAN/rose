import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { buildHearts, buildLips } from './shapes/lips.js'
import { mulberry32 } from './shapes/math.js'
import { glowDotFragment, heartsVertex, lipsVertex, particleFragment } from './shaders/particles.js'
import { fadeAt, LAYOUT, smoothstep, TIMELINE as T } from './timeline.js'
import { makeGeometry, makeMaterial, pxScale } from './pointsMaterial.js'

// Lips formed from rose dots, a pucker, then hearts and sparkles.
export default function Kiss({ data, timeRef }) {
  const lips = useMemo(() => {
    const l = buildLips(mulberry32(3), data.donors)
    const geometry = makeGeometry({
      position: [l.position, 3],
      aStart: [l.start, 3],
      aColor0: [l.color0, 3],
      color: [l.color, 3],
      aInfo: [l.info, 2],
      aSize: [l.size, 1],
    })
    const material = makeMaterial(lipsVertex, particleFragment, {
      uTime: 0, uPx: 1000, uFade: 1, uFlight: T.kissFlight, uPucker: 0, uCenter: LAYOUT.lips,
    })
    return { geometry, material }
  }, [data])

  const hearts = useMemo(() => {
    const h = buildHearts(mulberry32(5))
    const geometry = makeGeometry({
      position: [h.position, 3],
      aCenter: [h.center, 3],
      aVel: [h.vel, 3],
      aInfo: [h.info, 4],
      color: [h.color, 3],
    })
    const material = makeMaterial(heartsVertex, glowDotFragment, { uTime: 0, uPx: 1000, uFade: 1 }, true)
    return { geometry, material }
  }, [])

  useEffect(() => () => {
    for (const x of [lips, hearts]) { x.geometry.dispose(); x.material.dispose() }
  }, [lips, hearts])

  useFrame((state) => {
    const t = timeRef.current
    const px = pxScale(state)
    const fade = fadeAt(t)
    const pucker = smoothstep(T.pucker, T.pucker + 0.45, t) * (1 - smoothstep(T.pucker + 0.9, T.pucker + 1.6, t))
    lips.material.uniforms.uTime.value = t
    lips.material.uniforms.uPx.value = px
    lips.material.uniforms.uFade.value = fade
    lips.material.uniforms.uPucker.value = pucker
    hearts.material.uniforms.uTime.value = t
    hearts.material.uniforms.uPx.value = px
    hearts.material.uniforms.uFade.value = fade
  })

  return (
    <>
      <points geometry={lips.geometry} material={lips.material} frustumCulled={false} />
      <points geometry={hearts.geometry} material={hearts.material} frustumCulled={false} />
    </>
  )
}
